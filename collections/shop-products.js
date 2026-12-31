import { shopRequiredInfo } from "../app/_lib/shop-required-info.js"
import { accessAdmin } from "./access.js"
import { mainImageCell } from "./main-image-cell.js"
import { revalidateHooks } from "./revalidate.js"
import { slugField } from "./slug-field.js"

// the titles in `shop-required-info.js` are the shop's, in Lithuanian
const REQUIRED_INFO_LABELS = {
  color: "Color",
  colors: "Paper and text colors",
  text: "Text",
  names: "Names",
}

const shopProducts = {
  slug: "shop-products",
  labels: { singular: "Product", plural: "Products" },
  access: accessAdmin,
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "images", "category", "price", "_status"],
    group: "Shop",
  },
  defaultSort: "-createdAt",
  versions: { drafts: true, maxPerDoc: 5 },
  hooks: revalidateHooks("shop"),
  fields: [
    { name: "title", label: "Title", type: "text", required: true },
    slugField("title"),
    {
      name: "category",
      label: "Category",
      type: "relationship",
      relationTo: "shop-categories",
      required: true,
      admin: {
        position: "sidebar",
        description:
          "Choose the most specific one: the product is shown in its parent category automatically.",
      },
    },
    {
      name: "price",
      label: "Unit price, €",
      type: "number",
      required: true,
      min: 0,
      admin: { position: "sidebar", step: 0.01 },
    },
    {
      name: "minQuantity",
      label: "Minimum order quantity",
      type: "number",
      required: true,
      defaultValue: 1,
      min: 1,
      admin: { position: "sidebar", step: 1 },
    },
    {
      name: "images",
      label: "Images",
      type: "upload",
      relationTo: "shop-images",
      hasMany: true,
      required: true,
      admin: {
        description: "The first image is the main one.",
        components: mainImageCell,
      },
    },
    { name: "description", label: "Description", type: "textarea" },
    {
      name: "requiredInfo",
      label: "What the buyer must provide",
      type: "select",
      hasMany: true,
      options: shopRequiredInfo.map(({ slug }) => ({
        value: slug,
        label: REQUIRED_INFO_LABELS[slug],
      })),
    },
    {
      name: "oversized",
      label: "Oversized parcel",
      type: "checkbox",
      defaultValue: false,
      admin: { description: "Sent by bus only, not to a parcel locker." },
    },
  ],
}

export default shopProducts
