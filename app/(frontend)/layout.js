import Document from "@/app/_components/document"
import { configName } from "@/lib/config.mjs"

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_ORIGIN),
  title: { template: `%s — ${configName}`, default: configName },
  icons: { icon: "/images/icon.png", apple: "/images/icon.png" },
}

export const viewport = { themeColor: "#fffd00" }

export default function FrontendLayout({ children }) {
  return <Document>{children}</Document>
}
