import type { ComponentPropsWithoutRef } from 'react';

type Props = ComponentPropsWithoutRef<'textarea'>;

export function FitText({ className = '', ...props }: Props) {
  return <textarea
    rows={1}
    {...props}
    className={`sheet-fit-text ${className}`}
  />;
}
