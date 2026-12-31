"use client"

import { useState } from "react"
import { Keyboard } from "swiper/modules"
import { Swiper, SwiperSlide } from "swiper/react"
import clsx from "clsx"
import "swiper/css"

import Image from "@/app/_components/image"
import Link from "@/app/_components/link"
import ChevronRightSvg from "@/icons/chevron-right.svg"
import style from "./index.module.css"

// `media`: `[{ image, video }]`, `last`: `{ title, path }` of a link in the
// place of a slide after them
export default function MediaCarousel({
  media,
  alt,
  last,
  isFullscreen = false,
}) {
  const [swiper, setSwiper] = useState(null)
  const [activeIndex, setActiveIndex] = useState(0)

  const count = media.length + (last ? 1 : 0)

  return (
    <div
      className={clsx(style.container, isFullscreen && style.isFullscreen)}
      role="group"
      aria-label="Nuotraukos"
    >
      <Swiper
        modules={[Keyboard]}
        spaceBetween={20}
        slidesPerView={isFullscreen ? "auto" : 1}
        centeredSlides={true}
        keyboard={true}
        onSwiper={setSwiper}
        onSlideChange={({ activeIndex }) => setActiveIndex(activeIndex)}
      >
        {media.map(({ image, video }, i) => (
          <SwiperSlide key={i}>
            <div className={style.slide}>
              {image && (
                <Image
                  image={image}
                  alt={`${alt}, ${i + 1} nuotrauka`}
                  sizes={
                    isFullscreen
                      ? "(width <= 640px) 80vw, 50vw"
                      : "(width <= 1024px) 100vw, 40vw"
                  }
                  loading={i <= 1 ? "eager" : "lazy"}
                />
              )}

              {/* only the ones in sight: they're a few MB each */}
              {video && Math.abs(i - activeIndex) <= 1 && (
                <video
                  src={video}
                  preload="auto"
                  loop={true}
                  autoPlay={true}
                  muted={true}
                  playsInline={true}
                />
              )}
            </div>
          </SwiperSlide>
        ))}

        {last && (
          <SwiperSlide>
            <Link href={last.path} className={style.last}>
              {last.title}
            </Link>
          </SwiperSlide>
        )}
      </Swiper>

      {activeIndex > 0 && (
        <button
          type="button"
          className={clsx(style.nav, style.isPrev)}
          title="Ankstesnė skaidrė"
          onClick={() => swiper.slidePrev()}
        >
          <ChevronRightSvg aria-hidden="true" />
        </button>
      )}

      {activeIndex < count - 1 && (
        <button
          type="button"
          className={clsx(style.nav, style.isNext)}
          title="Kita skaidrė"
          onClick={() => swiper.slideNext()}
        >
          <ChevronRightSvg aria-hidden="true" />
        </button>
      )}
    </div>
  )
}
