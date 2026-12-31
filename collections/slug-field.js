import slugify from "slugify"

export function slugField(source, overrides) {
  return {
    name: "slug",
    label: "Slug (URL)",
    type: "text",
    required: true,
    unique: true,
    index: true,
    admin: {
      position: "sidebar",
      description:
        "Leave empty to create it from the title. Changing it changes the page’s address.",
    },
    hooks: {
      beforeValidate: [
        ({ value, data }) =>
          // some of the first addresses have an underscore, which `slugify`
          // would take out
          /^[a-z0-9_-]+$/.test(value || "")
            ? value
            : slugify(value || data?.[source] || "", {
                lower: true,
                strict: true,
              }),
      ],
    },
    ...overrides,
  }
}
