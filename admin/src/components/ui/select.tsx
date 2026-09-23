import type { SelectHTMLAttributes } from 'react';

export function Select({ className, ...rest }: SelectHTMLAttributes<HTMLSelectElement>): JSX.Element {
  return <select {...rest} className={className ? `vifee-select ${className}` : 'vifee-select'} />;
}
