"use client"

import dynamic from "next/dynamic"

// it needs the browser, and most visitors don't come for the map
const ContactMap = dynamic(() => import("./map"), { ssr: false })

export default ContactMap
