import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

interface ProtectedActionProps {
  children: React.ReactNode
  fallback?: React.ReactNode
  showMessage?: boolean
}

const ProtectedAction: React.FC<ProtectedActionProps> = ({ 
  children, 
  fallback = null,
  showMessage = true 
}) => {
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()

  const handleClick = (e: React.MouseEvent) => {
    if (!isAuthenticated) {
      e.preventDefault()
      e.stopPropagation()
      navigate('/register')
    }
  }

  if (isAuthenticated) {
    return <>{children}</>
  }

  return (
    <div onClick={handleClick} style={{ cursor: 'pointer' }}>
      {fallback || (
        <div className="position-relative d-inline-block">
          {React.Children.map(children, (child) => {
            if (React.isValidElement(child)) {
              return React.cloneElement(child, {
                disabled: true,
                className: `${child.props.className || ''} opacity-75`,
                onClick: handleClick
              })
            }
            return child
          })}
          {showMessage && (
            <small className="d-block text-muted mt-1 text-center">
              
            </small>
          )}
        </div>
      )}
    </div>
  )
}

export default ProtectedAction
