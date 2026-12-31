import { useId } from "react"

import FormError from "@/app/_components/form-error"
import style from "./index.module.css"

// `labelledBy`: the id of the heading above. `rest` goes to each radio button
export default function FormRadioTabs({ labelledBy, options, error, ...rest }) {
  const errorId = `${useId()}-error`

  return (
    <div
      role="radiogroup"
      aria-invalid={error ? "true" : undefined}
      aria-labelledby={labelledBy}
      aria-describedby={error ? errorId : undefined}
    >
      <div className={style.options}>
        {options.map(({ value, label, sticker }) => (
          <label key={value}>
            <input type="radio" value={value} {...rest} />

            <span>{label}</span>

            {sticker && <small>{sticker}</small>}
          </label>
        ))}
      </div>

      <FormError id={errorId}>{error}</FormError>
    </div>
  )
}
