"use client"

import { useState } from "react"

import MinusSvg from "@/icons/minus.svg"
import PlusSvg from "@/icons/plus.svg"
import style from "./index.module.css"

// `describedBy`: the id of what the quantity is of
export default function QuantityAdjuster({
  value,
  min = 1,
  describedBy,
  onUpdate,
}) {
  // what's being typed, until the field is left
  const [draft, setDraft] = useState(null)

  const update = (input) => {
    setDraft(null)
    onUpdate(Math.max(parseInt(input, 10) || min, min))
  }

  return (
    <div className={style.container}>
      <button
        type="button"
        title="Sumažinti kiekį"
        aria-describedby={describedBy}
        disabled={value <= min}
        onClick={() => update(value - 1)}
      >
        <MinusSvg aria-hidden="true" />
      </button>

      <input
        type="text"
        inputMode="numeric"
        aria-label="Kiekis"
        aria-describedby={describedBy}
        value={draft ?? value}
        onChange={(e) => setDraft(e.target.value.replace(/\D/g, ""))}
        onBlur={() => draft !== null && update(draft)}
        onKeyUp={(e) => e.key === "Enter" && e.currentTarget.blur()}
      />

      <button
        type="button"
        title="Padidinti kiekį"
        aria-describedby={describedBy}
        onClick={() => update(value + 1)}
      >
        <PlusSvg aria-hidden="true" />
      </button>
    </div>
  )
}
