import Link from "next/link"

/** The Healthy Foods logo, exactly as supplied (background removed), linking home. */
export function Brand({ style }: { style?: React.CSSProperties }) {
  return (
    <Link href="/" className="o-brand" aria-label="Healthy Foods, home" style={style}>
      <img src="/brand/healthy-foods-logo.png" alt="Healthy Foods" className="o-brand-logo" width={772} height={284} />
    </Link>
  )
}

