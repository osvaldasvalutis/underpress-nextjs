import clsx from "clsx"

import style from "./index.module.css"

// `html`: only what `renderMarkdown` gave
export default function RichText({ html, className, children }) {
  const classNames = clsx(style.container, className)

  if (html)
    return (
      <div className={classNames} dangerouslySetInnerHTML={{ __html: html }} />
    )

  return <div className={classNames}>{children}</div>
}
