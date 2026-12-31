import { useId } from "react"
import clsx from "clsx"

import FormError from "@/app/_components/form-error"
import style from "./index.module.css"

function focusAtEnd(element) {
  element?.focus()
  element?.setSelectionRange(element.value.length, element.value.length)
}

// `rest` goes to the control, `register()` of react-hook-form among it
export default function FormField({
  label,
  as: Component = "input",
  isLabelHidden = false,
  hasFocus = false,
  error,
  ref,
  ...rest
}) {
  const id = useId()
  const errorId = `${id}-error`

  return (
    <div className={style.container}>
      <label
        htmlFor={id}
        className={clsx(style.label, isLabelHidden && style.isHidden)}
      >
        {label}
      </label>

      <Component
        id={id}
        ref={hasFocus ? focusAtEnd : ref}
        className={style.control}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error ? errorId : undefined}
        {...rest}
      />

      <FormError id={errorId}>{error}</FormError>
    </div>
  )
}
