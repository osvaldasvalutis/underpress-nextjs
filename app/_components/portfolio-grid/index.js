import Image from "@/app/_components/image"
import Link from "@/app/_components/link"
import style from "./index.module.css"

export default function PortfolioGrid({ posts }) {
  return (
    <div className={style.container}>
      {posts.map(({ id, title, path, media }, i) => (
        <div key={id}>
          <article className={style.card}>
            <Link href={path}>
              <h2>
                <span>{title}</span>
              </h2>

              {media[0].image && (
                <Image
                  image={media[0].image}
                  alt=""
                  sizes="(width <= 640px) 80vw, 33vw"
                  loading={i <= 1 ? "eager" : "lazy"}
                />
              )}
            </Link>
          </article>
        </div>
      ))}
    </div>
  )
}
