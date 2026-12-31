"use client"

import { useState } from "react"
import clsx from "clsx"

import Button from "@/app/_components/button"
import QuantityAdjuster from "@/app/_components/quantity-adjuster"
import ShopRequiredInfoFields from "@/app/_components/shop-required-info-fields"
import { addShopCartItem } from "@/app/_lib/shop-cart"
import style from "./index.module.css"

const MESSAGE_DURATION = 2000

// `product`: what the cart shows of it
export default function ShopProductForm({ product }) {
  const { id, minQuantity, requiredInfo, ...rest } = product

  const [quantity, setQuantity] = useState(minQuantity)
  const [info, setInfo] = useState({})
  const [addedCount, setAddedCount] = useState(0)
  const [isAdded, setIsAdded] = useState(false)
  const [isAlerted, setIsAlerted] = useState(false)
  const [isNudged, setIsNudged] = useState(false)

  const save = (slug, value) => setInfo((v) => ({ ...v, [slug]: value }))

  const add = () => {
    if (!requiredInfo.every((slug) => info[slug])) {
      setIsAlerted(true)
      setIsNudged(true)
      window.setTimeout(() => setIsNudged(false), MESSAGE_DURATION)
      return
    }

    addShopCartItem({
      ...rest,
      productId: id,
      minQuantity,
      requiredInfo,
      info,
      quantity,
    })

    setQuantity(minQuantity)
    setInfo({})
    setIsAlerted(false)
    setAddedCount((v) => v + 1)
    setIsAdded(true)
    window.setTimeout(() => setIsAdded(false), MESSAGE_DURATION)
  }

  return (
    <>
      {requiredInfo.length > 0 && (
        <section
          className={clsx(
            style.info,
            isNudged && style.isNudged,
            isAlerted && style.isAlerted
          )}
        >
          <h2 role={isAlerted ? "alert" : undefined}>
            Prieš dedant į krepšelį nurodykite papildomą informaciją
          </h2>

          <ShopRequiredInfoFields
            // empties the fields once it's in the cart
            key={addedCount}
            slugs={requiredInfo}
            values={info}
            onSave={save}
          />
        </section>
      )}

      <div className={style.cart}>
        <QuantityAdjuster
          value={quantity}
          min={minQuantity}
          onUpdate={setQuantity}
        />

        <Button size="large" onClick={add}>
          <span aria-live="polite">{isAdded ? "Pridėta!" : "Į krepšelį"}</span>
        </Button>
      </div>
    </>
  )
}
