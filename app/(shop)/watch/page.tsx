import type { Metadata } from "next"
import { WatchView } from "@/components/orbit/watch-view"
import { share } from "@/lib/share"

export const metadata: Metadata = { title: "Watch", ...share({ title: "Watch" }) }

export default function WatchPage() {
  return <WatchView />
}
