import React from 'react';

type Props = React.InputHTMLAttributes<HTMLInputElement>;

export default function Input({ className, ...props }: Props) {
  const defaultClassName = "w-full px-3 py-2 border rounded focus:outline-none focus:ring";
  const finalClassName = className || defaultClassName;
  
  return (
    <input
      className={finalClassName}
      {...props}
    />
  );
}
