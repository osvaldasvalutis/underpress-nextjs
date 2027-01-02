# Agent guidelines

UnderPress: a Next.js (App Router) site and shop in one language, Lithuanian (no `next-intl`: copy is written straight into the components). Only the CMS (`/admin`: labels, descriptions, validation messages) is in English.

- **Payload** is the CMS, inside this app (`payload.config.js`, `collections/`, admin at `/admin`). Products, categories, orders, images and Instagram posts live in **Neon** Postgres. Uploaded files go to an S3-compatible bucket (`S3_*` env vars), and are served from `NEXT_PUBLIC_MEDIA_ORIGIN`.
- Pages read the database only, never Instagram: `app/api/instagram-sync` copies the posts and their media on a schedule. `README.md` describes what it fetches and where it is shown: update that section in the same change whenever anything about Instagram changes (the sync, its rules or schedule, the collections, what the pages show).
- The Local API respects access control unless `overrideAccess: true` is given. Give it only in trusted server code (the pages' data, order creation, the Instagram sync), and never with data that came from the browser unchecked. Prices always come from the database.
- A file that reads a secret (an env var without `NEXT_PUBLIC_`), works with a token or queries the database starts with `import "server-only"`, which fails the build when a client component imports it, even through other files. It isn't needed where an imported file already has it (`shop-orders.js` through `payload.js`), and can't be in what the Payload CLI loads (`payload.config.js`, `collections/`, `scripts/` and the libs they import, such as `create-instagram-post.js`): it throws outside Next.js. Don't use `"use server"` for this: it makes the functions callable from the browser.
- Orders contain customers' personal data: never log it, print it, commit it, or put it in a URL.
- A change to a collection's fields needs a migration (`yarn migrate:create`, then commit `migrations/`).
- **Left before the launch.** Remind the user about these, dropping each once it's done:
  1. Emails: the buyer gets one (`app/_lib/shop-order-email.js`, its text is template 1 in Brevo), but the owner isn't told about a new order yet.
  2. Site address: change `NEXT_PUBLIC_ORIGIN` in Vercel to `https://www.underpress.lt`, connect the domain and redeploy.
  3. Search engines: remove the block, as described in the TODO of `README.md`.
  4. Cloudflare R2: uploaded files are still in Neon's storage. Create the bucket and its public address, copy the files over, then change `S3_*` and `NEXT_PUBLIC_MEDIA_ORIGIN` in Vercel and `.env.local`, and redeploy.

## JavaScript guidelines

- Always use double quotes for string literals, backticks only for interpolation and multi-line strings (the `quotes` ESLint rule). A string that contains a double quote is single-quoted instead (`avoidEscape`, Prettier picks it).
- **Always** use typographic symbols in user-facing copy (JSX text, attribute values that are copy, error messages, the CMS labels, …), with Lithuanian quotation marks `„…“` instead of `"…"` (`“…”` in the CMS, which is in English), apostrophe `’` instead of `'`, ellipsis `…` instead of `...`, bullet `•` instead of middle dot `·` for separators, a spaced en dash `–` for breaks and an unspaced one for ranges (`5–15 dienų`). The page title suffix keeps its em dash (`Kontaktai — UnderPress`). This applies to the copy itself only, never to code syntax (string delimiters, JSX/HTML attribute quotes, spread `...`, etc.).
  - In copy containing HTML, convert only the text: never touch tag or attribute syntax (`href="…"`), but convert attribute values that are copy (`placeholder`, `title`, `aria-label`, `alt`). Quotes may wrap a tag: `„<a …>Skaityti</a>“`.
  - Single quotes used as quotation marks (`'Bandyti'`) become `„…“`.
  - Untranslated user-facing strings (error messages, truncation suffixes) follow the same rules; adjust length math when replacing `...` with `…`.
  - En dash only between ranges (`5–15 km`), never in compounds (`1-meter`); use `—` as the placeholder for empty values.
  - Tests assert the typographic text, not straight variants.
- **Always** write these symbols as the actual characters (`•`, `—`, `…`, `’`, `©`), **never** as HTML entities, numeric references or escapes (`&bull;`, `&mdash;`, `&#8230;`, `\u2019`): entities show up literally in JS strings and translations. The only exceptions are invisible/whitespace characters, which stay as entities or escapes so they remain visible in the source (`&nbsp;`, `\u00a0`, `&shy;`, etc.), and HTML syntax characters where escaping is required (`&amp;`, `&lt;`, `&gt;`, `&quot;`).
- Always use camel case for imported CSS modules, e.g. `className={style.someClass}`, never `className={style.some_class}` or `className={style['some-class']}`, but then in CSS files always use hypen-separatation, e.g. `.some-class { ... }`, never `.someClass { ... }` or `.some_class { ... }`.
- Always use `clsx` for conditional class names, e.g. `className={clsx(style.someClass, condition && style.someOtherClass)}`.
- Imports come in two groups: everything from a package first (`react`, `next/*`, `payload`, `swiper`, `clsx`), then a blank line, then the project's own, `@/…` and relative paths alike, with the CSS module last. Nothing from a package belongs below that blank line. Keep each group in the order it already has, and leave no blank line inside a group. The `import-x/order` rule (eslint-plugin-import-x) enforces all of this except the order within a group, and `eslint --fix` corrects it, but check that the fix kept the order within each group: moving imports between groups can swap their neighbours.
- Code lives as close as possible to what uses it. A function only one component or page uses is a module-level function in its file, or a file of its folder when its parts share it or it would crowd it; `app/_lib` is for code several of them use. Don't create a lib file, nor export a function, for its own unit tests: test it through what uses it, by what it shows and does for each case. Move it to `app/_lib` once a second user needs it.
- **Always** name what a JavaScript file exports after the file: each named export contains the file name or its singular, ignoring case, the extension, dashes, underscores and dots, and an `index.js` is named after its folder (`app/_lib/shop.js` → `getShopProducts`, `app/_lib/format-price.js` → `formatPrice`). Default exports (the components) have no name of their own, and the names Next.js reads (`metadata`, `generateMetadata`, `generateStaticParams`, `GET`, …) are exempt, as are the files Next.js loads itself (`page.js`, `layout.js`, `route.js`, `sitemap.js`, `proxy.js`, …). When a helper's name doesn't fit the file it's in, move it to a file it fits (a new one if needed) rather than naming it after a file it doesn't belong to.
- What belongs to the shop or to Instagram says so in its name: files, collections, components and exports start with `shop-`/`Shop`/`shop` or `instagram-`/`Instagram`/`instagram`, after the verb if there is one (`shop-orders`, `getShopProducts`, `ShopCart`). Generic code (`format-price.js`, `quantity-adjuster`) and what is named after a service (`everypay.js`, `post-lt.js`) don't.
- **Only** export what's imported somewhere else. Helpers used only inside their own file stay unexported; remove the `export` (or the code, if nothing uses it) once the last import is gone. Files whose name starts with `_` are parked code, exempt while nothing imports them.
- The site's name, address, email addresses and social links come from `lib/config.mjs`, never written again in the code (the texts in `content/` are an exception, being plain Markdown).
- Both are enforced by the `underpress/export-name` and `underpress/no-unused-export` ESLint rules (`scripts/eslint-exports.mjs`), set up in `eslint.config.mjs` with `next: true` and the `@/` alias.
- Comments (JS and CSS) say only what the code can't: why it's done this way, a constraint or a gotcha, what a non-obvious value means. Don't add comments that restate the code, say where something was copied from or what it's styled like (`/* as the site's title */`, `// as the map editor's`), or label parts that need no explaining.

## React guidelines

- Make React related decisions based on the fact that the project uses React Compiler.
- A function React Compiler can't compile gets no memoization at all: `yarn compiler-check` lists them (`scripts/check-react-compiler.mjs`, run over `app` (`compilerCheck` in `package.json`)) and fails on any. It bails out on template literals in `switch` case tests and in default parameter values (plain strings there, as the `quotes` rule has them), on `try`/`finally`, on a `throw` or a conditional/optional chaining inside a `try`, on logical assignments (`ref ||= newRef`: derive a new `const` instead), on updating a variable captured by a function (`i++`), on reassigning a variable that a nested function reads, on reading a ref during render, on a `useMemo`/`useCallback` whose dependencies leave out what it reads, on a disabled `react-hooks` ESLint rule (an effect reads what it shouldn't re-run on through `useEffectEvent` instead), and on tagged templates with interpolations. Code that needs any of those belongs in a module-level function, which isn't compiled.
- A component's folder belongs to that component: by default its files other than `index.js` (its parts such as `header.js` or `images.js`, its helpers, their CSS modules) are imported only by the files in the same folder, not by another component as `../<component>/<file>`. When another component needs one of them, it either gets its own copy in its own folder, trimmed to what it shows there (`product-card/image.js` next to `product/image.js`), or the part is moved out into a component folder of its own and generalized, taking as props what it used to read from its former parent (an `onClose` instead of closing the site itself). Which of the two is decided case by case: ask when it isn't clear. This is a guideline, not a strict rule: importing another component's part directly is fine when copying or splitting it out would cost more than it gives (a part that leans on its folder's other parts and styles, such as a slideshow's modal), but ask for confirmation before adding such an import, and leave the ones that already exist alone.
- **Always** take accessibility into account when writing markup, starting from the semantic element and adding ARIA only where HTML has nothing for it: `button type="button"` for actions and `a href` for navigation (never a clickable `div`/`span`), headings in order, lists as `ul`/`li`, related inputs in a `fieldset` with a `legend`. Every control and link has an accessible name: an icon-only button gets one through `title`/`aria-label`, an image link through its `alt`, which falls back to something meaningful (`2 nuotrauka`) rather than being empty; decorative icons and duplicated text get `aria-hidden="true"`. Controls that repeat the same name (each cart item’s „Pašalinti“) say what they act on, e.g. with `aria-describedby` pointing to their item. A panel or section that stands on its own is named by its heading (`aria-labelledby`); toggles carry `aria-pressed`, expandable ones `aria-expanded`, errors `role="alert"` and inputs `aria-invalid`/`aria-describedby`. A panel that opens over what was clicked takes the focus (`tabIndex={-1}`, focused with `preventScroll`), closes on Escape and gives the focus back to what opened it. Use roles for what they mean (no `role="dialog"` on something that isn't one), and test with Testing Library's accessible queries (`getByRole(…, { name })`), which fail when the name or role is missing.
- Always give a boolean prop its value, `<Tabs sticky={true}>`, never the bare `<Tabs sticky>` (the `react/jsx-boolean-value` ESLint rule, which `eslint --fix` corrects).

## CSS guidelines

- CSS Modules based.
- Always use hypen-separatation in CSS selectors, never camel or snake case.
- Modifier classes are `is-*`/`has-*` (e.g. `&.is-active`). A modifier set from a prop's value is named after the prop and the value, `is-<prop>-<value>` (`variant="simple"` → `.is-variant-simple`), never after the value alone (`.is-simple`).
- Always use custom `emify` and `remify` function instead of direct `em`, `rem` units, e.g. `emify(16)`, but not `1em`. Prefer `emify` over `remify`. Prefer these functions over `px`.
- Always pass unit-less numbers to `(r)emify` functions.
- Always use `(r)emify` function once for `padding`, `margin` and similar properties.
- Use `app/_css/vars.css` file for predefined custom properties, such as colors, fonts, font weights, etc.
- The keyframe's name goes in the `animation` shorthand with its params, e.g. `animation: fade-in 1s infinite;`. `animation-name` is split out only when several keyframes share exactly the same params (duration, easing, iteration count, …), e.g. `animation: 0.3s var(--easing-out-back); animation-name: slide-in-up, fade-in;`. A CSS minifier (lightningcss) can compile a shorthand without a name to `animation: none`, dropping its duration and the rest, unless it contains a `var()`: when the shared params have no `var()`, write them as longhands (`animation-duration: 1s; animation-iteration-count: infinite;`).

## Tests

- `yarn precommit` runs the checks: `lint:js`, `lint:css`, `compiler-check` and `test`, the unit tests (Vitest, `<name>.test.js` next to the file they test, e.g. `app/_lib/everypay.test.js`, `app/_components/shop-cart/index.test.js`; `yarn test <pattern>` runs just those, `yarn test:watch` reruns them while working). Run it when you are done with all changes and fix whatever it reports. A failing check or test means the change broke something: fix the code, and update a test only when the new behavior is intended. CI (`.github/workflows/ci.yml`) runs it on every pull request and push to `main`, so a check added to it runs there too: add checks to `precommit` as the repository gets them, so it stays the one command that tells whether a change is done.
- A change to a lib (`_lib`) or a component (`_components`) comes with its tests in the same change: adjust the tests of the behavior it changes, and add tests for what it adds when they're meaningful (a lib's logic with branches, filtering, edge cases; what a component shows for its props and what a click or a key does: the callbacks, the URL it builds; a bug that was fixed), not for thin wrappers around a package or for markup and styles alone. A lib or component that has no `<name>.test.js` (`index.test.js` in a component's folder) yet gets one once it has such behavior. A fix comes with a test that fails without it.
- The tests import with the `@/` alias like the app (`vitest.config.mjs`), and never reach Neon, EveryPay, post.lt or Instagram: mock `@/app/_lib/payload` and `fetch`.
- Component tests run in jsdom (`// @vitest-environment jsdom` on the test file's first line) with React Testing Library, and test what the visitor sees and does rather than the component's internals.
- What a test doesn't run for real is mocked: the server actions (`"use server"`) and `fetch` (`vi.mock`, `vi.stubGlobal`) and `next/cache`.
- `beforeEach` and `afterEach` callbacks are written in braces: a function they return is run as a teardown after the test (`beforeEach(() => fetchPosts.mockReset())` calls the mock).

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
