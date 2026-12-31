import "server-only"

// https://developers.facebook.com/docs/instagram-platform/instagram-api-with-facebook-login

const ORIGIN = "https://graph.facebook.com"
const FILE_FIELDS = "id,media_type,media_url,thumbnail_url"

async function request(path, params) {
  const token = process.env.INSTAGRAM_ACCESS_TOKEN
  if (!token) throw new Error("INSTAGRAM_ACCESS_TOKEN is missing")

  const response = await fetch(
    `${ORIGIN}/${path}?${new URLSearchParams(params)}`,
    { cache: "no-store", headers: { Authorization: `Bearer ${token}` } }
  )
  const data = await response.json()

  if (!response.ok)
    throw new Error(
      `Instagram API ${path}: ${data?.error?.message || response.status}`
    )

  return data
}

// the token is a system user's, which has the account assigned to it
async function fetchAccountId() {
  const { data } = await request("me/assigned_instagram_accounts", {
    fields: "id",
  })
  if (!data[0]) throw new Error("Instagram API: the token has no account")
  return data[0].id
}

async function fetchAll() {
  const accountId = await fetchAccountId()
  const posts = []
  let after

  do {
    const { data, paging } = await request(`${accountId}/media`, {
      fields: `caption,permalink,timestamp,${FILE_FIELDS},children{${FILE_FIELDS}}`,
      limit: 50,
      ...(after && { after }),
    })
    posts.push(...data)
    after = paging?.next && paging.cursors.after
  } while (after)

  return posts
}

function toLoader(url, mimetype) {
  return (
    url &&
    (async () => {
      const response = await fetch(url, { cache: "no-store" })
      if (!response.ok) throw new Error(`Instagram file: ${response.status}`)
      return { data: Buffer.from(await response.arrayBuffer()), mimetype }
    })
  )
}

const isVideo = (file) => file.media_type === "VIDEO"

// a video has no `media_url` when its music is copyrighted: only the cover
const toMedia = (file) => ({
  image: toLoader(
    isVideo(file) ? file.thumbnail_url : file.media_url,
    "image/jpeg"
  ),
  video: isVideo(file) ? toLoader(file.media_url, "video/mp4") : undefined,
})

// `posts`: the ones that start with an image and have more to show.
// `videos`: each playable video of all the others, reels left out of the
// profile's grid included. Both newest first, their files as functions that
// load them
export async function fetchInstagramApi() {
  const posts = []
  const videos = []

  for (const post of await fetchAll()) {
    const files = post.children?.data || [post]
    // https://www.instagram.com/p/<shortcode>/
    const shortcode = new URL(post.permalink).pathname
      .split("/")
      .filter(Boolean)
      .pop()
    const date = new Date(post.timestamp).toISOString()

    if (files.length > 1 && !isVideo(files[0]))
      posts.push({
        shortcode,
        caption: post.caption,
        date,
        media: files.map(toMedia),
      })
    else
      for (const file of files)
        if (isVideo(file) && file.media_url)
          videos.push({
            instagramId: file.id,
            shortcode,
            date,
            ...toMedia(file),
          })
  }

  return { posts, videos }
}
