import fs from "node:fs/promises"
import path from "node:path"
import matter from "gray-matter"

import { renderMarkdown } from "./markdown.js"

const DIR = path.join(process.cwd(), "content/markdown")

async function readContents(folder) {
  const dir = path.join(DIR, folder)
  const files = (await fs.readdir(dir)).filter((file) => file.endsWith(".md"))

  return Promise.all(
    files.map(async (file) => {
      const { data, content } = matter(
        await fs.readFile(path.join(dir, file), "utf8")
      )

      return {
        slug: file.replace(/\.md$/, ""),
        title: data.title,
        order: data.order,
        primary: Boolean(data.primary),
        tags: data.tags || [],
        html: renderMarkdown(content),
      }
    })
  )
}

export const getContentsPages = () => readContents("")

export async function getContentsServices() {
  const services = await readContents("paslaugos")
  return services.sort((a, b) => a.order - b.order)
}
