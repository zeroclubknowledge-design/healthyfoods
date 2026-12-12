import { WatchPage, generateWatchMetadata } from "@/features/storefront/orbit/Watch"

export const dynamic = "force-dynamic"
export const generateMetadata = generateWatchMetadata
export default function Page() {
  return <WatchPage />
}
