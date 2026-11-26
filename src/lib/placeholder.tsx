export const PLACEHOLDER = "[[PLACEHOLDER]]";

export function isPlaceholder(value: string | undefined): boolean {
  return typeof value === "string" && value.startsWith(PLACEHOLDER);
}

/**
 * Dev-only component: renders a dashed amber outline with a label
 * when NODE_ENV !== "production" and the content is a placeholder.
 * In production, this component is never rendered because sections with
 * placeholder content return null entirely.
 */
export function PlaceholderNote({
  value,
  source = "content/site-copy.json",
}: {
  value: string | undefined;
  fallback?: string;
  source?: string;
}) {
  if (process.env.NODE_ENV !== "production" && isPlaceholder(value)) {
    return (
      <div
        className="dashed-amber-sentinel"
        aria-live="polite"
        aria-atomic="true"
      >
        <span className="sr-only">Placeholder</span>
        Placeholder: replace in {source}
      </div>
    );
  }
  return null;
}