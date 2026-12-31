import ImageHoverer from "@/app/_components/image-hoverer"
import Link from "@/app/_components/link"
import RichText from "@/app/_components/rich-text"
import style from "./index.module.css"

export default function ShopProducts({ products }) {
  if (!products.length)
    return (
      <RichText>
        <p>Prekių šioje kategorijoje kol kas nėra 😊</p>
      </RichText>
    )

  return (
    <div className={style.container}>
      {products.map(({ id, title, path, price, images }) => (
        <article key={id} className={style.product}>
          <figure className={style.image}>
            {images[0] && (
              <Link href={path} tabIndex={-1} aria-hidden="true">
                <ImageHoverer
                  image={images[0]}
                  images={images}
                  sizes="(width <= 480px) 50vw, (width <= 768px) 33vw, 260px"
                />
              </Link>
            )}
          </figure>

          <div className={style.info}>
            <h2>
              <Link href={path}>{title}</Link>
            </h2>

            <p title="Vieneto kaina">
              <strong>Kaina</strong> <b>{price.toFixed(2)}</b>&nbsp;€
            </p>
          </div>
        </article>
      ))}
    </div>
  )
}
