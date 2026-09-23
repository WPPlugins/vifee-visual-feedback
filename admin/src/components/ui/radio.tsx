interface RadioProps {
  checked: boolean;
  name: string;
  value: string;
  onChange(): void;
  label: string;
  description?: string;
  invalid?: boolean;
}

/**
 * Native radio button (owner request 2026-08-26: no custom control styling)
 * grouped purely through the shared `name` attribute — no context wrapper.
 */
export function Radio({ checked, name, value, onChange, label, description, invalid }: RadioProps): JSX.Element {
  return (
    <label className="vifee-radio">
      <input
        type="radio"
        name={name}
        value={value}
        className="vifee-radio__input"
        checked={checked}
        aria-invalid={invalid ? true : undefined}
        onChange={onChange}
      />
      <span className="vifee-radio__text">
        {label}
        {description ? <span className="vifee-radio__description">{description}</span> : null}
      </span>
    </label>
  );
}
