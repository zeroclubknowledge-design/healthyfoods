/** The customer's profile photo, or their initials until they add one. */
export function Avatar({ name, photo, size = 36 }: { name: string; photo?: string; size?: number }) {
  const initials = name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("") || "?"
  return photo
    ? <img className="o-avatar" src={photo} alt="" width={size} height={size} style={{ width: size, height: size }} />
    : <span className="o-avatar o-avatar-none" style={{ width: size, height: size, fontSize: size * 0.38 }} aria-hidden="true">{initials}</span>
}
