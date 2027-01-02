import {
  configAddressCity,
  configAddressCountryCode,
  configAddressPostal,
  configAddressRegion,
  configAddressStreet,
  configLocation,
  configName,
} from "@/lib/config.mjs"
import { getUrl } from "./url.js"

// `items`: `[{ title, path }]`, the last one is the page itself
export const getSchemaOrgBreadcrumbs = (items) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map(({ title, path }, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: title,
    item: path && getUrl(path),
  })),
})

export const getSchemaOrgBusiness = (path) => ({
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "@id": getUrl(path),
  url: getUrl("/"),
  name: `${configName} – šventinė spauda`,
  description: "Šventinė spauda",
  priceRange: "Premium",
  address: {
    "@type": "PostalAddress",
    streetAddress: configAddressStreet,
    addressLocality: configAddressCity,
    addressRegion: configAddressRegion,
    postalCode: configAddressPostal,
    addressCountry: configAddressCountryCode,
  },
  geo: {
    "@type": "GeoCoordinates",
    longitude: configLocation.lng,
    latitude: configLocation.lat,
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "09:00",
      closes: "18:00",
    },
  ],
  logo: getUrl("/images/logo.png"),
  image: [getUrl("/images/logo.png")],
})
