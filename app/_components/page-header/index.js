import TildeSvg from "@/icons/tilde.svg"
import style from "./index.module.css"

export default function PageHeader({ prefix, children }) {
  return (
    <header className={style.container}>
      <div className={style.prefix}>
        {prefix && (
          <>
            <div>{prefix}</div>

            <TildeSvg aria-hidden="true" />
          </>
        )}
      </div>

      <div className={style.main}>
        <h1>{children}</h1>
      </div>
    </header>
  )
}
