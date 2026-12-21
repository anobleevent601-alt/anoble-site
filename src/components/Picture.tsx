/**
 * Image with a warm grey placeholder. Most products and case studies have
 * no web photos yet, so the label tells the team which shot goes there.
 */
export function Picture({
  src,
  alt,
  label,
  className = "",
  style,
  variant,
  eager,
  children,
}: {
  src?: string;
  alt: string;
  label?: string;
  className?: string;
  style?: React.CSSProperties;
  variant?: "dark" | "tile";
  /** Above the fold: load straight away instead of waiting for scroll. */
  eager?: boolean;
  children?: React.ReactNode;
}) {
  const cls = ["ph", variant ? `ph--${variant}` : "", className].filter(Boolean).join(" ");
  return (
    <div className={cls} style={style} role={src ? undefined : "img"} aria-label={src ? undefined : alt}>
      {src ? <img src={src} alt={alt} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} /> : <span aria-hidden="true">{label ?? alt}</span>}
      {children}
    </div>
  );
}
