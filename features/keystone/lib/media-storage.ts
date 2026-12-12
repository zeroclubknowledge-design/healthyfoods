import path from "node:path"

/** Where meal photos are kept on disk when S3 is not configured. */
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


/** True when real S3 credentials are configured; otherwise images are stored locally. */
export function hasS3() {
  return Boolean(process.env.S3_BUCKET_NAME && process.env.S3_ACCESS_KEY_ID && process.env.S3_SECRET_ACCESS_KEY)
}

/**
 * Public base address of the photo bucket, without a trailing slash. For Supabase Storage:
 * https://<project>.supabase.co/storage/v1/object/public/<bucket>
 */
export function s3PublicUrl() {
  return process.env.S3_PUBLIC_URL?.trim().replace(/\/+$/, "") || ""
}
