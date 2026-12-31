import { notFound } from "next/navigation"

import JsonLd from "@/app/_components/json-ld"
import Layout from "@/app/_components/layout"
import PageHeader from "@/app/_components/page-header"
import RichText from "@/app/_components/rich-text"
import { getContentsPages, getContentsServices } from "@/app/_lib/contents"
import { getMeta } from "@/app/_lib/meta"
import { getSchemaOrgBreadcrumbs } from "@/app/_lib/schema-org"
import Service from "./service"
import { serviceImages } from "@/app/_lib/service-images"
import style from "./page.module.css"

export const dynamicParams = false

export async function generateStaticParams() {
  const contents = await Promise.all([
    getContentsPages(),
    getContentsServices(),
  ])
  return contents.flat().map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }) {
  const { slug } = await params
  const contents = await Promise.all([
    getContentsPages(),
    getContentsServices(),
  ])
  const { title, html } = contents.flat().find((c) => c.slug === slug)

  return getMeta({
    title,
    description: html,
    path: `/${slug}`,
    image: serviceImages[slug]?.src,
  })
}

export default async function ContentPage({ params }) {
  const { slug } = await params
  const [pages, services] = await Promise.all([
    getContentsPages(),
    getContentsServices(),
  ])

  const service = services.find((s) => s.slug === slug)
  if (service)
    return (
      <>
        <JsonLd
          data={getSchemaOrgBreadcrumbs([
            { title: "Paslaugos", path: "/paslaugos" },
            { title: service.title },
          ])}
        />

        <Service service={service} services={services} />
      </>
    )

  const page = pages.find((p) => p.slug === slug)
  if (!page) notFound()

  return (
    <Layout>
      <article>
        <PageHeader>{page.title}</PageHeader>

        <div className={style.text}>
          <RichText html={page.html} />
        </div>
      </article>
    </Layout>
  )
}
