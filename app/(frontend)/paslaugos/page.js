import NextImage from "next/image"

import Layout from "@/app/_components/layout"
import Link from "@/app/_components/link"
import PageHeader from "@/app/_components/page-header"
import ServicesList from "@/app/_components/services-list"
import { getContentsServices } from "@/app/_lib/contents"
import { getMeta } from "@/app/_lib/meta"
import { serviceImages } from "@/app/_lib/service-images"
import style from "./page.module.css"

export const metadata = getMeta({
  title: "Paslaugos",
  description:
    "Kvietimai, vardo kortelės, sėdėjimo planai, etiketės, atvirukai, dovanų kuponai ir kitos šventinės spaudos bei grafinio dizaino paslaugos. Spaustuvė Klaipėdoje.",
  path: "/paslaugos",
})

export default async function ServicesPage() {
  const services = await getContentsServices()

  return (
    <Layout>
      <PageHeader>Paslaugos</PageHeader>

      <ul className={style.primary}>
        {services
          .filter(({ primary }) => primary)
          .map(({ slug, title }) => {
            const [first, ...rest] = title.split(" ")

            return (
              <li key={slug}>
                <Link href={`/${slug}`}>
                  <NextImage
                    src={serviceImages[slug]}
                    alt=""
                    sizes="(width <= 640px) 130vw, 40vw"
                    preload={true}
                  />

                  <h2>
                    <span>
                      <b>
                        {first} <br />
                        {rest.join(" ")}
                      </b>
                    </span>
                  </h2>
                </Link>
              </li>
            )
          })}
      </ul>

      <div className={style.secondary}>
        <ServicesList
          title="Gaminiai"
          services={services.filter(({ primary }) => !primary)}
        />
      </div>
    </Layout>
  )
}
