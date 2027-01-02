"use client"

import { useState } from "react"
import { usePathname } from "next/navigation"
import clsx from "clsx"

import Link from "@/app/_components/link"
import Social from "@/app/_components/social"
import { configName } from "@/lib/config.mjs"
import DotsSvg from "@/icons/dots.svg"
import LogoSvg from "@/icons/logo.svg"
import TildeSvg from "@/icons/tilde.svg"
import style from "./index.module.css"

const LINKS = [
  { title: "Parduotuvė", href: "/parduotuve", hasTilde: true },
  { title: "Paslaugos", href: "/paslaugos" },
  { title: "Darbai", href: "/darbai" },
  { title: "Kontaktai", href: "/kontaktai" },
]

// `activePath`: the section of a page whose URL isn't under it
export default function Header({ color = "dark", activePath }) {
  const pathname = usePathname()
  const [isMobileActive, setIsMobileActive] = useState(false)

  return (
    <header
      className={clsx(
        style.container,
        color === "light" && style.isColorLight,
        isMobileActive && style.isMobileActive
      )}
      data-scroll-lock={isMobileActive}
    >
      <nav className={style.inner} aria-label="Pagrindinis meniu">
        <div className={style.logo}>
          <Link href="/" title={configName}>
            <LogoSvg aria-hidden="true" />
          </Link>
        </div>

        <button
          type="button"
          className={style.toggle}
          onClick={() => setIsMobileActive((v) => !v)}
          title="Meniu"
          aria-expanded={isMobileActive}
        >
          <DotsSvg aria-hidden="true" />
        </button>

        <div className={style.spacer} />

        {LINKS.map(({ title, href, hasTilde }) => {
          const isActive =
            activePath === href || `${pathname}/`.startsWith(`${href}/`)

          return (
            <Link
              key={href}
              href={href}
              className={clsx(style.link, isActive && style.isActive)}
              aria-current={isActive ? "true" : undefined}
              onClick={() => setIsMobileActive(false)}
            >
              {hasTilde && <TildeSvg aria-hidden="true" />}

              <span>{title}</span>
            </Link>
          )
        })}

        <div className={style.social}>
          <Social />
        </div>
      </nav>
    </header>
  )
}
