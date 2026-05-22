import React from 'react'

export interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  htmlFor?: string
  required?: boolean
}

const Label = React.forwardRef<HTMLLabelElement, LabelProps>(
  ({ className, htmlFor, required, children, ...props }, ref) => {
    return (
      <label
        ref={ref}
        htmlFor={htmlFor}
        className={`form-label ${className || ''}`}
        {...props}
      >
        {children}
        {required && <span className="text-danger ms-1">*</span>}
      </label>
    )
  }
)

Label.displayName = 'Label'

export default Label
