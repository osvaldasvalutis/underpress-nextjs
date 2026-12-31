import Document from "@/app/_components/document"
import { META_SITE_NAME } from "@/app/_lib/meta"

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_ORIGIN),
  title: { template: `%s — ${META_SITE_NAME}`, default: META_SITE_NAME },
  icons: { icon: "/images/icon.png", apple: "/images/icon.png" },
}

export const viewport = { themeColor: "#fffd00" }

export default function FrontendLayout({ children }) {
  return <Document>{children}</Document>
}
