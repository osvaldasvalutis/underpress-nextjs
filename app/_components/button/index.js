import clsx from "clsx"

import Link from "@/app/_components/link"
import style from "./index.module.css"

export default function Button({
  href,
  size,
  isBlock = false,
  children,
  ...rest
}) {
  const Component = href ? Link : "button"

  return (
    <Component
      type={href ? undefined : "button"}
      href={href}
      className={clsx(
        style.button,
        size === "large" && style.isSizeLarge,
        size === "small" && style.isSizeSmall,
        isBlock && style.isBlock
      )}
      {...rest}
    >
      {children}
    </Component>
  )
}
