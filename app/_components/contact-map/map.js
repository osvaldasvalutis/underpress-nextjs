"use client"

import { setWorkerUrl } from "maplibre-gl"
import MapLibre, { Marker, NavigationControl } from "react-map-gl/maplibre"
import "maplibre-gl/dist/maplibre-gl.css"

import { businessLocation } from "@/app/_lib/business-location"
import TildeSvg from "@/icons/tilde.svg"
import customMedia from "@/postcss/css.custom-media"
import style from "./map.module.css"

// `scripts/sync-maplibre-worker.mjs` puts it there
setWorkerUrl("/maplibre/maplibre-gl-worker.mjs")

const { lng, lat } = businessLocation

// from under the box with the contacts
function moveAside({ target: map }) {
  if (!window.matchMedia(customMedia.smallUp).matches) return

  map.flyTo({
    center: [lng, lat],
    offset: [window.innerWidth * 0.15, window.innerWidth * -0.05],
    speed: 0.1,
  })
}

export default function Map() {
  return (
    <div className={style.container}>
      <MapLibre
        initialViewState={{ longitude: lng, latitude: lat, zoom: 16 }}
        style={{ width: "100%", height: "100%" }}
        mapStyle="https://tiles.openfreemap.org/styles/positron"
        scrollZoom={false}
        dragRotate={false}
        touchPitch={false}
        // one finger scrolls the page, two move the map
        cooperativeGestures={true}
        locale={{
          "CooperativeGesturesHandler.MobileHelpText":
            "Žemėlapį judinkite dviem pirštais",
          "NavigationControl.ZoomIn": "Priartinti",
          "NavigationControl.ZoomOut": "Nutolinti",
        }}
        onLoad={moveAside}
      >
        <Marker longitude={lng} latitude={lat} anchor="center">
          <div className={style.marker}>
            <TildeSvg aria-hidden="true" />
          </div>
        </Marker>

        <NavigationControl showCompass={false} />
      </MapLibre>
    </div>
  )
}
