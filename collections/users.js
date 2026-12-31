import { accessAdmin } from "./access.js"

const users = {
  slug: "users",
  labels: { singular: "User", plural: "Users" },
  auth: true,
  access: accessAdmin,
  admin: { useAsTitle: "email", group: "System" },
  fields: [],
}

export default users
