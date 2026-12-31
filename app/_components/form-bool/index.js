import { useId } from "react"

import FormError from "@/app/_components/form-error"
import style from "./index.module.css"

export default function FormBool({
  type = "checkbox",
  label,
  error,
  ref,
  ...rest
}) {
  const errorId = `${useId()}-error`

  return (
    <div>
      <label className={style.label}>
        <input
          ref={ref}
          type={type}
          aria-invalid={error ? "true" : undefined}
          aria-describedby={error ? errorId : undefined}
          {...rest}
        />

        <span>{label}</span>
      </label>

      <FormError id={errorId}>{error}</FormError>
    </div>
  )
}
