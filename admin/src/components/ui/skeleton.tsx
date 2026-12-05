interface SkeletonProps {
  width?: number | string;
  height?: number | string;
  lines?: number;
}

/**
 * Shimmering placeholder block(s). Pure decoration — aria-hidden, so screen
 * readers never announce loading rectangles; the shimmer animation itself is
 * disabled under prefers-reduced-motion (see ui.scss).
 */
export function Skeleton({ width, height, lines = 1 }: SkeletonProps): JSX.Element {
  return (
    <div className="vifee-skeleton" aria-hidden="true">
      {Array.from({ length: Math.max(1, lines) }, (_, index) => (
        <span key={index} className="vifee-skeleton__line" style={{ width, height }} />
      ))}
    </div>
  );
}
