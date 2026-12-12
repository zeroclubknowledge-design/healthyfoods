/**
 * GraphQL client for storefront
 * Uses dynamic endpoint resolution like the dashboard
 */

import { GraphQLClient, RequestDocument, Variables } from 'graphql-request';
import { getGraphQLEndpoint } from './getBaseUrl';
import { internalGraphqlEndpoint, withRequestIdentity } from '@/features/keystone/lib/internal-origin';

/** In-process fetch that reads the current visitor's request headers on every call (the client is shared). */
function inProcessRequestFetch(m: typeof import('@/features/keystone/lib/in-process-graphql')): typeof fetch {
  return async (input, init) => {
    let incoming: { get(name: string): string | null } | null = null;
    try { incoming = await (await import('next/headers')).headers(); } catch { incoming = null; }
    return m.createInProcessGraphqlFetch(incoming, await getGraphQLEndpoint())(input, init);
  };
}

class OpenfrontClient {
  private clients = new Map<number, Promise<GraphQLClient>>();

  private async getClient(timeout = 10000): Promise<GraphQLClient> {
    if (!this.clients.has(timeout)) {
      this.clients.set(timeout, (async () => {
        // On the server, call this process over loopback with the visitor's signed identity so
        // server renders don't share the public egress IP bucket. Browser calls stay public.
        // Serverless (Vercel): no loopback server, so the query runs in this process.
        const inProcess = typeof window === 'undefined'
          ? await import('@/features/keystone/lib/in-process-graphql').then((m) => (m.useInProcessGraphql() ? m : null))
          : null;
        const loopback = typeof window === 'undefined' && !inProcess ? internalGraphqlEndpoint() : null;
        const endpoint = loopback ?? (inProcess ? inProcess.IN_PROCESS_GRAPHQL_ENDPOINT : await getGraphQLEndpoint());
        return new GraphQLClient(endpoint, {
          ...(loopback ? { fetch: withRequestIdentity() } : {}),
          ...(inProcess ? { fetch: inProcessRequestFetch(inProcess) } : {}),
          credentials: 'include',
          headers: {
            'Connection': 'keep-alive',
          },
          timeout,
        });
      })());
    }
    return this.clients.get(timeout)!;
  }

  /**
   * For calls that must not be abandoned midway, like recording an order after
   * the card has been charged: give the server time to finish.
   */
  async requestPatient<T = any, V extends Variables = Variables>(
    document: RequestDocument,
    variables?: V,
    requestHeaders?: HeadersInit
  ): Promise<T> {
    const client = await this.getClient(60000);
    return await client.request(document, variables, requestHeaders);
  }

  async request<T = any, V extends Variables = Variables>(
    document: RequestDocument,
    variables?: V,
    requestHeaders?: HeadersInit
  ): Promise<T> {
    const client = await this.getClient();
    return await client.request(document, variables, requestHeaders);
  }
}

export const openfrontClient = new OpenfrontClient();
