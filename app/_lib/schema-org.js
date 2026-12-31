import { businessLocation } from "./business-location.js"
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
  name: "UnderPress – šventinė spauda",
  description: "Šventinė spauda",
  telephone: "+37062657445",
  priceRange: "Premium",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Pilies g. 14",
    addressLocality: "Klaipėda",
    addressRegion: "Klaipėdos apskritis",
    postalCode: "91234",
    addressCountry: "LT",
  },
  geo: {
    "@type": "GeoCoordinates",
    longitude: businessLocation.lng,
    latitude: businessLocation.lat,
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
