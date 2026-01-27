import { HTMLAttributes, forwardRef } from 'react';
import { cn } from '@shared/lib';

export interface ChipProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'primary' | 'secondary' | 'danger' | 'warning' | 'success';
  size?: 'sm' | 'md';
}

export const Chip = forwardRef<HTMLSpanElement, ChipProps>(
  ({ className, variant = 'default', size = 'sm', children, ...props }, ref) => {
    const baseStyles = 'inline-flex items-center rounded-full font-medium';

    const variants = {
      default: 'bg-gray-100 text-gray-800',
      primary: 'bg-blue-100 text-blue-800',
      secondary: 'bg-purple-100 text-purple-800',
      danger: 'bg-red-200 text-red-600',
      warning: 'bg-yellow-200 text-yellow-600',
      success: 'bg-green-200 text-green-600',
    };

    const sizes = {
      sm: 'px-2 py-0.5 text-xs',
      md: 'px-3 py-1 text-sm',
    };

    return (
      <span
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      >
        {children}
      </span>
    );
  }
);

Chip.displayName = 'Chip';

