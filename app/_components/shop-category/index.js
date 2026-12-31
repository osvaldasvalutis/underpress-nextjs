import clsx from "clsx"

import ImageHoverer from "@/app/_components/image-hoverer"
import Link from "@/app/_components/link"
import RichText from "@/app/_components/rich-text"
import TildeSvg from "@/icons/tilde.svg"
import style from "./index.module.css"

// `images`: of the category's products
export default function ShopCategory({ category, images, isOdd = false }) {
  const { title, path, image, description, children } = category

  return (
    <article
      className={clsx(style.container, isOdd && style.isOdd)}
      data-image-hoverer="true"
    >
      <figure className={style.image}>
        {image && (
          <Link href={path} tabIndex={-1} aria-hidden="true">
            <ImageHoverer
              image={image}
              images={images}
              sizes="(width <= 640px) 100vw, 640px"
            />
          </Link>
        )}
      </figure>

      <div className={style.text}>
        <h2>
          <Link href={path}>{title}</Link>
        </h2>

        {children.length > 0 && (
          <ul>
            {children.map((child) => (
              <li key={child.id}>
                <Link href={child.path}>{child.title}</Link>
              </li>
            ))}
          </ul>
        )}

        {description && (
          <RichText html={description} className={style.description} />
        )}

        <TildeSvg className={style.tilde} aria-hidden="true" />
      </div>
    </article>
  )
}
