"use client"

import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"

import Link from "@/app/_components/link"
import PageHeader from "@/app/_components/page-header"
import RichText from "@/app/_components/rich-text"
import { emptyShopCart } from "@/app/_lib/shop-cart"
import { configEmail, configName } from "@/lib/config.mjs"
import style from "./index.module.css"

const TITLES = {
  loading: "Luktelkite…",
  bank: "Ačiū",
  paid: "Ačiū",
  processing: "Ačiū",
  failed: "Apmokėjimas nepavyko",
}

const CHECK_INTERVAL = 1000
// most banks confirm within seconds, but some take hours
const CHECK_TIMEOUT = 30_000

const wait = (time) => new Promise((resolve) => setTimeout(resolve, time))

async function fetchStatus(reference) {
  try {
    const response = await fetch("/api/shop-order-payment-status", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reference }),
    })
    return (await response.json()).status
  } catch {
    return undefined
  }
}

// asks again while the bank is confirming the payment
async function fetchFinalStatus(reference, signal) {
  const deadline = Date.now() + CHECK_TIMEOUT
  let status = await fetchStatus(reference)

  while (status === "processing" && Date.now() < deadline) {
    await wait(CHECK_INTERVAL)
    if (signal.aborted) break
    // a check that didn't go through says nothing about the payment
    status = (await fetchStatus(reference)) || "processing"
  }

  return status || "failed"
}

export default function ShopOrderStatus() {
  const params = useSearchParams()
  const isBank = params.get("paymentMethod") === "bank"
  // EveryPay sent the buyer back with it
  const reference = params.get("payment_reference")
  const [paymentStatus, setPaymentStatus] = useState("loading")

  let status = paymentStatus
  if (isBank) status = "bank"
  else if (!reference) status = "failed"

  const isOrdered = ["bank", "paid", "processing"].includes(status)

  useEffect(() => {
    if (isBank || !reference) return

    const controller = new AbortController()
    const { signal } = controller
    fetchFinalStatus(reference, signal).then((finalStatus) => {
      if (!signal.aborted) setPaymentStatus(finalStatus)
    })
    return () => controller.abort()
  }, [isBank, reference])

  useEffect(() => {
    if (isOrdered) emptyShopCart()
  }, [isOrdered])

  return (
    <>
      <PageHeader>{TITLES[status]}</PageHeader>

      {status !== "loading" && (
        <div className={style.container}>
          <RichText className={style.text}>
            {isOrdered ? (
              <p>
                Jūsų užsakymą gavome! 😊
                <br />
                Apie eigą informuosime el. paštu.
              </p>
            ) : (
              <p>
                Iškilo nesklandumų? Praneškite mums el. paštu{" "}
                <Link href={`mailto:${configEmail}`}>{configEmail}</Link>
              </p>
            )}

            {status === "processing" && (
              <p>
                Laukiame banko patvirtinimo – kartais tai šiek tiek užtrunka.
                Jums nieko daugiau daryti nereikia.
              </p>
            )}

            {isBank && (
              <p>
                Kadangi pasirinkote apmokėjimą banko pavedimu, užsakymą
                pradėsime vykdyti iškart gavę Jūsų apmokėjimą žemiau nurodytais
                rekvizitais:
              </p>
            )}
          </RichText>

          {isBank && (
            <RichText className={style.bank}>
              <p>
                Gavėjas: <strong>Auksė Valutienė</strong>
                <br />
                Sąskaitos nr.: <strong>LT527300010136556399</strong>, Swedbank
                <br />
                Mokėjimo paskirtis:{" "}
                <strong>
                  {configName} {params.get("orderId")}
                </strong>
                <br />
                Suma: <strong>{params.get("total")} EUR</strong>
              </p>
            </RichText>
          )}

          <RichText className={style.text}>
            <p>
              <Link href="/parduotuve">← atgal į parduotuvę</Link>
            </p>
          </RichText>
        </div>
      )}
    </>
  )
}
