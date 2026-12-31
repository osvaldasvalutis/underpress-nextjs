"use client"

import { useEffect, useRef, useState } from "react"
import clsx from "clsx"

import Image from "@/app/_components/image"
import style from "./index.module.css"

const INTERVAL = 500

function listen(element, { onEnter, onMove, onLeave }) {
  let movedAt = 0

  const handleMove = () => {
    if (Date.now() - movedAt < INTERVAL) return
    movedAt = Date.now()
    onMove()
  }

  element.addEventListener("mouseenter", onEnter)
  element.addEventListener("mousemove", handleMove)
  element.addEventListener("mouseleave", onLeave)

  return () => {
    element.removeEventListener("mouseenter", onEnter)
    element.removeEventListener("mousemove", handleMove)
    element.removeEventListener("mouseleave", onLeave)
  }
}

// flips through `images` while the mouse moves over it, or over the closest
// parent with `data-image-hoverer`
export default function ImageHoverer({ image, images, sizes }) {
  const ref = useRef(null)
  const [isInited, setIsInited] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)

  const others = images.filter(({ id }) => id !== image.id)
  const count = others.length

  useEffect(() => {
    const element =
      ref.current.closest('[data-image-hoverer="true"]') || ref.current

    return listen(element, {
      onEnter: () => setIsInited(true),
      // past the last one is the main image again
      onMove: () => setActiveIndex((v) => (v >= count ? 0 : v + 1)),
      onLeave: () => setActiveIndex(-1),
    })
  }, [count])

  return (
    <div ref={ref} className={style.container}>
      <Image image={image} alt="" sizes={sizes} />

      {isInited &&
        others.map((other, i) => (
          <Image
            key={other.id}
            image={other}
            alt=""
            sizes={sizes}
            loading="eager"
            className={clsx(style.other, activeIndex === i && style.isActive)}
          />
        ))}
    </div>
  )
}
