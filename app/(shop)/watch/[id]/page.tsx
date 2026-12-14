import type { Metadata } from "next"
import { plainText } from "@/lib/rich"
import { WatchView } from "@/components/orbit/watch-view"
import { getEpisode } from "@/lib/data"
import { share } from "@/lib/share"
import { youtubeId, youtubeThumb } from "@/lib/youtube"

type P = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const e = await getEpisode(Number((await params).id) || 0)
  const id = e ? youtubeId(e.youtube_url) : null
  if (!e) return {}
  const description = plainText(e.summary)
  return { title: e.title, description, ...share({ title: e.title, description, image: id ? youtubeThumb(id) : null, path: `/watch/${e.id}` }) }
}

export default async function EpisodePage({ params }: P) {
  return <WatchView episodeId={Number((await params).id) || 0} />
}
