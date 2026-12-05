import type { InputHTMLAttributes } from 'react';

export function Input({ className, ...rest }: InputHTMLAttributes<HTMLInputElement>): JSX.Element {
  return <input {...rest} className={className ? `vifee-input ${className}` : 'vifee-input'} />;
}
