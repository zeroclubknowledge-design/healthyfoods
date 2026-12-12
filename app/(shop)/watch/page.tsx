import type { Metadata } from "next"
import { WatchView } from "@/components/orbit/watch-view"

export const metadata: Metadata = { title: "Watch" }

export default function WatchPage() {
  return <WatchView />
}
