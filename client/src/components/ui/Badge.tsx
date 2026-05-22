import React from 'react'

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info' | 'light' | 'dark'
  pill?: boolean
}

const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = 'primary', pill, ...props }, ref) => {
    const getBootstrapClasses = () => {
      let classes = 'badge'
      
      // Add variant classes
      classes += ` bg-${variant}`
      
      // Add pill class if needed
      if (pill) classes += ' rounded-pill'
      
      // Add custom classes
      if (className) classes += ` ${className}`
      
      return classes
    }

    return (
      <span
        ref={ref}
        className={getBootstrapClasses()}
        {...props}
      />
    )
  }
)

Badge.displayName = 'Badge'

export default Badge
