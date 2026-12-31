"use client"

import { useId } from "react"

import Button from "@/app/_components/button"
import Image from "@/app/_components/image"
import Link from "@/app/_components/link"
import QuantityAdjuster from "@/app/_components/quantity-adjuster"
import ShopRequiredInfoFields from "@/app/_components/shop-required-info-fields"
import RichText from "@/app/_components/rich-text"
import {
  removeShopCartItem,
  updateShopCartItem,
  useShopCart,
} from "@/app/_lib/shop-cart"
import { formatPrice } from "@/app/_lib/format-price"
import DeleteSvg from "@/icons/delete.svg"
import style from "./index.module.css"

export default function ShopCart() {
  const id = useId()
  const { items, count, total, isReady } = useShopCart()

  if (!items.length)
    return (
      <RichText className={style.message}>
        {isReady ? (
          <p>
            Krepšelis tuščias 😊 Prekes galite išsirinkti{" "}
            <Link href="/parduotuve">parduotuvėje</Link>.
          </p>
        ) : (
          <p>Rūšiuojame Jūsų išsirinktas prekes… 🛒</p>
        )}
      </RichText>
    )

  return (
    <div className={style.container}>
      <div className={style.table}>
        <table>
          <thead>
            <tr>
              <th className={style.image} aria-label="Nuotrauka" />
              <th className={style.title}>Prekė</th>
              <th className={style.price}>Kaina</th>
              <th className={style.quantity}>Kiekis</th>
              <th className={style.price}>Suma</th>
              <th aria-label="Veiksmai" />
            </tr>
          </thead>

          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td className={style.image}>
                  {item.image && (
                    <Link href={item.path} tabIndex={-1} aria-hidden="true">
                      <Image image={item.image} alt="" sizes="140px" />
                    </Link>
                  )}
                </td>

                <td className={style.title}>
                  <Link href={item.path} id={`${id}-${item.id}`}>
                    {item.title}
                  </Link>

                  {item.requiredInfo.length > 0 && (
                    <ShopRequiredInfoFields
                      isInCart={true}
                      slugs={item.requiredInfo}
                      values={item.info}
                      onSave={(slug, value) =>
                        updateShopCartItem(item.id, {
                          info: { ...item.info, [slug]: value },
                        })
                      }
                    />
                  )}
                </td>

                <td className={style.price}>
                  <span>{formatPrice(item.price)}</span>
                </td>

                <td>
                  <QuantityAdjuster
                    value={item.quantity}
                    min={item.minQuantity}
                    describedBy={`${id}-${item.id}`}
                    onUpdate={(quantity) =>
                      updateShopCartItem(item.id, { quantity })
                    }
                  />
                </td>

                <td className={style.price}>
                  <span>{formatPrice(item.price * item.quantity)}</span>
                </td>

                <td className={style.remove}>
                  <button
                    type="button"
                    title="Pašalinti prekę"
                    aria-describedby={`${id}-${item.id}`}
                    onClick={() => removeShopCartItem(item.id)}
                  >
                    <DeleteSvg aria-hidden="true" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className={style.total}>
        <span>Viso prekių: &nbsp; {count} &nbsp; už</span>

        <strong>{formatPrice(total)}</strong>
      </p>

      <div className={style.next}>
        <p>Kitame žingsnyje paprašysime įvesti pristatymo informaciją</p>

        <Button href="/krepselis/pristatymas" size="large">
          Toliau
        </Button>
      </div>
    </div>
  )
}
