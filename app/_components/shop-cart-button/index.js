"use client"

import clsx from "clsx"

import Link from "@/app/_components/link"
import { useShopCart } from "@/app/_lib/shop-cart"
import CartSvg from "@/icons/cart.svg"
import style from "./index.module.css"

export default function ShopCartButton() {
  const { count, isNudged } = useShopCart()

  if (!count) return null

  return (
    <Link
      href="/krepselis"
      title="Krepšelis"
      aria-label={`Krepšelis, prekių: ${count}`}
      className={clsx(style.button, isNudged && style.isNudged)}
    >
      <span aria-hidden="true">
        <CartSvg />

        <b>{count}</b>
      </span>
    </Link>
  )
}
