// Deliberately bare. This is embedded in every page's payload, so it must not carry any branding.
export default function NotFound() {
  return <main style={{ minHeight: "100dvh", display: "grid", placeItems: "center", background: "#080808", color: "#f1ece5", fontFamily: "system-ui, sans-serif" }}><p>404</p></main>;
}
