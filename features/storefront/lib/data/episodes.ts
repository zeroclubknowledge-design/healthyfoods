"use server"
import { gql } from "graphql-request"
import { cache } from "react"
import { openfrontClient } from "../config"

export type Episode = {
  id: string
  title: string
  season: number
  episodeNumber: number
  summary: string | null
  steps: string | null
  ingredients: string | null
  videoPath: string | null
  videoUrl: string | null
  thumbnailPath: string | null
  durationSeconds: number | null
  publishedAt: string | null
  createdAt: string
  menuItems: { id: string; name: string; thumbnail: string | null }[]
}

const FIELDS = `id title season episodeNumber summary steps ingredients videoPath videoUrl thumbnailPath durationSeconds publishedAt createdAt menuItems { id name thumbnail }`

/** Published Healthy Foods TV episodes, newest season and episode first. */
export const getEpisodes = cache(async function (): Promise<Episode[]> {
  try {
    const data: any = await openfrontClient.request(gql`
      query StorefrontEpisodes {
        cookEpisodes(where: { status: { equals: "published" } }, orderBy: [{ season: desc }, { episodeNumber: desc }]) { ${FIELDS} }
      }
    `)
    return data?.cookEpisodes || []
  } catch (error) {
    console.error("Error fetching episodes:", error)
    return []
  }
})

export const getEpisode = cache(async function (id: string): Promise<Episode | null> {
  try {
    const data: any = await openfrontClient.request(gql`
      query StorefrontEpisode($id: ID!) { cookEpisode(where: { id: $id }) { ${FIELDS} status } }
    `, { id })
    const episode = data?.cookEpisode
    return episode && episode.status === "published" ? episode : null
  } catch {
    return null
  }
})
