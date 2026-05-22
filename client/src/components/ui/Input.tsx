import React from 'react'

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  variant?: 'default' | 'success' | 'danger' | 'warning'
  size?: 'sm' | 'lg'
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, variant = 'default', size, ...props }, ref) => {
    const getBootstrapClasses = () => {
      let classes = 'form-control'
      
      // Add variant classes
      if (variant === 'success') classes += ' is-valid'
      if (variant === 'danger') classes += ' is-invalid'
      if (variant === 'warning') classes += ' border-warning'
      
      // Add size classes
      if (size === 'sm') classes += ' form-control-sm'
      if (size === 'lg') classes += ' form-control-lg'
      
      // Add custom classes
      if (className) classes += ` ${className}`
      
      return classes
    }

    return (
      <input
        className={getBootstrapClasses()}
        ref={ref}
        {...props}
      />
    )
  }
)

Input.displayName = 'Input'

export default Input
