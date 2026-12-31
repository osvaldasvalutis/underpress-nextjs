"use client"

import { useRef, useState } from "react"
import clsx from "clsx"

import style from "./index.module.css"

// two players in turns: while one plays, the other loads what comes next
export default function HomeVideos({ videos }) {
  const [indexes, setIndexes] = useState([0, null])
  const [activePlayer, setActivePlayer] = useState(0)
  const firstRef = useRef(null)
  const secondRef = useRef(null)

  const loadSecond = () =>
    setIndexes(([first, second]) => [first, second ?? 1 % videos.length])

  const playNext = () => {
    const nextPlayer = activePlayer ? 0 : 1
    const next = nextPlayer ? secondRef.current : firstRef.current

    next.play().catch(() => {})
    setActivePlayer(nextPlayer)
    setIndexes((current) =>
      current.map((index, player) =>
        player === activePlayer
          ? (current[nextPlayer] + 1) % videos.length
          : index
      )
    )
  }

  const [first, second] = indexes

  return (
    <>
      <video
        ref={firstRef}
        src={videos[first]}
        className={clsx(style.video, activePlayer === 0 && style.isActive)}
        autoPlay={true}
        preload="auto"
        muted={true}
        playsInline={true}
        onCanPlayThrough={loadSecond}
        onEnded={activePlayer === 0 ? playNext : undefined}
      />

      <video
        ref={secondRef}
        src={second === null ? undefined : videos[second]}
        className={clsx(style.video, activePlayer === 1 && style.isActive)}
        preload="auto"
        muted={true}
        playsInline={true}
        onEnded={activePlayer === 1 ? playNext : undefined}
      />
    </>
  )
}
