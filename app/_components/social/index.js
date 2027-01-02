import clsx from "clsx"

import Link from "@/app/_components/link"
import { configFacebook, configInstagram } from "@/lib/config.mjs"
import FacebookSvg from "@/icons/facebook.svg"
import InstagramSvg from "@/icons/instagram.svg"
import style from "./index.module.css"

export default function Social({ color }) {
  return (
    <div
      className={clsx(style.container, color === "grey" && style.isColorGrey)}
    >
      <Link href={configInstagram} target="_blank" title="Sekite mus Instagram">
        <InstagramSvg aria-hidden="true" />
      </Link>

      <Link href={configFacebook} target="_blank" title="Sekite mus Facebook">
        <FacebookSvg aria-hidden="true" />
      </Link>
    </div>
  )
}
