import { useId, useState } from "react"
import clsx from "clsx"

import Button from "@/app/_components/button"
import FormField from "@/app/_components/form-field"
import CheckSvg from "@/icons/check.svg"
import EditSvg from "@/icons/edit.svg"
import style from "./text.module.css"

function getToggleLabel({ isOpen, value, isInCart }) {
  if (isOpen) return "Atšaukti"
  if (!value) return "Įrašyti"
  return isInCart ? "Koreguoti" : "Pateikta"
}

export default function Text({ title, description, value, onSave, isInCart }) {
  const titleId = useId()
  const [isOpen, setIsOpen] = useState(false)
  const [error, setError] = useState(null)

  const toggle = () => {
    setIsOpen((v) => !v)
    setError(null)
  }

  const submit = (e) => {
    e.preventDefault()
    const text = new FormData(e.currentTarget).get("text").trim()

    if (!text) {
      setError("Privalomas laukas")
      return
    }

    onSave(text)
    setIsOpen(false)
  }

  return (
    <div className={style.container}>
      <h3 id={titleId}>{title}</h3>

      <button
        type="button"
        className={clsx(style.toggle, value && style.hasValue)}
        aria-expanded={isOpen}
        aria-describedby={titleId}
        onClick={toggle}
      >
        {value ? (
          <CheckSvg aria-hidden="true" />
        ) : (
          <EditSvg aria-hidden="true" />
        )}

        {getToggleLabel({ isOpen, value, isInCart })}
      </button>

      {!isOpen && value && <p className={style.value}>{value}</p>}

      {isOpen && (
        <>
          {description && <p className={style.description}>{description}</p>}

          <form onSubmit={submit} noValidate={true}>
            <FormField
              as="textarea"
              name="text"
              label={title}
              isLabelHidden={true}
              hasFocus={true}
              defaultValue={value}
              maxLength={10000}
              error={error}
            />

            <div className={style.submit}>
              <Button type="submit" size="small">
                Išsaugoti
              </Button>
            </div>
          </form>
        </>
      )}
    </div>
  )
}
