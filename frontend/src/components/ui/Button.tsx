import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../utils/cn';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-all disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        primary: 'bg-primary px-4 py-2.5 text-primary-foreground shadow-soft hover:-translate-y-0.5 hover:brightness-110',
        accent: 'bg-accent px-4 py-2.5 text-accent-foreground shadow-soft hover:-translate-y-0.5 hover:brightness-105',
        outline: 'border border-line bg-surface px-4 py-2.5 text-ink hover:bg-elevated',
        ghost: 'px-3 py-2 text-muted hover:bg-elevated hover:text-ink'
      },
      size: {
        sm: 'px-3 py-2 text-xs',
        md: '',
        icon: 'h-10 w-10'
      }
    },
    defaultVariants: { variant: 'primary', size: 'md' }
  }
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />
  )
);
Button.displayName = 'Button';
