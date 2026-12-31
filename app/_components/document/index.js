import Script from "next/script"

import "@/app/_css/global.css"

const GA_ID = "G-852HY52HNT"

export default function Document({ children }) {
  return (
    <html lang="lt">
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
