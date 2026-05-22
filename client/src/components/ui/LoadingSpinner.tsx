import React from 'react'

export interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ size = 'md', className = '' }) => {
  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return 'spinner-border-sm'
      case 'lg':
        return 'spinner-border-lg'
      default:
        return ''
    }
  }

  return (
    <div className={`spinner-border ${getSizeClasses()} ${className}`} role="status">
      <span className="visually-hidden">Loading...</span>
    </div>
  )
}

export default LoadingSpinner
