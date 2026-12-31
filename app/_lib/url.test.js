import { expect, test, vi } from "vitest"

import { getUrl, getUrlPath } from "@/app/_lib/url"

test.each([
  ["/darbai", "/darbai/"],
  ["/darbai/", "/darbai/"],
  ["/", "/"],
  ["/krepselis/statusas?orderId=1", "/krepselis/statusas/?orderId=1"],
  ["/darbai#a", "/darbai/#a"],
  ["/kaledos.pdf", "/kaledos.pdf"],
])("ends the path %s with a slash", (path, expected) => {
  expect(getUrlPath(path)).toBe(expected)
})

test("makes an absolute URL", () => {
  vi.stubEnv("NEXT_PUBLIC_ORIGIN", "https://www.example.com")
  expect(getUrl("/darbai")).toBe("https://www.example.com/darbai/")
})
