const cut = (text) => text.replace(/^[\s\n]+|[\s\n]+$/g, "")

// a caption's first sentence is the post's title, or what's before its first
// hashtag; the rest without the hashtags is its description
export function parseInstagramCaption(caption) {
  const text = (caption || "").normalize("NFC")
  const splitAt = [text.indexOf("."), text.indexOf("#")].find((i) => i >= 0)

  return {
    title: cut(text.slice(0, splitAt)),
    description:
      splitAt === undefined
        ? ""
        : cut(
            text
              .slice(text[splitAt] === "." ? splitAt + 1 : splitAt)
              .replace(/#\w\w+\s?/g, "")
          ),
    tags: (text.match(/#\w\w+/g) || []).map((tag) => tag.slice(1)),
  }
}
