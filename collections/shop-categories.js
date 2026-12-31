import { accessAdmin } from "./access.js"
import { revalidateHooks } from "./revalidate.js"
import { slugField } from "./slug-field.js"

// a slug is a part of the parent's URL, so it's unique among the same parent's
// categories only: there are „Forminės“ of two kinds. The index below doesn't
// see the top ones as having the same parent, hence the check
async function validateSlug(value, { data, id, req }) {
  if (!value) return "Enter a slug"

  const parent = data?.parent?.id ?? data?.parent
  const { totalDocs } = await req.payload.count({
    collection: "shop-categories",
    where: {
      slug: { equals: value },
      parent: parent ? { equals: parent } : { exists: false },
      ...(id && { id: { not_equals: id } }),
    },
    overrideAccess: true,
    req,
  })

  return totalDocs ? "This slug is already used in this category" : true
}

const shopCategories = {
  slug: "shop-categories",
  labels: { singular: "Category", plural: "Categories" },
  access: accessAdmin,
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "parent", "slug"],
    group: "Shop",
  },
  defaultSort: "title",
  hooks: revalidateHooks("shop"),
  indexes: [{ fields: ["parent", "slug"], unique: true }],
  fields: [
    { name: "title", label: "Title", type: "text", required: true },
    slugField("title", { unique: false, validate: validateSlug }),
    {
      name: "parent",
      label: "Parent category",
      type: "relationship",
      relationTo: "shop-categories",
      // two levels, as the menu shows them
      filterOptions: ({ id }) => ({
        parent: { exists: false },
        ...(id && { id: { not_equals: id } }),
      }),
      admin: { position: "sidebar" },
    },
    {
      name: "image",
      label: "Image",
      type: "upload",
      relationTo: "shop-images",
    },
    { name: "description", label: "Description", type: "textarea" },
    {
      name: "disclaimer",
      label: "Product note",
      type: "textarea",
      admin: {
        description:
          "Shown below the description of every product in this category.",
      },
    },
  ],
}

export default shopCategories
