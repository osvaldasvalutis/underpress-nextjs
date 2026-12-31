import { marked } from "marked"

export const renderMarkdown = (text) =>
  text ? marked.parse(text, { breaks: true }) : ""
