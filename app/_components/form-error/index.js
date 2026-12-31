import style from "./index.module.css"

export default function FormError({ id, children }) {
  if (!children) return null

  return (
    <div id={id} className={style.container} role="alert">
      <div>{children}</div>
    </div>
  )
}
