import HomeVideos from "@/app/_components/home-videos"
import Image from "@/app/_components/image"
import JsonLd from "@/app/_components/json-ld"
import Layout from "@/app/_components/layout"
import Link from "@/app/_components/link"
import Social from "@/app/_components/social"
import { getContentsServices } from "@/app/_lib/contents"
import { getInstagramVideos } from "@/app/_lib/instagram"
import { getMeta } from "@/app/_lib/meta"
import { getSchemaOrgBusiness } from "@/app/_lib/schema-org"
import { configName } from "@/lib/config.mjs"
import style from "./page.module.css"

export const metadata = {
  ...getMeta({
    title: `${configName} – šventinė spauda`,
    description: "Šventinė spauda, grafinis dizainas, spaustuvė Klaipėdoje.",
    path: "/",
  }),
  title: { absolute: `${configName} – šventinė spauda` },
}

export default async function HomePage() {
  const [media, services] = await Promise.all([
    getInstagramVideos(),
    getContentsServices(),
  ])
  const poster = media[0]?.image

  return (
    <Layout headerColor="light" hasFooter={false}>
      <JsonLd data={getSchemaOrgBusiness("/")} />

      <figure className={style.media}>
        {poster && (
          <Image
            image={poster}
            alt=""
            loading="eager"
            className={style.poster}
          />
        )}

        {media.length > 0 && (
          <HomeVideos videos={media.map(({ video }) => video)} />
        )}
      </figure>

      <section className={style.content}>
        <h1>Šventinė spauda</h1>

        <div className={style.services}>
          <h2>Spaustuvė Klaipėdoje:</h2>

          <ul>
            {services.map(({ slug, title }) => (
              <li key={slug}>
                <Link href={`/${slug}`}>{title}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div className={style.social}>
          <Social />
        </div>
      </section>
    </Layout>
  )
}
