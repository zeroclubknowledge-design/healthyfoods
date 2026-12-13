import type { Metadata } from "next"
import { plainText } from "@/lib/rich"
import { WatchView } from "@/components/orbit/watch-view"
import { getEpisode } from "@/lib/data"
import { youtubeId, youtubeThumb } from "@/lib/youtube"

type P = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const e = await getEpisode(Number((await params).id) || 0)
  const id = e ? youtubeId(e.youtube_url) : null
  return e ? { title: e.title, description: plainText(e.summary), openGraph: id ? { images: [youtubeThumb(id)] } : undefined } : {}
}

export default async function EpisodePage({ params }: P) {
  return <WatchView episodeId={Number((await params).id) || 0} />
}
