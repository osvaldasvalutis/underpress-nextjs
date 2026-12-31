import { useId, useState } from "react"
import clsx from "clsx"

import FormBoolGroup from "@/app/_components/form-bool-group"
import {
  shopRequiredInfoPaperColors,
  shopRequiredInfoTextColors,
} from "@/app/_lib/shop-required-info"
import style from "./colors.module.css"

export default function Colors({ title, value, onSave, isInCart }) {
  const id = useId()
  const [text, setText] = useState(
    value?.text || shopRequiredInfoTextColors[0].value
  )

  // the paper goes with the text color it was chosen for
  const paper = value?.text === text ? value.paper : null

  const changeText = (e) => {
    setText(e.target.value)
    // the cart keeps the previous pair until there's a new one
    if (!isInCart) onSave(undefined)
  }

  return (
    <div>
      <h3 className={style.title}>{title}</h3>

      <FormBoolGroup
        name={`${id}-text`}
        label="Teksto spalva"
        isLabelHidden={true}
        options={shopRequiredInfoTextColors}
        onChange={changeText}
        checkedValue={text}
      />

      <fieldset className={style.paper}>
        <legend className={style.subtitle}>Popieriaus spalva</legend>

        <div className={style.papers}>
          {shopRequiredInfoPaperColors
            .filter((color) => color.text.includes(text))
            .map(({ value, label, color }) => (
              <label key={value}>
                <input
                  type="radio"
                  name={`${id}-paper`}
                  value={value}
                  checked={paper === value}
                  onChange={() => onSave({ text, paper: value })}
                />

                <i
                  className={clsx(color === "#ffffff" && style.isWhite)}
                  style={{ backgroundColor: color }}
                />

                <span>{label}</span>
              </label>
            ))}
        </div>
      </fieldset>

      {isInCart && !paper && (
        <p className={style.hint} role="status">
          Pasirinkite popieriaus spalvą
        </p>
      )}
    </div>
  )
}
