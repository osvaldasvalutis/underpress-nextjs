"use client"

import { useId, useState } from "react"
import { useRouter } from "next/navigation"
import { useForm, useWatch } from "react-hook-form"

import Button from "@/app/_components/button"
import FormBool from "@/app/_components/form-bool"
import FormBoolGroup from "@/app/_components/form-bool-group"
import FormField from "@/app/_components/form-field"
import FormRadioTabs from "@/app/_components/form-radio-tabs"
import Link from "@/app/_components/link"
import RichText from "@/app/_components/rich-text"
import { updateShopCartPrices, useShopCart } from "@/app/_lib/shop-cart"
import { formatPrice } from "@/app/_lib/format-price"
import { patternEmail, patternPhone } from "@/app/_lib/patterns"
import { shopPayments } from "@/app/_lib/shop-payments"
import {
  getShopShippingMethods,
  shopShippingBusStations,
  shopShippingOversizedNote,
} from "@/app/_lib/shop-shipping"
import { configAddressStreet } from "@/lib/config.mjs"
import style from "./index.module.css"

const REQUIRED = "Privalomas laukas"
const FAILED = "Užsakymo sukurti nepavyko. Pamėginkite dar kartą."
const OUTDATED =
  "Kai kurių krepšelio prekių kainos pasikeitė arba jų nebeturime. Krepšelį atnaujinome – peržiūrėkite jį ir pamėginkite dar kartą."

const PAYMENTS = shopPayments.map((payment) => ({
  ...payment,
  sticker: payment.isComingSoon && "Jau greitai!",
}))

const required = {
  validate: (value) => Boolean(value?.trim()) || REQUIRED,
}
const requiredChoice = { required: REQUIRED }
// the ones that show only for some of the choices
const conditional = { shouldUnregister: true }

// never throws: `{ redirectUrl }`, or `{ prices }` when the cart is outdated,
// or nothing of them
async function requestOrder(data) {
  try {
    const response = await fetch("/api/shop-order-create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })
    return await response.json()
  } catch {
    return {}
  }
}

export default function ShopCheckout({ terminals }) {
  const id = useId()
  const router = useRouter()
  const { items, total, isReady } = useShopCart()
  const [error, setError] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    mode: "onTouched",
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      hasInvoice: false,
      shipping: null,
      payment: null,
      terms: false,
      website: "",
    },
  })
  const [hasInvoice, shipping, payment] = useWatch({
    control,
    name: ["hasInvoice", "shipping", "payment"],
  })

  const isComingSoon = Boolean(
    PAYMENTS.find(({ value }) => value === payment)?.isComingSoon
  )

  const hasOversized = items.some((item) => item.oversized)
  const shippingMethods = getShopShippingMethods(hasOversized)
  const shippingPrice = shippingMethods.find(
    ({ value }) => value === shipping
  )?.price

  const submit = async (values) => {
    setError(null)
    setIsSubmitting(true)

    const { redirectUrl, prices } = await requestOrder({
      items: items.map(({ productId, quantity, price, info }) => ({
        productId,
        quantity,
        price,
        info,
      })),
      buyer: {
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
        phone: values.phone,
      },
      invoice: values.hasInvoice
        ? {
            company: values.invoiceCompany,
            code: values.invoiceCode,
            address: values.invoiceAddress,
            vat: values.invoiceVat,
          }
        : null,
      shipping: {
        method: values.shipping,
        terminal: values.terminal,
        bus: values.bus,
      },
      payment: { method: values.payment },
      terms: values.terms,
      website: values.website,
    })

    if (redirectUrl?.startsWith("/")) {
      router.push(redirectUrl)
      return
    }
    if (redirectUrl) {
      window.location.assign(redirectUrl)
      return
    }

    if (prices) updateShopCartPrices(prices)
    setError(prices ? OUTDATED : FAILED)
    setIsSubmitting(false)
  }

  if (isReady && !items.length)
    return (
      <div className={style.container}>
        {error && (
          <p className={style.error} role="alert">
            {error}
          </p>
        )}

        <RichText>
          <p>
            Krepšelis tuščias 😊 Prekes galite išsirinkti{" "}
            <Link href="/parduotuve">parduotuvėje</Link>.
          </p>
        </RichText>
      </div>
    )

  return (
    <div className={style.container}>
      {error && (
        <p
          className={style.error}
          role="alert"
          ref={(node) => node?.scrollIntoView({ block: "center" })}
        >
          {error}
        </p>
      )}

      <form
        className={style.fields}
        onSubmit={handleSubmit(submit)}
        noValidate={true}
      >
        {/* a trap: people don't see it, and the order is refused if it's filled in */}
        <input
          type="text"
          className={style.trap}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          {...register("website")}
        />

        <div className={style.cols}>
          <FormField
            label="Vardas"
            autoComplete="given-name"
            error={errors.firstName?.message}
            {...register("firstName", required)}
          />

          <FormField
            label="Pavardė"
            autoComplete="family-name"
            error={errors.lastName?.message}
            {...register("lastName", required)}
          />
        </div>

        <div className={style.cols}>
          <FormField
            type="email"
            label="El. paštas"
            autoComplete="email"
            error={errors.email?.message}
            {...register("email", {
              required: REQUIRED,
              validate: (value) =>
                patternEmail.test(value.trim()) ||
                "Netaisyklingas el. pašto adresas",
            })}
          />

          <FormField
            type="tel"
            label="Telefono nr."
            autoComplete="tel"
            error={errors.phone?.message}
            {...register("phone", {
              required: REQUIRED,
              validate: (value) =>
                patternPhone.test(value.trim()) ||
                "Netaisyklingas telefono nr.",
            })}
          />
        </div>

        <FormBool
          label="Norėsiu sąskaitos įmonei"
          {...register("hasInvoice")}
        />

        {hasInvoice && (
          <div className={style.sub}>
            <div className={style.fields}>
              <div className={style.cols}>
                <FormField
                  label="Įmonės pavadinimas"
                  autoComplete="organization"
                  error={errors.invoiceCompany?.message}
                  {...register("invoiceCompany", {
                    ...required,
                    ...conditional,
                  })}
                />

                <FormField
                  label="Įmonės kodas"
                  inputMode="numeric"
                  error={errors.invoiceCode?.message}
                  {...register("invoiceCode", {
                    ...conditional,
                    required: REQUIRED,
                    validate: (value) =>
                      /^\d+$/.test(value.trim()) || "Įveskite tik skaičius",
                  })}
                />
              </div>

              <div className={style.cols}>
                <FormField
                  label="Įmonės adresas"
                  error={errors.invoiceAddress?.message}
                  {...register("invoiceAddress", {
                    ...required,
                    ...conditional,
                  })}
                />

                <FormField
                  label="Įmonės PVM kodas"
                  {...register("invoiceVat", conditional)}
                />
              </div>
            </div>
          </div>
        )}

        <div className={style.heading}>
          <h2 id={`${id}-shipping`}>Pristatyti</h2>

          {hasOversized && <p>{shopShippingOversizedNote}</p>}
        </div>

        <FormRadioTabs
          labelledBy={`${id}-shipping`}
          options={shippingMethods}
          error={errors.shipping?.message}
          {...register("shipping", requiredChoice)}
        />

        {shipping === "postLtTerminal" && (
          <div className={style.sub}>
            <FormBoolGroup
              label="Paštomatas"
              options={terminals}
              filterPlaceholder="Ieškoti paštomato"
              error={errors.terminal?.message}
              {...register("terminal", { ...requiredChoice, ...conditional })}
            />
          </div>
        )}

        {shipping === "bus" && (
          <div className={style.sub}>
            <FormBoolGroup
              label="Autobusų stotis"
              options={shopShippingBusStations}
              filterPlaceholder="Ieškoti autobusų stoties"
              error={errors.bus?.message}
              {...register("bus", { ...requiredChoice, ...conditional })}
            />
          </div>
        )}

        {shipping === "pickup" && (
          <p className={style.note}>
            Atsiimti galėsite {configAddressStreet}, Klaipėdos senamiestyje, iš
            anksto sutartu laiku.
          </p>
        )}

        <div className={style.heading}>
          <h2 id={`${id}-payment`}>Apmokėsiu</h2>
        </div>

        <FormRadioTabs
          labelledBy={`${id}-payment`}
          options={PAYMENTS}
          error={errors.payment?.message}
          {...register("payment", requiredChoice)}
        />

        {payment === "bank" && (
          <p className={style.note}>
            Rekvizitus parodysime sukūrus užsakymą, o jį pradėsime vykdyti
            iškart, gavę Jūsų apmokėjimą.
          </p>
        )}

        {isComingSoon && (
          <p className={style.note}>
            Jau greitai! O kol kas pasirinkite bankinį pavedimą – ačiū.
          </p>
        )}

        {payment === "everypay" && !isComingSoon && (
          <p className={style.note}>
            Sukūrus užsakymą nukreipsime į apmokėjimo puslapį, kuriame galėsite
            pasirinkti savo banką arba mokėti kortele.
          </p>
        )}

        <p className={style.total}>
          {shippingPrice !== undefined && (
            <>
              <strong>{formatPrice(shippingPrice)}</strong>&nbsp;pristatymas
              {" + "}
              <strong>{formatPrice(total)}</strong>&nbsp;prekės{" = "}
            </>
          )}
          <b>{formatPrice(total + (shippingPrice || 0))}</b>&nbsp;viso
        </p>

        <FormBool
          label={
            <>
              Su pirkimo{" "}
              <Link href="/taisykles" target="_blank">
                taisyklėmis
              </Link>{" "}
              susipažinau ir sutinku
            </>
          }
          error={errors.terms?.message}
          {...register("terms", {
            required: "Privalote sutikti su taisyklėmis",
          })}
        />

        <Button
          type="submit"
          size="large"
          isBlock={true}
          disabled={isSubmitting || isComingSoon}
        >
          {isSubmitting
            ? "Luktelkite…"
            : payment === "everypay" && !isComingSoon
              ? "Apmokėti užsakymą"
              : "Sukurti užsakymą"}
        </Button>
      </form>
    </div>
  )
}
