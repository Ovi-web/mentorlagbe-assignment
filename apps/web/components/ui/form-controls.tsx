import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from "react"

type BaseFieldProps = {
  id: string
  label: string
  error?: string
  required?: boolean
  className?: string
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null
  return (
    <p className="mt-1.5 text-sm font-medium text-danger" id={`${id}-error`} role="alert">
      {message}
    </p>
  )
}

export function TextField({
  id,
  label,
  error,
  required,
  className,
  ...props
}: BaseFieldProps & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className={className}>
      <label className="field-label" htmlFor={id}>
        {label}
        {required ? <span aria-hidden="true" className="text-danger"> *</span> : null}
      </label>
      <input
        aria-describedby={error ? `${id}-error` : undefined}
        aria-invalid={Boolean(error)}
        className="field-control"
        id={id}
        required={required}
        {...props}
      />
      <FieldError id={id} message={error} />
    </div>
  )
}

export function SelectField({
  id,
  label,
  error,
  required,
  className,
  children,
  ...props
}: BaseFieldProps & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className={className}>
      <label className="field-label" htmlFor={id}>
        {label}
        {required ? <span aria-hidden="true" className="text-danger"> *</span> : null}
      </label>
      <select
        aria-describedby={error ? `${id}-error` : undefined}
        aria-invalid={Boolean(error)}
        className="field-control"
        id={id}
        required={required}
        {...props}
      >
        {children}
      </select>
      <FieldError id={id} message={error} />
    </div>
  )
}

export function TextAreaField({
  id,
  label,
  error,
  required,
  className,
  ...props
}: BaseFieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <div className={className}>
      <label className="field-label" htmlFor={id}>
        {label}
        {required ? <span aria-hidden="true" className="text-danger"> *</span> : null}
      </label>
      <textarea
        aria-describedby={error ? `${id}-error` : undefined}
        aria-invalid={Boolean(error)}
        className="field-control min-h-28"
        id={id}
        required={required}
        {...props}
      />
      <FieldError id={id} message={error} />
    </div>
  )
}
