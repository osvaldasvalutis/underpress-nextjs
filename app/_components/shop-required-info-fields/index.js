import { shopRequiredInfo } from "@/app/_lib/shop-required-info"
import Colors from "./colors"
import Text from "./text"
import style from "./index.module.css"

// `slugs`: the product's, `values`: by slug. `onSave(slug, value)` has no
// value when what was given isn't valid any more
export default function ShopRequiredInfoFields({
  slugs,
  values,
  onSave,
  isInCart = false,
}) {
  return (
    <ul className={style.container}>
      {shopRequiredInfo
        .filter(({ slug }) => slugs.includes(slug))
        .map(({ slug, title, description }) => {
          const Field = slug === "colors" ? Colors : Text

          return (
            <li key={slug}>
              <Field
                title={title}
                description={description}
                value={values[slug]}
                onSave={(value) => onSave(slug, value)}
                isInCart={isInCart}
              />
            </li>
          )
        })}
    </ul>
  )
}
