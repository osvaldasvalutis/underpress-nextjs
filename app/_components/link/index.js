import NextLink from "next/link"

import { getUrlPath } from "@/app/_lib/url"

export default function Link({ href, children, ...rest }) {
  if (/^\/(?!\/)/.test(href))
    return (
      <NextLink href={getUrlPath(href)} {...rest}>
        {children}
      </NextLink>
    )

  return (
    <a
      href={href}
      rel={
        rest.target
          ? "noopener"
          : href.startsWith("tel:")
            ? "nofollow"
            : undefined
      }
      {...rest}
    >
      {children}
    </a>
  )
}
