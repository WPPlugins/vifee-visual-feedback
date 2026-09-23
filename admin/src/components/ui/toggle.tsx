interface ToggleProps {
  checked: boolean;
  onChange(next: boolean): void;
  label: string;
  description?: string;
}

/**
 * Accessible switch. The label is rendered as visible text next to the
 * track (not only as an aria-label) so sighted users always see what the
 * switch controls; aria-label keeps the accessible name exact.
 */
export function Toggle({ checked, onChange, label, description }: ToggleProps): JSX.Element {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className="vifee-toggle"
      onClick={() => onChange(!checked)}
    >
      <span className="vifee-toggle__track" aria-hidden="true">
        <span className="vifee-toggle__knob" />
      </span>
      <span className="vifee-toggle__text">
        {label}
        {description ? <span className="vifee-toggle__description">{description}</span> : null}
      </span>
    </button>
  );
}
