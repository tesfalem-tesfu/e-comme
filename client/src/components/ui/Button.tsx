import React from 'react'

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info' | 'light' | 'dark' | 'outline-primary' | 'outline-secondary' | 'outline-success' | 'outline-danger' | 'outline-warning' | 'outline-info' | 'outline-light' | 'outline-dark' | 'link'
  size?: 'sm' | 'lg'
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size, ...props }, ref) => {
    const getBootstrapClasses = () => {
      let classes = 'btn'
      
      // Add variant classes
      if (variant.startsWith('outline-')) {
        classes += ` btn-outline-${variant.replace('outline-', '')}`
      } else if (variant === 'link') {
        classes += ' btn-link'
      } else {
        classes += ` btn-${variant}`
      }
      
      // Add size classes
      if (size === 'sm') classes += ' btn-sm'
      if (size === 'lg') classes += ' btn-lg'
      
      // Add custom classes
      if (className) classes += ` ${className}`
      
      return classes
    }

    return (
      <button
        className={getBootstrapClasses()}
        ref={ref}
        {...props}
      />
    )
  }
)

Button.displayName = 'Button'

export default Button
