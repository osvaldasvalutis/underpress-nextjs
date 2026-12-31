import NextImage from "next/image"

import Layout from "@/app/_components/layout"
import Link from "@/app/_components/link"
import MediaCarousel from "@/app/_components/media-carousel"
import PageHeader from "@/app/_components/page-header"
import RichText from "@/app/_components/rich-text"
import ServicesList from "@/app/_components/services-list"
import { getInstagramPosts } from "@/app/_lib/instagram"
import { serviceImages } from "@/app/_lib/service-images"
import style from "./service.module.css"

const MAX_POSTS = 10

export default async function Service({ service, services }) {
  const { slug, title, html, primary, tags } = service
  const image = primary && serviceImages[slug]

  const posts = primary ? [] : await getInstagramPosts()
  const media = posts
    .filter((post) => post.tags.some((tag) => tags.includes(tag)))
    .slice(0, MAX_POSTS)
    .flatMap((post) => post.media.slice(0, 1))

  return (
    <Layout headerActivePath="/paslaugos">
      <article>
        <PageHeader prefix={<Link href="/paslaugos">Paslaugos</Link>}>
          {title}
        </PageHeader>

        {image && (
          <figure className={style.image}>
            <NextImage src={image} alt={title} sizes="100vw" preload={true} />
          </figure>
        )}

        {media.length > 0 && (
          <div className={style.carousel}>
            <MediaCarousel media={media} alt={title} isFullscreen={true} />
          </div>
        )}

        <div className={style.text}>
          <RichText html={html} className={style.main} />

          <aside>
            <p>
              Galiu padėti?
              <br />
              <Link href="/kontaktai">Susisiekime</Link>
            </p>
          </aside>
        </div>
      </article>

      <div className={style.services}>
        <ServicesList
          title="Kitos paslaugos"
          services={services}
          activeSlug={slug}
        />
      </div>
    </Layout>
  )
}
