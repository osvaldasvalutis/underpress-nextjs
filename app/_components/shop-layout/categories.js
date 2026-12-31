"use client"

import { useState } from "react"
import clsx from "clsx"

import Link from "@/app/_components/link"
import DeleteSvg from "@/icons/delete.svg"
import MenuSvg from "@/icons/menu.svg"
import style from "./categories.module.css"

export default function Categories({ menu, activeId, isSticky }) {
  const [isMobileActive, setIsMobileActive] = useState(false)

  const renderLink = ({ id, title, path }) => (
    <Link
      href={path}
      className={clsx(activeId === id && style.isActive)}
      aria-current={activeId === id ? "true" : undefined}
      onClick={() => setIsMobileActive(false)}
    >
      {title}
    </Link>
  )

  return (
    <div>
      <nav
        className={clsx(
          style.container,
          isSticky && style.isSticky,
          isMobileActive && style.isMobileActive
        )}
        aria-label="Prekių kategorijos"
        data-scroll-lock={isMobileActive}
      >
        <button
          type="button"
          className={style.toggle}
          onClick={() => setIsMobileActive((v) => !v)}
          title={isMobileActive ? "Neberodyti" : "Prekių kategorijos"}
          aria-expanded={isMobileActive}
        >
          {isMobileActive ? (
            <DeleteSvg aria-hidden="true" />
          ) : (
            <MenuSvg aria-hidden="true" />
          )}
        </button>

        <ul>
          {menu.map((category) => (
            <li key={category.id}>
              {renderLink(category)}

              {category.children.length > 0 && (
                <ul>
                  {category.children.map((child) => (
                    <li key={child.id}>{renderLink(child)}</li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
