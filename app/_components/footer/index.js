import Link from "@/app/_components/link"
import Social from "@/app/_components/social"
import TildeSvg from "@/icons/tilde.svg"
import style from "./index.module.css"

const LINKS = [
  { title: "Apmokėjimas", href: "/apmokejimas" },
  { title: "Pristatymas", href: "/pristatymas" },
  { title: "Grąžinimas", href: "/grazinimas" },
  { title: "Taisyklės", href: "/taisykles" },
  { title: "Privatumas", href: "/privatumas" },
  { title: "Kontaktai", href: "/kontaktai" },
]

export default function Footer() {
  return (
    <footer className={style.container}>
      <TildeSvg className={style.tilde} aria-hidden="true" />

      <ul className={style.links}>
        {LINKS.map(({ title, href }) => (
          <li key={href}>
            <Link href={href}>{title}</Link>
          </li>
        ))}
      </ul>

      <div className={style.social}>
        <Social color="grey" />
      </div>
    </footer>
  )
}
