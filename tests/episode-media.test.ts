import test from "node:test"
import assert from "node:assert/strict"
import { episodeSource, isPlayableLink, youtubeThumb } from "../features/lib/episode-media"

const EMBED = "https://www.youtube-nocookie.com/embed/jNQXAC9IVRw?rel=0&playsinline=1&modestbranding=1"

test("every common YouTube link plays inside the site", () => {
  for (const url of [
    "https://youtu.be/jNQXAC9IVRw?si=abc123",
    "https://www.youtube.com/watch?v=jNQXAC9IVRw&t=10s",
    "https://m.youtube.com/watch?v=jNQXAC9IVRw",
    "youtube.com/shorts/jNQXAC9IVRw",
    "https://youtube.com/live/jNQXAC9IVRw?feature=share",
    "https://www.youtube.com/embed/jNQXAC9IVRw",
  ]) {
    assert.deepEqual(episodeSource({ videoUrl: url }), { kind: "embed", src: EMBED }, url)
    assert.equal(isPlayableLink(url), true, url)
  }
  assert.equal(youtubeThumb("https://youtu.be/jNQXAC9IVRw"), "https://i.ytimg.com/vi/jNQXAC9IVRw/hqdefault.jpg")
})

test("links that are not a single YouTube video are refused", () => {
  for (const url of ["https://www.youtube.com/@somechannel", "https://www.youtube.com/playlist?list=PL123", "https://example.com/video", "not a link", ""]) {
    assert.equal(isPlayableLink(url), false, url)
  }
})
