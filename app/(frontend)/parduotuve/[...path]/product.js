import Image from "@/app/_components/image"
import JsonLd from "@/app/_components/json-ld"
import Layout from "@/app/_components/layout"
import Link from "@/app/_components/link"
import MediaCarousel from "@/app/_components/media-carousel"
import PageHeader from "@/app/_components/page-header"
import ShopProductForm from "@/app/_components/shop-product-form"
import RichText from "@/app/_components/rich-text"
import ShopLayout from "@/app/_components/shop-layout"
import { META_SITE_NAME } from "@/app/_lib/meta"
import { SHOP_PATH } from "@/app/_lib/shop"
import { getSchemaOrgBreadcrumbs } from "@/app/_lib/schema-org"
import { shopShippingOversizedNote } from "@/app/_lib/shop-shipping"
import style from "./product.module.css"

export default function Product({ product, categories }) {
  const { id, title, path, price, minQuantity, images, oversized } = product

  // from the top one down
  const productCategories = product.categoryIds.map((categoryId) =>
    categories.find((category) => category.id === categoryId)
  )
  const category = productCategories.at(-1)

  return (
    <Layout>
      <JsonLd
        data={getSchemaOrgBreadcrumbs([
          { title: "Parduotuvė", path: SHOP_PATH },
          ...productCategories,
          { title },
        ])}
      />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: title,
          description: product.description.replace(/<[^>]+>/g, "").trim(),
          mpn: id,
          image: images.map(({ files }) => files.at(-1).url),
          brand: { "@type": "Brand", name: META_SITE_NAME },
          offers: {
            "@type": "Offer",
            availability: "https://schema.org/InStock",
            price: price.toFixed(2),
            priceCurrency: "EUR",
          },
        }}
      />

      <article>
        <PageHeader
          prefix={<Link href={category?.path || SHOP_PATH}>atgal</Link>}
        >
          {title}
        </PageHeader>

        <ShopLayout activeCategoryId={category?.id}>
          <div className={style.container}>
            <div className={style.gallery}>
              {images.length > 0 && (
                <MediaCarousel
                  media={images.map((image) => ({ image }))}
                  alt={title}
                />
              )}
            </div>

            <div className={style.description}>
              <div>
                {product.description && <RichText html={product.description} />}

                <div className={style.footnotes}>
                  {productCategories
                    .toReversed()
                    .filter(({ disclaimer }) => disclaimer)
                    .map(({ id, disclaimer }) => (
                      <RichText key={id} html={disclaimer} />
                    ))}

                  <RichText>
                    <p>
                      Gaminio spalvos realybėje ir kompiuterio ar telefono
                      ekrane gali nežymiai skirtis.
                    </p>
                  </RichText>
                </div>
              </div>
            </div>

            <div className={style.details}>
              <div>
                <div className={style.price}>
                  <h2>Kaina</h2>{" "}
                  <strong>
                    <b>{price.toFixed(2)}</b>&nbsp;€/vnt
                  </strong>
                </div>

                <ShopProductForm
                  product={{
                    id,
                    title,
                    path,
                    price,
                    minQuantity,
                    image: images[0] || null,
                    requiredInfo: product.requiredInfo,
                    oversized,
                  }}
                />

                <div className={style.notes}>
                  {minQuantity > 1 && (
                    <p>Minimalus užsakymo kiekis: {minQuantity} vnt.</p>
                  )}

                  <p>Spaudą paruošime per 15 d.d.</p>

                  {oversized && <p>{shopShippingOversizedNote}</p>}
                </div>
              </div>
            </div>
          </div>

          <ul className={style.images}>
            {images.map((image, i) => (
              <li key={image.id}>
                <Image
                  image={image}
                  alt={`${title}, ${i + 1} nuotrauka`}
                  sizes="(width <= 768px) 100vw, 75vw"
                />
              </li>
            ))}
          </ul>
        </ShopLayout>
      </article>
    </Layout>
  )
}
