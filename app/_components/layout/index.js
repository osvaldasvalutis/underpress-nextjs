import ShopCartButton from "@/app/_components/shop-cart-button"
import Footer from "@/app/_components/footer"
import Header from "@/app/_components/header"

export default function Layout({
  headerColor,
  headerActivePath,
  hasFooter = true,
  hasCartButton = true,
  children,
}) {
  return (
    <>
      <Header color={headerColor} activePath={headerActivePath} />

      <main>
        {hasCartButton && <ShopCartButton />}

        {children}
      </main>

      {hasFooter && <Footer />}
    </>
  )
}
