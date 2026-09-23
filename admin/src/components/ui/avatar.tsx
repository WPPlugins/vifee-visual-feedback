interface AvatarProps {
  name: string;
  initials: string;
}

/**
 * Circular initials chip on the amber brand gradient. Decorative by design:
 * the parent (row, comment header) always renders the display name as real
 * text, so aria-hidden keeps it out of the accessibility tree; title covers
 * sighted hover.
 */
export function Avatar({ name, initials }: AvatarProps): JSX.Element {
  return (
    <span className="vifee-avatar" title={name} aria-hidden="true">
      {initials}
    </span>
  );
}
