import type { ReactNode } from 'react';

interface CardProps {
  children?: ReactNode;
  className?: string;
}

export function Card({ children, className }: CardProps): JSX.Element {
  return <div className={className ? `vifee-card ${className}` : 'vifee-card'}>{children}</div>;
}
