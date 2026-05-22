import React from 'react'

export interface SelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  variant?: 'default' | 'success' | 'danger' | 'warning'
  size?: 'sm' | 'lg'
}

const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, variant = 'default', size, ...props }, ref) => {
    const getBootstrapClasses = () => {
      let classes = 'form-select'
      
      // Add variant classes
      if (variant === 'success') classes += ' is-valid'
      if (variant === 'danger') classes += ' is-invalid'
      if (variant === 'warning') classes += ' border-warning'
      
      // Add size classes
      if (size === 'sm') classes += ' form-select-sm'
      if (size === 'lg') classes += ' form-select-lg'
      
      // Add custom classes
      if (className) classes += ` ${className}`
      
      return classes
    }

    return (
      <select
        className={getBootstrapClasses()}
        ref={ref}
        {...props}
      />
    )
  }
)

Select.displayName = 'Select'

export default Select
