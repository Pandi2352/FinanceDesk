import { forwardRef } from 'react';
import type { InputHTMLAttributes } from 'react';
import type { LucideIcon } from 'lucide-react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: LucideIcon;
  prefix?: string;
  required?: boolean;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, icon: Icon, prefix, required, id, className = '', ...props }, ref) => {
    return (
      <div className="space-y-2">
        {label && (
          <label htmlFor={id} className="block text-sm font-medium text-heading">
            {label} {required && <span className="text-danger-500">*</span>}
          </label>
        )}
        <div className="relative">
          {Icon && (
            <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
          )}
          {prefix && (
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-muted font-medium">
              {prefix}
            </span>
          )}
          <input
            ref={ref}
            id={id}
            required={required}
            className={`w-full px-4 py-2.5 bg-surface border rounded-lg text-sm text-heading placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-colors ${
              Icon ? 'pl-9' : prefix ? 'pl-8' : ''
            } ${error ? 'border-danger-500 focus:ring-danger-500/20 focus:border-danger-500' : 'border-border'} ${className}`}
            {...props}
          />
        </div>
        {error && <p className="text-xs text-danger-500 mt-1">{error}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';
export default Input;
