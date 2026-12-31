import { getShopMenu } from "@/app/_lib/shop"
import Categories from "./categories"
import style from "./index.module.css"

export default async function ShopLayout({
  activeCategoryId,
  hasStickyCategories = false,
  children,
}) {
  const menu = (await getShopMenu()).map(({ id, title, path, children }) => ({
    id,
    title,
    path,
    children: children.map(({ id, title, path }) => ({ id, title, path })),
  }))

  return (
    <div className={style.container}>
      <Categories
        menu={menu}
        activeId={activeCategoryId}
        isSticky={hasStickyCategories}
      />

      <div>{children}</div>
    </div>
  )
}
