import clsx from "clsx"

import Link from "@/app/_components/link"
import style from "./index.module.css"

export default function ServicesList({ title, services, activeSlug }) {
  return (
    <section className={style.container}>
      <div className={style.inner}>
        <header className={style.title}>
          <h2>{title}</h2>
        </header>

        <ul className={style.items}>
          {services.map(({ slug, title }) => (
            <li key={slug}>
              <h3>
                <Link
                  href={`/${slug}`}
                  className={clsx(slug === activeSlug && style.isActive)}
                  aria-current={slug === activeSlug ? "page" : undefined}
                >
                  {title}
                </Link>
              </h3>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
