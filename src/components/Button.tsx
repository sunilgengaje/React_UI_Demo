import React from 'react';

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'ghost' | 'danger';
};

export default function Button({ variant = 'primary', children, className, ...rest }: Props) {
  const base = 'px-4 py-2 rounded font-medium';
  const classes =
    variant === 'primary'
      ? `${base} bg-blue-600 text-white`
      : variant === 'danger'
      ? `${base} bg-red-600 text-white`
      : `${base} bg-gray-200 text-black`;
  return (
    <button className={className ? `${classes} ${className}` : classes} {...rest}>
      {children}
    </button>
  );
}
