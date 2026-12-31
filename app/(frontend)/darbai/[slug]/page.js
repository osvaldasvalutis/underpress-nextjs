import { notFound } from "next/navigation"

import JsonLd from "@/app/_components/json-ld"
import Layout from "@/app/_components/layout"
import Link from "@/app/_components/link"
import MediaCarousel from "@/app/_components/media-carousel"
import PageHeader from "@/app/_components/page-header"
import RichText from "@/app/_components/rich-text"
import { getInstagramPosts } from "@/app/_lib/instagram"
import { getMeta } from "@/app/_lib/meta"
import { getSchemaOrgBreadcrumbs } from "@/app/_lib/schema-org"
import style from "./page.module.css"

async function findPost(params) {
  const { slug } = await params
  const posts = await getInstagramPosts()
  const index = posts.findIndex(({ path }) => path === `/darbai/${slug}`)
  if (index < 0) notFound()

  return { post: posts[index], nextPost: posts[(index + 1) % posts.length] }
}

const getImages = ({ media }) =>
  media.filter(({ image }) => image).map(({ image }) => image.files.at(-1).url)

export async function generateStaticParams() {
  return (await getInstagramPosts()).map(({ path }) => ({
    slug: path.split("/").pop(),
  }))
}

export async function generateMetadata({ params }) {
  const { post } = await findPost(params)

  return getMeta({
    title: post.title,
    description: post.description,
    path: post.path,
    image: getImages(post)[0],
  })
}

export default async function PortfolioPostPage({ params }) {
  const { post, nextPost } = await findPost(params)
  const { title, date, description, media } = post

  return (
    <Layout>
      <JsonLd
        data={getSchemaOrgBreadcrumbs([
          { title: "Darbai", path: "/darbai" },
          { title },
        ])}
      />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: title,
          datePublished: date,
          dateModified: date,
          image: getImages(post),
        }}
      />

      <article>
        <PageHeader prefix={<Link href="/darbai">Darbai</Link>}>
          {title}
        </PageHeader>

        <div className={style.carousel}>
          <MediaCarousel
            media={media}
            alt={title}
            last={{ title: "Žiūrėti kitą darbą", path: nextPost.path }}
            isFullscreen={true}
          />
        </div>

        <div className={style.text}>
          <div className={style.main}>
            <RichText html={description || "😊"} />
          </div>

          <aside>
            <p>
              Reikia kažko panašaus?
              <br />
              <Link href="/kontaktai">Susisiekime</Link>
            </p>
          </aside>
        </div>

        <time className={style.date} dateTime={date}>
          {date.slice(0, 10)}
        </time>
      </article>
    </Layout>
  )
}
