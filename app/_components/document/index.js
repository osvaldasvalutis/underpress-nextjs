import { Figtree } from "next/font/google"
import Script from "next/script"

import "@/app/_css/global.css"

const GA_ID = "G-852HY52HNT"

const figtree = Figtree({
  variable: "--font-figtree",
  weight: ["300", "500", "700"],
  // the Lithuanian letters are in `latin-ext`
  subsets: ["latin", "latin-ext"],
  display: "swap",
})

export default function Document({ children }) {
  return (
    <html lang="lt" className={figtree.variable}>
      <body>
        {children}

        {process.env.NODE_ENV === "production" && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
            />

            <Script id="gtag">
              {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag("js", new Date());
gtag("config", "${GA_ID}");`}
            </Script>
          </>
        )}
      </body>
    </html>
  )
}
