const { useEffect, useRef } = window.wp.element;

interface CheckboxProps {
  checked: boolean;
  onChange(next: boolean): void;
  label: string;
  /** Renders the native mixed state through input.indeterminate (ref). */
  indeterminate?: boolean;
  name?: string;
  /** Optional helper text rendered under the label. */
  description?: string;
}

/**
 * Native checkbox (owner request 2026-08-26: no custom control styling —
 * WP admin renders the input). The component is a functional wrapper only:
 * label click target, description slot and indeterminate via ref.
 */
export function Checkbox({ checked, onChange, label, indeterminate = false, name, description }: CheckboxProps): JSX.Element {
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = indeterminate;
  }, [indeterminate]);

  return (
    <label className="vifee-check">
      <input
        ref={inputRef}
        type="checkbox"
        name={name}
        className="vifee-check__input"
        checked={checked}
        onChange={(event) => onChange(event.currentTarget.checked)}
      />
      <span className="vifee-check__text">
        {label}
        {description ? <span className="vifee-checkbox__description">{description}</span> : null}
      </span>
    </label>
  );
}
