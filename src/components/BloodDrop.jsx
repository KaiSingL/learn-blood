// The favicon's blood drop, drawn in-page. Keeps the same artwork as the
// data:image/svg+xml icon in index.html (32x32, rx 4, drop path in #dc1f3a).
export default function BloodDrop({ className = "h-7 w-7" }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className + " shrink-0"}>
      <rect
        x="0.5"
        y="0.5"
        width="31"
        height="31"
        rx="4"
        fill="#0a0a0a"
        stroke="rgba(230,230,230,0.22)"
      />
      <path d="M16 4C16 4 7 15.2 7 20.5a9 9 0 0 0 18 0C25 15.2 16 4 16 4Z" fill="#dc1f3a" />
    </svg>
  );
}
