import Document from "@/app/_components/document"
import NotFoundContent from "@/app/_components/not-found-content"
import { configName } from "@/lib/config.mjs"

// for the URLs no route matches: rendered without a layout
export const metadata = {
  title: `Tokio puslapio nėra — ${configName}`,
  icons: { icon: "/images/icon.png" },
}

export default function GlobalNotFound() {
  return (
    <Document>
      <NotFoundContent />
    </Document>
  )
}
