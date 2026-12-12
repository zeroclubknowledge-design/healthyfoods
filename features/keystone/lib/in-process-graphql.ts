import type { IncomingMessage, ServerResponse } from "node:http"

/**
 * Serverless hosts such as Vercel have no long-running process to reach over loopback, so server-side
 * GraphQL calls used to go back out to the site's public address: an extra network round trip (and
 * often a cold start) for every check. This runs them inside the current process instead, through the
 * same Keystone schema, access control and session handling as /api/graphql.
 */
export const IN_PROCESS_GRAPHQL_ENDPOINT = "http://in-process.invalid/api/graphql"

/** True on serverless hosts, where there is no loopback server to call. */
export function useInProcessGraphql() {
  return Boolean(process.env.VERCEL) || process.env.GRAPHQL_IN_PROCESS === "1"
}

type HeaderReader = { get(name: string): string | null }

function clientAddress(headers: HeaderReader | null | undefined) {
  const first = (value: string | null | undefined) => String(value || "").split(",")[0]?.trim()
  return first(headers?.get("x-real-ip")) || first(headers?.get("x-forwarded-for")) || "0.0.0.0"
}

/**
 * A fetch that executes the GraphQL request in this process. `sourceHeaders` are the visitor's
 * incoming request headers, used for their address (rate limits). Multipart (file upload) bodies
 * cannot run in-process and are sent to `fallbackEndpoint` over the network as before.
 */
export function createInProcessGraphqlFetch(sourceHeaders: HeaderReader | null | undefined, fallbackEndpoint: string): typeof fetch {
  return async (input, init) => {
    const body = init?.body
    if (typeof body !== "string") {
      return fetch(fallbackEndpoint, { ...init, redirect: "error" })
    }
    const { keystoneContext } = await import("@/features/keystone/context")
    const headers: Record<string, string> = {}
    new Headers(init?.headers).forEach((value, name) => { headers[name] = value })
    const req = {
      headers,
      method: "POST",
      url: "/api/graphql",
      socket: { remoteAddress: clientAddress(sourceHeaders) },
    } as unknown as IncomingMessage
    // Keystone writes session cookies onto the response; callers read sessionToken from the result instead.
    const res = { setHeader() {}, getHeader() { return undefined } } as unknown as ServerResponse
    let parsed: { query?: string; variables?: Record<string, unknown>; operationName?: string }
    try {
      parsed = JSON.parse(body)
    } catch {
      return new Response(JSON.stringify({ errors: [{ message: "Invalid GraphQL request" }] }), { status: 400, headers: { "content-type": "application/json" } })
    }
    const context = await keystoneContext.withRequest(req, res)
    const result = await context.graphql.raw({ query: parsed.query || "", variables: parsed.variables })
    return new Response(JSON.stringify(result), { status: 200, headers: { "content-type": "application/json" } })
  }
}
