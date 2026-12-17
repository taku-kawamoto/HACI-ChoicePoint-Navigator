export function Brand({ decorative = false }: { decorative?: boolean }) {
  return <span className="pb-brand">
    <span className="pb-mark" aria-hidden="true" />
    <span aria-hidden={decorative || undefined}>Weave Circle</span>
    <small lang="en">Powered by HACI</small>
  </span>;
}
