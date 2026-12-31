import { useId, useState } from "react"
import Fuse from "fuse.js"
import clsx from "clsx"

import FormBool from "@/app/_components/form-bool"
import FormError from "@/app/_components/form-error"
import style from "./index.module.css"

function search(options, query) {
  const fuse = new Fuse(options, { keys: ["label"], threshold: 0.3 })
  return fuse.search(query).map(({ item }) => item.value)
}

// one of `options`. `rest` goes to each of the radio buttons, `checkedValue` is
// for a group that isn't controlled by a form
export default function FormBoolGroup({
  label,
  options,
  isLabelHidden = false,
  filterPlaceholder,
  checkedValue,
  error,
  ...rest
}) {
  const errorId = `${useId()}-error`
  const [query, setQuery] = useState("")

  const found = query.trim() ? search(options, query.trim()) : null

  return (
    <fieldset aria-describedby={error ? errorId : undefined}>
      <legend className={clsx(style.label, isLabelHidden && style.isHidden)}>
        {label}
      </legend>

      {filterPlaceholder && (
        <input
          type="search"
          className={style.filter}
          placeholder={filterPlaceholder}
          aria-label={filterPlaceholder}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          // it's within a form, which it would submit
          onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
        />
      )}

      {found?.length === 0 ? (
        <p className={style.empty} role="status">
          Tokių pasirinkimų nėra
        </p>
      ) : null}

      <div
        className={clsx(style.options, filterPlaceholder && style.isScrollable)}
        hidden={found?.length === 0}
      >
        {options.map(({ value, label }) => (
          // hidden rather than left out: the form forgets a removed field
          <div key={value} hidden={found ? !found.includes(value) : false}>
            <FormBool
              type="radio"
              value={value}
              label={label}
              checked={
                checkedValue === undefined ? undefined : checkedValue === value
              }
              {...rest}
            />
          </div>
        ))}
      </div>

      <FormError id={errorId}>{error}</FormError>
    </fieldset>
  )
}
