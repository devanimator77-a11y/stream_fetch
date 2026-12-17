export function MaterialIcon({
  name,
  filled = false,
  size = 20,
  className = '',
  style = {},
}) {
  return (
    <span
      className={`material-symbols-rounded sf-icon ${className}`.trim()}
      aria-hidden="true"
      style={{
        fontSize: `${size}px`,
        fontVariationSettings: `'FILL' ${filled ? 1 : 0}, 'wght' 500, 'GRAD' 0, 'opsz' ${Math.min(48, Math.max(20, size))}`,
        ...style,
      }}
    >
      {name}
    </span>
  )
}
