// the pages read through the Local API with `overrideAccess: true`, so
// Payload's own REST API is for the signed-in admin only
export const accessAdmin = {
  create: ({ req }) => Boolean(req.user),
  read: ({ req }) => Boolean(req.user),
  update: ({ req }) => Boolean(req.user),
  delete: ({ req }) => Boolean(req.user),
}
