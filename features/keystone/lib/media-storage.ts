import path from "node:path"

/** Where uploaded cooking videos, thumbnails and (without S3) meal photos are kept on disk. */
export function mediaRoot() {
  return path.resolve(process.env.MEDIA_DIR || path.join(process.cwd(), "uploads"))
}

/** Resolve a stored media path safely inside the media root, or null if it tries to escape. */
export function resolveMediaPath(relative: string) {
  const root = mediaRoot()
  const full = path.resolve(root, relative)
  return full === root || !full.startsWith(root + path.sep) ? null : full
}

export const MEDIA_TYPES: Record<string, string> = {
  ".mp4": "video/mp4",
  ".m4v": "video/mp4",
  ".webm": "video/webm",
  ".mov": "video/quicktime",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
}

export const UPLOAD_KINDS = {
  video: { folder: "videos", exts: [".mp4", ".m4v", ".webm", ".mov"], maxBytes: 4 * 1024 * 1024 * 1024 },
  image: { folder: "thumbnails", exts: [".jpg", ".jpeg", ".png", ".webp"], maxBytes: 15 * 1024 * 1024 },
} as const

/** True when real S3 credentials are configured; otherwise images are stored locally. */
export function hasS3() {
  return Boolean(process.env.S3_BUCKET_NAME && process.env.S3_ACCESS_KEY_ID && process.env.S3_SECRET_ACCESS_KEY)
}
