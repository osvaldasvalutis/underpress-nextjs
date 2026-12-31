// the site's pages end with a slash (`trailingSlash` in `next.config.mjs`)
export function getUrlPath(path) {
  const [, pathname, rest] = path.match(/^([^?#]*)(.*)$/)
  const isFile = /\.[^/]+$/.test(pathname)

  return isFile || pathname.endsWith("/") ? path : `${pathname}/${rest}`
}

export const getUrl = (path) =>
  process.env.NEXT_PUBLIC_ORIGIN + getUrlPath(path)
