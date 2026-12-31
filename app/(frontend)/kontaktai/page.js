import ContactMap from "@/app/_components/contact-map"
import JsonLd from "@/app/_components/json-ld"
import Layout from "@/app/_components/layout"
import Link from "@/app/_components/link"
import PageHeader from "@/app/_components/page-header"
import { getMeta } from "@/app/_lib/meta"
import { getSchemaOrgBusiness } from "@/app/_lib/schema-org"
import EnvelopeSvg from "@/icons/envelope.svg"
import LocationSvg from "@/icons/location.svg"
import SealSvg from "@/icons/seal.svg"
import style from "./page.module.css"

export const metadata = getMeta({
  title: "Kontaktai",
  description: "Pilies g. 14, Klaipėda LT-91234. info@underpress.lt",
  path: "/kontaktai",
})

export default function ContactPage() {
  return (
    <Layout>
      <JsonLd data={getSchemaOrgBusiness("/kontaktai")} />

      <PageHeader>Kontaktai</PageHeader>

      <div className={style.container}>
        <div className={style.info}>
          <div className={style.inner}>
            <div className={style.box}>
              <dl>
                <dt title="El. paštas">
                  <EnvelopeSvg aria-hidden="true" />

                  <span>El. paštas</span>
                </dt>

                <dd>
                  <Link href="mailto:info@underpress.lt">
                    info@underpress.lt
                  </Link>
                </dd>

                <dt title="Adresas">
                  <LocationSvg aria-hidden="true" />

                  <span>Adresas</span>
                </dt>

                <dd>Pilies g. 14, Klaipėda LT-91234</dd>

                <dt title="Mokesčių mokėtojas">
                  <SealSvg aria-hidden="true" />

                  <span>Mokesčių mokėtojas</span>
                </dt>

                <dd>Individualios veiklos nr.: 1313568</dd>
              </dl>
            </div>
          </div>
        </div>

        <div className={style.map}>
          <ContactMap />
        </div>
      </div>
    </Layout>
  )
}
