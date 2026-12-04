# Low-Level Design: Handmade Bead Jewelry Store

Oct 28, 2026 · @Jaharas

Two low-level designs built on the HLD in Tab 1: Part A covers the Next.js storefront and the admin screens, Part B covers the ASP.NET Core API, PostgreSQL, and Azure. Each part starts with its requirements: what to install, and how.

---

# Part A: Frontend LLD

## A1. Requirements

The storefront needs Node.js 24 LTS, pnpm, and Next.js 16.4; everything else installs from the project's `package.json`. The browser never touches the database: every read and write goes through the API in Part B.

### Tools to install on each developer machine

| Tool | Version | Used for | Windows | macOS | Linux |
|---|---|---|---|---|---|
| Git | Latest | Source control | `winget install Git.Git` | `brew install git` | `sudo apt install git` |
| Node.js | 24 LTS (move to 26 once it is marked LTS) | Runs Next.js, builds, tests | `winget install OpenJS.NodeJS.LTS` | `brew install node@24` | `nvm install 24` (via nvm) |
| pnpm | Latest | Fast, strict package manager | `npm install -g pnpm` | `npm install -g pnpm` | `npm install -g pnpm` |
| Visual Studio Code | Latest | Editor | `winget install Microsoft.VisualStudioCode` | `brew install --cask visual-studio-code` | `.deb` / `.rpm` from the site |
| Docker Desktop | Latest | Runs the API and PostgreSQL locally | `winget install Docker.DockerDesktop` | `brew install --cask docker` | Docker Engine from docs.docker.com |
| Azure CLI | Latest | Deploy and inspect Azure resources | `winget install Microsoft.AzureCLI` | `brew install azure-cli` | `curl -sL https://aka.ms/InstallAzureCLIDeb \| sudo bash` |

VS Code extensions: ESLint, Tailwind CSS IntelliSense, Playwright Test, Prettier.

### Create the project

```bash
pnpm create next-app@latest storefront --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-pnpm
cd storefront
```

### Packages added to the project

| Package | Purpose | Install |
|---|---|---|
| `next`, `react`, `react-dom` | Framework (Next.js 16.4, React 19) | Added by create-next-app |
| `tailwindcss` (v4) | Styling from our design tokens | Added by create-next-app |
| `@radix-ui/react-dialog`, `-popover`, `-radio-group`, `-accordion` | Accessible, unstyled primitives we style ourselves | `pnpm add @radix-ui/react-dialog @radix-ui/react-popover @radix-ui/react-radio-group @radix-ui/react-accordion` |
| `react-hook-form`, `zod`, `@hookform/resolvers` | Forms and validation | `pnpm add react-hook-form zod @hookform/resolvers` |
| `openapi-fetch`, `openapi-typescript` | Typed API client generated from the API's OpenAPI file | `pnpm add openapi-fetch` and `pnpm add -D openapi-typescript` |
| `@tanstack/react-query` | Client-side cache for cart, wishlist, account | `pnpm add @tanstack/react-query` |
| `embla-carousel-react` | Swipeable product gallery | `pnpm add embla-carousel-react` |
| `@phosphor-icons/react` | Icons, light weight only | `pnpm add @phosphor-icons/react` |
| `@playwright/test`, `vitest`, `@testing-library/react`, `@axe-core/playwright` | Tests | `pnpm add -D @playwright/test vitest @testing-library/react @axe-core/playwright` then `pnpm exec playwright install` |

### Run locally

```bash
docker compose up -d          # API + PostgreSQL from the backend repo (Part B)
cp .env.example .env.local    # API_BASE_URL=http://localhost:5080, Razorpay TEST key id
pnpm dev                      # http://localhost:3000
```

Only the Razorpay **key id** (test mode) goes in the storefront's environment. The key secret lives in the API's Key Vault and never reaches the browser.

## A2. Design direction: a maker's table, not a template

The store should feel like visiting the maker's work table: real photos, real hands, real handwriting, and calm pages that let the beads carry the colour. Sites read as "AI-made" when they use stock imagery, gradient blobs, glassy cards, emoji, rounded-everything components, and vague slogans. We avoid each of these on purpose.

| We do | We never do |
|---|---|
| Shoot every product ourselves on one consistent surface (linen or handmade paper) in daylight, plus one on-hand or on-neck photo | Stock photos, AI-generated images, 3D renders, mock-up models |
| Show the making: a short clip or photo of beads being strung for each collection | "Elevate your style", "Timeless elegance", or any line that could sell any brand |
| Use the maker's own handwriting (scanned, as an image) for one note per collection and the thank-you card | Script fonts that fake handwriting |
| Let rose gold appear as a thin line, a price underline, the Add to cart button: never as a gradient | Gradients, glows, glassmorphism, drop shadows on cards |
| Square-cornered photos with generous white space; uneven, editorial grid on the home page | Identical rounded cards in a 3-up grid on every page |
| Write copy in first person plural ("we string each piece by hand in…") with real numbers: bead size, length, making time | Emoji, exclamation marks, countdown timers, fake scarcity |
| Use Indian conventions everywhere: ₹1,24,999 grouping, pincode before city, UPI first, WhatsApp help | US defaults: ZIP code, $ symbols, card-first payment |

Three UX rules sit above everything else: the price, delivery date, and Add to cart are always visible on a phone without scrolling past the photos twice; nothing asks for an account before payment; and every error says what to do next.

## A3. Design tokens

Tokens live once in `src/styles/tokens.css` as CSS variables and are mapped into Tailwind v4 with `@theme`, so no component uses a raw hex value or pixel size.

### Colour

| Token | Value | Use | Contrast on paper |
|---|---|---|---|
| `--paper` | #F7F2EC | Page background (warm, not white) | — |
| `--paper-raised` | #FFFDFA | Drawers, checkout panels | — |
| `--ink` | #2A2421 | Body text, headings | 13.7 : 1 |
| `--ink-soft` | #6B5F58 | Secondary text, captions | 5.5 : 1 |
| `--line` | #E4D9CF | Hairlines, input borders at rest | — |
| `--rose` | #B4746A | Rose gold accent: rules, focus ring, selected swatch (decoration and large text only) | 3.3 : 1 |
| `--rose-ink` | #8E4F47 | Rose gold for text and the primary button fill (white text on it: 6.3 : 1) | 5.6 : 1 |
| `--leaf` | #3F6B4F | In stock, success, delivered | 5.5 : 1 |
| `--alert` | #A23B2E | Errors | 5.9 : 1 |
| `--amber` | #8A5A0B | Made to order, low stock | 5.3 : 1 |

Contrast figures are WCAG ratios computed for these exact values; CI fails on any text pair under 4.5 : 1.

### Type

| Role | Font | Size mobile / desktop | Weight, line height |
|---|---|---|---|
| Display (home hero, collection titles) | Young Serif | 32 / 52 px | 400, 1.1 |
| Heading (product name, section titles) | Young Serif | 24 / 32 px | 400, 1.2 |
| Body | Figtree | 16 / 17 px | 400, 1.6 |
| Label, button | Figtree | 14 / 15 px | 600, 1.2, letter-spacing 0.02em |
| Price | Figtree, tabular figures | 20 / 22 px | 600 |
| Small print | Figtree | 13 px | 400, 1.5 |

Both fonts load through `next/font/google`, self-hosted at build time, with `display: swap` and only the Latin subset. Body text never drops below 16 px on phones, which also stops iOS zooming into form fields.

### Spacing, shape, motion

| Token | Value |
|---|---|
| Spacing scale | 4, 8, 12, 16, 24, 32, 48, 64, 96 px |
| Page gutter | 16 px phone, 32 px tablet, max content width 1200 px |
| Radius | 2 px on buttons and inputs; 0 on photos; 999 px only on swatches |
| Borders | 1 px `--line`; 1.5 px `--rose` for focus and selected state |
| Tap target | At least 44 × 44 px |
| Motion | 160 ms ease-out for hovers and drawers, 240 ms for page sections; no parallax; all motion off under `prefers-reduced-motion` |
| Elevation | None. Layers are separated by `--paper-raised` and a hairline, not shadows |

## A4. Site map and routes

Shopping pages are pre-rendered and refreshed the moment admin publishes a change; anything personal (cart, checkout, account) renders per request and is never cached.

| URL | Page | Rendering | Notes |
|---|---|---|---|
| `/` | Home | Static, revalidated by tag `home` | Editorial layout, one collection story at a time |
| `/shop` | All jewellery | Static shell + server-rendered filters | Filters live in the URL (`?type=necklace&ornament=rose-gold`) so a filtered view can be shared |
| `/collections/[slug]` | Collection | Static, tag `collection:{id}` | Maker's handwritten note at the top |
| `/products/[slug]` | Product | Static, tag `product:{id}`; stock and delivery date fetched live | The page that sells; see A5 |
| `/search?q=` | Search results | Per request | PostgreSQL full-text search through the API |
| `/cart` | Cart | Per request | The cart opens as a drawer everywhere; this page is the no-JavaScript fallback |
| `/checkout` | Checkout | Per request, `noindex` | One page, three steps; see A8 |
| `/checkout/thank-you/[orderNumber]` | Confirmation | Per request | Shows delivery window and what happens next |
| `/track` | Track an order | Per request | Order number + phone number; no login needed |
| `/account` | Sign in / account home | Per request | Phone or email OTP, no passwords |
| `/account/orders`, `/account/orders/[number]` | Order history and detail | Per request | Repair or restringing request from the detail page |
| `/account/wishlist`, `/account/addresses`, `/account/occasions` | Saved items, addresses, dates | Per request | |
| `/materials`, `/care`, `/our-story`, `/delivery`, `/returns`, `/privacy`, `/terms`, `/contact` | Content pages | Static, tag `page:{slug}` | Written in admin |
| `/bff/[...path]` | Backend-for-frontend proxy | Route handler | Forwards signed-in calls to the API with the token from an httpOnly cookie (A9) |

### Folder structure

```
storefront/
  src/
    app/
      (shop)/                 # home, shop, collections, products, search
        layout.tsx            # header, footer, cart drawer
        page.tsx
        products/[slug]/page.tsx
      (checkout)/             # stripped-down layout: logo + secure badge only
        checkout/page.tsx
        checkout/thank-you/[orderNumber]/page.tsx
      account/                # protected by middleware (session cookie present)
      bff/[...path]/route.ts  # authenticated proxy to the API
      api/revalidate/route.ts # admin publish hook (signed), calls revalidateTag()
      sitemap.ts  robots.ts  not-found.tsx  error.tsx
    components/
      ui/                     # Button, Field, Swatch, Drawer, Accordion, Price, Toast
      product/                # Gallery, VariantPicker, DeliveryCheck, MadeOfPanel
      cart/  checkout/  account/
    lib/
      api/                    # generated OpenAPI types + typed client
      format.ts               # ₹ formatting with Intl 'en-IN', dates
      analytics.ts            # consent-aware event helpers
    styles/tokens.css
  proxy.ts                    # Next.js 16 request proxy (was middleware.ts): security headers, CSP nonce, account guard
  next.config.ts
```

## A5. Key screens

The product page carries the sale, so it gets the most care: on a phone the price, delivery date, and Add to bag sit within the first screen after the photos, and a slim bar keeps Add to bag in reach once the shopper scrolls past it.

### Product page wireframe · phone, first two screens

*On a phone, price, delivery date and Add to bag sit right under the photos.*

```
┌─────────────────────────────────┐
│ Logo               Search · Bag (2) │
│ ┌─────────────────────────────┐ │
│ │                             │ │  ── Photos first: 4:5, on linen, then on a hand
│ │       Photo on linen        │ │     Swipe and pinch to zoom; a counter, not dots
│ │                       1 / 6 │ │
│ └─────────────────────────────┘ │
│ Rose Gold Seed Bead Necklace    │  ── Plain facts under the name
│ Glass and seed beads · 42 cm · 18 g │  Bead type, length, weight; no adjectives
│ ₹2,450  incl. of all taxes      │  ── Price includes tax
│                                 │     Strike-through only for a real, dated sale
│ [ Rose gold ]  [ Beads only ]   │  ── Big tap targets for every option
│ [ 40 cm ] [ 42 cm ] [ 45 cm̶ ]   │     Sold-out lengths stay visible, crossed out
│ [ 560034              Check ]   │  ── Pincode answer appears inline
│ Delivered by Thu, 6 Nov · ₹50 delivery │ Remembered for the bag and checkout
│ [     Add to bag     ] [ Save ] │  ── The only filled button on the page
│                                 │     A slim bar keeps it in reach after scrolling
│ Ask the maker on WhatsApp       │  ── A real person, one tap away
│                                 │     Product name prefilled in the message
│ What it is made of        open  │
└─────────────────────────────────┘
```

### Product page, phone, top to bottom

1. Gallery: swipe, 4:5 photos, first photo on linen, second on a hand or neck for scale, pinch to zoom; a small "1 / 6" counter instead of dots.
2. Name in Young Serif, one plain line under it ("Glass and seed beads · 42 cm · 18 g"), review stars once reviews exist.
3. Price with "incl. of all taxes"; strike-through price only for a real, dated sale.
4. Options as large tap targets: Ornament (Rose gold / Beads only, each with a tiny photo), Length chips. An option out of stock is shown, crossed, with "Notify me".
5. Delivery check: one pincode field. Answer appears inline: "Delivered by Thu, 6 Nov · ₹50 delivery" or "We don't deliver to 400001 yet. Get a message when we do?". The pincode is remembered for the cart and checkout.
6. Add to bag (full-width, `--rose-ink`) and a wishlist heart. After scrolling past, a bottom bar shows price + Add to bag.
7. "Ask the maker on WhatsApp" as a text link with the product name prefilled.
8. What it's made of (open by default): beads, ornament, thread or wire, clasp, length, weight, skin notes.
9. Care, and Delivery & returns, as closed accordions.
10. Maker's note: a scanned handwritten card and one photo of the piece being strung.
11. Pairs well with: 2 to 4 pieces in a horizontal row.
12. Reviews with customer photos.

On desktop the page splits 7 : 5: photos stack on the left, and the details column on the right stays in view while the photos scroll.

### Other pages

| Page | Layout on a phone | UX decisions |
|---|---|---|
| Home | One full-width photo of the current collection, its name, and "See the collection"; then New this week (horizontal row), How we make it (3 photos, 2 lines each), collection tiles in an uneven grid, and a strip naming the areas we deliver to | No carousel at the top: one strong photo loads faster and says more |
| Shop and collection | 2 products per row (3–4 on desktop); card = photo, name, price, and a quiet tag such as "Made to order · 7 days" | Filter button opens a bottom sheet (Type, Ornament, Colour, Price, Occasion) with a live result count; "Show 24 more" instead of infinite scroll so the footer and position survive |
| Cart drawer | Slides in from the right; items with photo, option, quantity stepper, remove; subtotal; delivery date from the saved pincode; gift note toggle; Checkout | Remove shows "Removed. Undo" for 6 seconds; no upsell pop-ups |
| Checkout | One page, three steps; see A8 | Header shrinks to logo and "Secure checkout" so nothing pulls the shopper away |
| Thank you | Order number in large type, delivery window, "What happens next" in 3 steps, WhatsApp updates opt-in | One tap turns the verified phone into an account; no password |
| Track order | Order number + phone, then a vertical timeline: Paid → Being made (if made to order) → Packed → Out for delivery → Delivered | Shows the delivery OTP only to the signed-in owner or after phone verification |
| Account | OTP sign-in; tabs for Orders, Wishlist, Addresses, Dates | Repair or restringing request from any delivered order |
| Not found | A short line in the maker's voice, search, and three collections | Never a dead end |

## A6. Shopper flow

*A shopper reaches Pay in three screens, and a failed payment never loses the bag.*

```mermaid
flowchart LR
    Arrive --> Shop[Shop or search] --> Product[Product page] --> Pin{Pincode served?}
    Pin -- no --> Notify[Notify me later]
    Pin -- yes --> Bag[Add to bag]
    Bag -- no account needed --> Checkout --> Razorpay --> Paid{Paid?}
    Paid -- "not paid: retry, same order" --> Razorpay
    Paid -- yes --> Thanks[Thank you]
    Thanks -- updates by SMS and WhatsApp --> Made[Made, packed] --> OFD[Out for delivery]
    OFD -- OTP checked --> Delivered --> Care[Care and review]
```

The pincode check on the product page is the only gate before the bag, and a payment that does not go through sends the shopper back to Razorpay for the same order, with the bag intact.

## A7. Components, state, and data fetching

Pages are React Server Components by default; only the parts a shopper touches (gallery, options, pincode check, cart, checkout forms) ship JavaScript. The API is the single source of truth for prices, stock, and totals; the browser never calculates money.

### Data flow

- **Catalog reads** happen on the server with Next.js 16 Cache Components: `'use cache'` plus `cacheTag('product:{id}')`. When admin publishes, the API calls `/api/revalidate` (HMAC-signed) and the tag is refreshed within seconds.
- **Live facts on cached pages** (stock, delivery date for the saved pincode) load in a small client component from `/bff/catalog/variants/{id}/availability`, cached for 30 seconds.
- **Typed client:** CI downloads the API's OpenAPI file and runs `openapi-typescript` to generate `lib/api/schema.d.ts`; `openapi-fetch` uses it, so a renamed API field breaks the build, not the shop.
- **Cart:** stored on the server; the browser holds only an httpOnly `cart_id` cookie. TanStack Query caches it, quantity changes are optimistic and roll back with a message if the API refuses.
- **Filters and sort** live in the URL; there is no global state library. React context holds only UI state (drawer open, toast queue).

### Component inventory

| Component | Runs on | Behaviour |
|---|---|---|
| `Button` | Server or client | Primary (`--rose-ink` fill), secondary (ink outline), text link; loading state keeps width and shows a 3-dot pulse |
| `Field`, `PincodeField`, `PhoneField`, `OtpInput` | Client | Label above, hint below, error below linked with `aria-describedby`; numeric keyboard for pincode, phone, OTP; `autocomplete="one-time-code"` |
| `Price` | Server | Formats integer paise with `Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })` |
| `Gallery` | Client | Embla carousel, pinch zoom, keyboard arrows, first image `priority` |
| `OptionPicker` | Client | Radix radio group; photo swatches for ornament; out-of-stock options crossed and labelled |
| `DeliveryCheck` | Client | Pincode → delivery date and charge; remembers the pincode in a first-party cookie |
| `StickyBuyBar` | Client | Appears when the main Add to bag leaves the viewport (IntersectionObserver) |
| `CartDrawer` | Client | Radix dialog, focus trapped, returns focus to the bag icon on close |
| `MadeOfPanel` | Server | Renders the variant's material record exactly as stored |
| `OrderTimeline` | Server | Vertical steps with dates; current step in `--rose-ink` |
| `Toast` | Client | `aria-live="polite"`, one at a time, 6 seconds, with an action (Undo) when useful |

## A8. Checkout and payment UI

Checkout is one page with three steps that fold into one-line summaries as they are completed, so a shopper on a phone always sees where they are and can edit any step in one tap. No account, no captcha, and no coupon box competing with the Pay button.

| Step | Fields (with `autocomplete`) | Behaviour |
|---|---|---|
| 1. Contact | Phone `tel` (+91 fixed, 10 digits), email `email` (optional, for the invoice), WhatsApp updates checkbox (unticked by default) | Phone is verified by OTP only if the shopper picks cash on delivery or wants an account |
| 2. Delivery | Pincode `postal-code` first, then city and state filled in automatically; flat / house `address-line1`; area and street `address-line2`; landmark (optional); name `name` | Pincode outside our zones stops here with a clear message and a "tell me when you deliver here" option; signed-in shoppers pick a saved address; gift note and gift wrap toggle |
| 3. Pay | Order summary, delivery date, payment choice | On phones the summary sits at the top as "Show order summary · ₹2,450"; the button reads "Pay ₹2,450", never just "Submit" |

### Payment sequence in the browser

1. Pay sends `POST /bff/checkout/orders` with an `Idempotency-Key` (a UUID made when the page loads), so a double tap never creates two orders.
2. The API returns our order number, the Razorpay `order_id`, the amount, and the Razorpay key id.
3. The page loads `https://checkout.razorpay.com/v1/checkout.js` only now, then opens Razorpay Checkout with `order_id`, prefilled name, phone, email, and `theme.color` = `--rose-ink`.
4. On success, Razorpay's handler gives `razorpay_payment_id`, `razorpay_order_id`, `razorpay_signature`; the page posts them to `/bff/checkout/{orderNumber}/confirm`. The API checks the signature (B7) and the page moves to Thank you.
5. If the shopper closes the Razorpay window (`modal.ondismiss`), the order stays Pending for 30 minutes and the page shows "Payment not finished. Your bag is saved. Try again" with the same order, not a new one.
6. If the browser closes mid-payment, the Razorpay webhook still completes the order. The Thank you page polls the order status every 2 seconds for up to 30 seconds, showing "Confirming your payment…" rather than a false failure.

### Edge cases the UI handles

- Price or stock changed since the bag was filled: a banner lists exactly what changed and asks the shopper to confirm before paying.
- Cash on delivery (if a zone allows it): shown as a second option with its limit, "Pay on delivery, up to ₹3,000"; requires the phone OTP.
- Validation runs when a field loses focus, never on every keystroke; on submit, an error summary at the top links to each field.
- Codes: a closed "Have a code?" link under the summary, applied by the API and shown as a line in the summary.
- International addresses: not offered at launch; the country is fixed to India. Stripe is added later behind the same payment step.

## A9. Frontend security

The browser holds no tokens, no secrets, and no card data: sign-in tokens live in httpOnly cookies handled by the Next.js server, and Razorpay's own window collects payment details.

| Threat | Control |
|---|---|
| Stolen session tokens (XSS) | The `/bff` route handlers keep the API's access token (15 minutes) and rotating refresh token (30 days) in `__Host-` cookies: `HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/`. Nothing auth-related goes in `localStorage` |
| Script injection | Content Security Policy with a per-request nonce, set in `proxy.ts`: `default-src 'self'`; `script-src 'self' 'nonce-{n}' 'strict-dynamic'`, plus Razorpay's checkout domain; `frame-src` for Razorpay; `img-src 'self'` + our Blob/Front Door host; `frame-ancestors 'none'`; `form-action 'self'`; `upgrade-insecure-requests`. Ship it as report-only on staging first, then enforce |
| Cross-site request forgery | `SameSite=Lax` cookies, plus `/bff` rejects state-changing requests whose `Origin` is not our domain; Server Actions keep Next.js's built-in origin check |
| Clickjacking, sniffing, leaks | `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()` |
| Leaked secrets | Only `NEXT_PUBLIC_RAZORPAY_KEY_ID` is public. Server modules import `server-only`, so a secret used in a client component fails the build |
| Tampered prices or totals | The browser sends only variant ids, quantities, address, and code; the API recomputes every amount |
| OTP abuse | Resend button locked for 30 seconds; Front Door WAF rate limits `/bff/auth/*` per IP; the API limits per phone number (B6) |
| Unsafe rich text | Content pages are stored as Markdown and rendered on the server with raw HTML disabled; no `dangerouslySetInnerHTML` |
| Forged cache refresh | `/api/revalidate` accepts only requests signed with an HMAC secret shared with the API, with a 5-minute timestamp window |
| Vulnerable dependencies | Lockfile committed, Dependabot on, `pnpm audit --audit-level high` fails CI; Next.js now publishes monthly security releases plus out-of-band fixes, and we patch criticals within 72 hours |
| Personal data exposure | No phone numbers, emails, or order numbers in URLs (except the order page behind sign-in) or analytics events; phone numbers shown masked (`98••••14`) |

Razorpay lists the exact domains its checkout needs; copy them into the CSP from Razorpay's documentation rather than allowing a wildcard.

## A10. Performance, accessibility, SEO

Every product page must load its first photo in under 2.5 seconds on a mid-range Android phone over 4G; CI blocks a release that breaks a budget.

| Budget | Target | How |
|---|---|---|
| Largest Contentful Paint | ≤ 2.5 s (aim 1.8 s) | First gallery image `priority` with correct `sizes`; AVIF/WebP from `next/image`; static shell served from Front Door |
| Interaction to Next Paint | ≤ 200 ms | Small client components; no heavy carousel or animation libraries |
| Cumulative Layout Shift | ≤ 0.1 | Fixed aspect ratios for every image; fonts with size-adjusted fallbacks from `next/font` |
| JavaScript on product page | ≤ 120 KB gzipped | Razorpay script only on checkout; analytics only after consent, loaded `lazyOnload` |
| First photo weight | ≤ 150 KB | Photos uploaded at 2400 px, served at the size the device needs |

Front Door caches `/_next/static/*` for a year (file names change on every build) and product images for 30 days.

### Accessibility (WCAG 2.2 AA)

- Visible focus everywhere: 1.5 px `--rose` outline with 2 px offset; a "Skip to content" link.
- Every field has a visible label; errors are announced and linked with `aria-describedby`.
- Drawers and dialogs trap focus and return it on close; Escape closes them.
- Colour is never the only signal: out-of-stock options are crossed and labelled in words.
- Alt text is a required field in admin, written per photo ("Necklace on a hand, showing the rose gold clasp").
- `lang="en-IN"`, tap targets of 44 px, and no motion under `prefers-reduced-motion`.
- axe runs on every page in Playwright; any serious or critical issue fails CI.

### SEO

- `generateMetadata` per page; titles like "Rose Gold Seed Bead Necklace, 42 cm · [Brand]".
- Product JSON-LD with name, images, `offers` (`priceCurrency: INR`, price, `availability`), and BreadcrumbList.
- Canonical URLs; filtered views beyond one filter are `noindex, follow`.
- `sitemap.ts` and `robots.ts` built from the API; Open Graph image per product for WhatsApp and Instagram sharing.
- Materials Guide and care pages are real content pages, linked from every product.

## A11. Microcopy and page states

Words sound like the maker talking across the table: short, specific, warm, and never pushy. Each state below has its exact copy so developers do not invent it.

**Voice rules:** say "we" and "you"; give a number instead of an adjective ("strung in 3 days", not "quickly"); one idea per sentence; no exclamation marks, emoji, or "Oops"; every error says what happened and what to do.

| State | Where | Copy |
|---|---|---|
| Loading a list | Shop, collection | Grey photo blocks in the final layout (no spinners) |
| Empty bag | Cart drawer | "Your bag is empty. Start with what's new this week." + link |
| Empty search | Search | "Nothing matches '{q}'. Try a colour or a bead, like 'green glass'." |
| Pincode not served | Product, checkout | "We don't deliver to {pincode} yet. We'll message you when we do." + phone field |
| Out of stock | Product option | "Sold out in 45 cm. Get a message when it's back." |
| Made to order | Product | "Made for you after you order. Ready to deliver in 7 days." |
| Payment closed | Checkout | "Payment not finished. Your bag is saved, so you can try again." |
| Payment confirming | Thank you | "Confirming your payment with the bank. This takes a few seconds." |
| Payment failed | Checkout | "Your bank didn't approve the payment, and no money was taken. Try another UPI app or card." |
| Price changed | Checkout | "The price of {item} changed from ₹{old} to ₹{new} since you added it. Please check and continue." |
| Wrong OTP | Sign in | "That code doesn't match. Check the latest SMS, or send a new code in {s} seconds." |
| Server error | Any | "Something went wrong on our side, and nothing was charged. Try again, or message us on WhatsApp." |
| Offline | Any | "You're offline. We'll keep your bag until you're back." |
| Order placed | Thank you | "Thank you, {first name}. We're getting order {number} ready. You'll get a delivery code by SMS before it arrives." |

## A12. Admin UI (Blazor)

The admin is a Blazor Web App in Interactive Server mode on its own hostname (`admin.` subdomain), built with Microsoft's Fluent UI Blazor components (`Microsoft.FluentUI.AspNetCore.Components`) so staff screens look consistent without custom design work. It opens on what needs doing today, not on charts.

| Screen | Who uses it | What it does |
|---|---|---|
| Today | Owner, all staff | Counts and lists: new orders, pieces to make, parcels to pack, deliveries due, low stock |
| Orders | Owner, Fulfillment, Support | Filter by status, zone, date; open an order; bulk-assign deliveries |
| Order detail | Owner, Fulfillment, Support | Timeline, items with material snapshot, payment and refund history, notes, resend messages |
| Production board | Owner, Maker | Columns Queued → In progress → Quality check → Done; drag a card to move it; due dates in red when late |
| Products | Owner | Product editor: story, variants (ornament, length), price, stock, lead time, materials picker, photos with drag-to-reorder and required alt text, live preview, Publish |
| Materials | Owner | The single list of beads, rose gold ornaments, threads, clasps, with care and skin notes |
| Inventory | Owner, Maker | Finished stock and raw materials, reorder alerts, stock adjustments with a reason |
| Delivery | Owner, Fulfillment | Zones and pincodes, delivery charge and days, cash-on-delivery limits; today's runs per delivery person |
| My deliveries | Delivery | Phone-sized list of today's drops with address, map link, call button, OTP entry, failed-attempt reason, cash collected |
| Customers | Owner, Support | Orders, addresses, consents; export or delete a customer's data on request |
| Codes, Reviews, Pages | Owner | Discount codes, review moderation, content pages in Markdown |
| Reports | Owner | Sales by day and collection, margin per SKU, delivery success rate, COD to reconcile |
| Staff and audit | Owner | Invite staff, set roles, see who changed what and when |

Admin sign-in requires an authenticator-app second factor for every staff account, sessions end after 30 minutes idle, and every write is recorded in the audit log (B10).

## A13. Frontend testing and quality gates

A pull request merges only when every gate below passes; the full purchase test runs against staging with Razorpay test keys before each production release.

| Layer | Tool | What it covers | Gate |
|---|---|---|---|
| Types and lint | `tsc --noEmit`, ESLint | Type errors, unsafe patterns, `server-only` leaks | Zero errors |
| Unit | Vitest | Price and date formatting, cart maths display, URL filter parsing | All pass |
| Component | Testing Library | Fields, OTP input, option picker, cart drawer keyboard use | All pass |
| End to end | Playwright on a Pixel 7 and an iPhone 14 viewport, plus desktop Chrome | Browse → filter → product → pincode → bag → checkout → Razorpay test UPI success and failure → thank you → track | All pass on staging |
| Accessibility | `@axe-core/playwright` on every visited page | WCAG 2.2 AA rules | No serious or critical issues |
| Performance | Lighthouse CI on home, collection, product, checkout | Budgets in A10 | Within budget |
| Visual | Playwright screenshots of key components and pages | Unintended layout or colour changes | Reviewed diff |
| Dependencies | `pnpm audit`, Dependabot | Known vulnerabilities | No high or critical |

GitHub Actions runs gates 1–3 and 8 on every pull request, deploys `main` to staging, runs gates 4–7 there, and promotes to production only after a manual approval.

---

# Part B: Backend LLD

## B1. Requirements

The backend needs the .NET 10 SDK (10.0.403 at the time of writing), Docker for a local PostgreSQL 17, and the EF Core command-line tool; NuGet restores everything else. How the code connects to the database is in B3.

### Tools to install on each developer machine

| Tool | Version | Used for | Windows | macOS | Linux |
|---|---|---|---|---|---|
| .NET SDK | 10.0 LTS (SDK 10.0.403, runtime 10.0.14) | Build and run the API and admin | `winget install Microsoft.DotNet.SDK.10` | Installer from the download page, or `brew install --cask dotnet-sdk` | `curl -sSL https://dot.net/v1/dotnet-install.sh \| bash /dev/stdin --channel 10.0` |
| IDE | Visual Studio 2026 (any edition), or VS Code + C# Dev Kit, or JetBrains Rider | Editing, debugging | visualstudio.microsoft.com | VS Code or Rider | VS Code or Rider |
| Docker Desktop | Latest | Local PostgreSQL 17 and the API container | `winget install Docker.DockerDesktop` | `brew install --cask docker` | Docker Engine |
| PostgreSQL 17 (local) | 17 (matches Azure) | Development database | `docker run` or compose (B3) | same | same |
| pgAdmin 4 | Latest | Browse and query the database | `winget install PostgreSQL.pgAdmin` | `brew install --cask pgadmin4` | apt repo from pgadmin.org |
| EF Core tools | 10.x | Migrations | `dotnet tool install --global dotnet-ef` | same | same |
| Azure CLI + Bicep | Latest | Provision and deploy | `winget install Microsoft.AzureCLI`, then `az bicep install` | `brew install azure-cli` | `curl -sL https://aka.ms/InstallAzureCLIDeb \| sudo bash` |
| Git | Latest | Source control | `winget install Git.Git` | `brew install git` | `sudo apt install git` |

Accounts needed: an Azure subscription, a GitHub organisation, a Razorpay account in test mode, an SMS provider with India DLT-registered templates (MSG91 or Gupshup), and a WhatsApp Business provider (Gupshup or Interakt).

### Create the solution

```bash
dotnet new sln -n BeadStore
dotnet new web -n BeadStore.Server -o src/BeadStore.Server
dotnet new classlib -n BeadStore.SharedKernel -o src/BeadStore.SharedKernel
for m in Catalog Inventory Orders Payments Delivery Production Customers Content Notifications Reviews; do
  dotnet new classlib -n BeadStore.$m -o src/Modules/$m
  dotnet sln add src/Modules/$m
done
dotnet sln add src/BeadStore.Server src/BeadStore.SharedKernel
```

### NuGet packages

| Package | Purpose | Project |
|---|---|---|
| `Npgsql.EntityFrameworkCore.PostgreSQL` (10.0.x) | EF Core provider for PostgreSQL | Each module |
| `EFCore.NamingConventions` | snake_case table and column names | Each module |
| `Microsoft.EntityFrameworkCore.Design` | Migrations at design time | Server |
| `Azure.Identity` | Managed identity for PostgreSQL, Key Vault, Blob | Server |
| `Azure.Extensions.AspNetCore.Configuration.Secrets` | Load Key Vault secrets into configuration | Server |
| `Azure.Extensions.AspNetCore.DataProtection.Blobs`, `.Keys` | Share and protect cookie keys across replicas | Server |
| `Azure.Storage.Blobs` | Product photos | Catalog |
| `Azure.Communication.Email` | Transactional email | Notifications |
| `Microsoft.AspNetCore.Identity.EntityFrameworkCore` | Users, roles, staff two-factor | Customers |
| `Microsoft.AspNetCore.Authentication.JwtBearer` | Validate access tokens | Server |
| `Microsoft.AspNetCore.OpenApi`, `Scalar.AspNetCore` | OpenAPI document and a reference UI (non-production only) | Server |
| `FluentValidation.DependencyInjectionExtensions` | Request validation | Server, modules |
| `Microsoft.Extensions.Http.Resilience` | Retries, timeouts, circuit breaker for Razorpay and messaging calls | Payments, Notifications |
| `Hangfire.AspNetCore`, `Hangfire.PostgreSql` | Background jobs stored in PostgreSQL | Server |
| `Serilog.AspNetCore` | Structured logs | Server |
| `Azure.Monitor.OpenTelemetry.AspNetCore` | Traces and metrics to Application Insights | Server |
| `Microsoft.FluentUI.AspNetCore.Components` | Admin UI components | Server |
| `xunit`, `Testcontainers.PostgreSql`, `Microsoft.AspNetCore.Mvc.Testing`, `Shouldly`, `NetArchTest.Rules` | Tests, real PostgreSQL in tests, module-boundary rules | Tests |

Install each with `dotnet add <project> package <name>`. Razorpay is called through a typed `HttpClient` (B7), so no Razorpay SDK is needed.

## B2. Solution structure

One deployable server hosts the REST API (`api.` hostname) and the Blazor admin (`admin.` hostname); the business logic lives in ten module projects that each own one PostgreSQL schema and talk to each other only through small contract interfaces and events.

```
BeadStore/
  src/
    BeadStore.Server/            # Program.cs, endpoint mapping, auth, admin Blazor pages, Hangfire dashboard (staff only)
    BeadStore.SharedKernel/      # Money (paise + currency), Result<T>, IClock, domain event base, outbox
    Modules/
      Catalog/                   # products, variants, materials, media, collections
        Contracts/               # ICatalogApi + DTOs: the only public surface
        Features/                # one folder per use case: endpoint + handler + validator
          GetProduct/  PublishProduct/  ...
        Domain/                  # entities, rules
        Infrastructure/          # CatalogDbContext, configurations, Migrations/
      Inventory/  Orders/  Payments/  Delivery/  Production/
      Customers/  Content/  Notifications/  Reviews/
  tests/
    BeadStore.UnitTests/  BeadStore.IntegrationTests/  BeadStore.ArchitectureTests/
  infra/
    main.bicep  modules/*.bicep  parameters/{staging,prod}.bicepparam
  .github/workflows/  ci.yml  deploy.yml
  docker-compose.yml  Dockerfile
```

### Rules the code follows

- A module may reference another module's `Contracts` only; `NetArchTest` fails the build otherwise.
- Each feature is a vertical slice: a minimal-API endpoint, a handler, a FluentValidation validator, and its tests, in one folder.
- Cross-module side effects go through the **outbox**: a domain event is written to `shared.outbox` in the same transaction as the change, and a Hangfire job delivers it. An order is never Paid without its "order paid" event being stored.
- Money is a value type holding integer paise and a currency code; there is no `decimal` or `double` money anywhere.
- Handlers return `Result<T>`; endpoints map failures to RFC 9457 problem details (B12).

| Module | Schema | Owns |
|---|---|---|
| Catalog | `catalog` | Products, variants, materials, media, collections, search index |
| Inventory | `inventory` | Finished stock, reservations, raw materials, adjustments |
| Orders | `orders` | Carts, orders, order lines, codes, checkout |
| Payments | `payments` | Payment attempts, webhook events, refunds, provider adapters (Razorpay now, Stripe later) |
| Delivery | `delivery` | Zones, pincodes, shipments, delivery runs, OTPs, cash on delivery, provider adapters (own team now, logistics later) |
| Production | `production` | Bills of materials, made-to-order jobs |
| Customers | `identity`, `customers` | Users, roles, sessions, addresses, consents, occasion dates |
| Content | `content` | Pages, collection stories |
| Notifications | `notifications` | Templates, message log, delivery status |
| Reviews | `reviews` | Reviews, photos, moderation |

## B3. Database integration

The API reaches PostgreSQL through one shared `NpgsqlDataSource` and one EF Core `DbContext` per module. Locally it uses a password from user secrets; on Azure it uses the Container App's managed identity, so no database password exists anywhere.

### Step 1. Run PostgreSQL locally

```yaml
# docker-compose.yml
services:
  db:
    image: postgres:17
    environment:
      POSTGRES_DB: beadstore
      POSTGRES_USER: beadstore_dev
      POSTGRES_PASSWORD: dev_only_change_me
    ports: ["5432:5432"]
    volumes: ["pgdata:/var/lib/postgresql/data"]
volumes:
  pgdata:
```

```bash
docker compose up -d db
cd src/BeadStore.Server
dotnet user-secrets init
dotnet user-secrets set "ConnectionStrings:Db" "Host=localhost;Port=5432;Database=beadstore;Username=beadstore_dev;Password=dev_only_change_me"
```

### Step 2. Add the packages

Add to each module (`Npgsql.EntityFrameworkCore.PostgreSQL`, `EFCore.NamingConventions`) and to the server (`Microsoft.EntityFrameworkCore.Design`, `Azure.Identity`), as listed in B1.

### Step 3. Give each module its own DbContext and schema

```csharp
public sealed class CatalogDbContext(DbContextOptions<CatalogDbContext> options) : DbContext(options)
{
    public DbSet<Product> Products => Set<Product>();
    public DbSet<Variant> Variants => Set<Variant>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        b.HasDefaultSchema("catalog");
        b.ApplyConfigurationsFromAssembly(typeof(CatalogDbContext).Assembly);
    }
}
```

### Step 4. Register one data source and the contexts in `Program.cs`

```csharp
var cs = builder.Configuration.GetConnectionString("Db")!;
var dsb = new NpgsqlDataSourceBuilder(cs);

if (!builder.Environment.IsDevelopment())
{
    // Azure: the managed identity's Entra token is the password, refreshed before it expires
    var credential = new ManagedIdentityCredential(builder.Configuration["AZURE_CLIENT_ID"]);
    dsb.UsePeriodicPasswordProvider(async (_, ct) =>
    {
        var token = await credential.GetTokenAsync(
            new TokenRequestContext(["https://ossrdbms-aad.database.windows.net/.default"]), ct);
        return token.Token;
    }, TimeSpan.FromHours(4), TimeSpan.FromSeconds(10));
}
var dataSource = dsb.Build();
builder.Services.AddSingleton(dataSource);

void Db<T>(string schema) where T : DbContext =>
    builder.Services.AddDbContextPool<T>(o => o
        .UseNpgsql(dataSource, n => n
            .MigrationsHistoryTable("__ef_migrations", schema)
            .EnableRetryOnFailure(3))
        .UseSnakeCaseNamingConvention());

Db<CatalogDbContext>("catalog");
Db<InventoryDbContext>("inventory");
Db<OrdersDbContext>("orders");
// ... one line per module
```

### Step 5. Create and apply migrations

```bash
dotnet ef migrations add Initial \
  --context CatalogDbContext \
  --project src/Modules/Catalog \
  --startup-project src/BeadStore.Server \
  --output-dir Infrastructure/Migrations

dotnet ef database update --context CatalogDbContext --project src/Modules/Catalog --startup-project src/BeadStore.Server
```

The app never migrates itself on start-up in Azure. CI builds a migration bundle per context (`dotnet ef migrations bundle --self-contained -r linux-x64`) and runs it as a Container Apps **job** before the new API revision takes traffic.

### Step 6. Provision the Azure server (Bicep, B11)

- PostgreSQL 17 Flexible Server, Burstable B1ms, Central India, 35-day point-in-time restore, geo-redundant backup.
- **Private access**: the server sits in a delegated subnet of the same virtual network as the Container Apps environment, with a private DNS zone; it has no public endpoint.
- **Authentication**: Microsoft Entra only (password login disabled); the Entra admin is a security group, not a person.

### Step 7. Create database roles for the identities

Two user-assigned managed identities: `id-beadstore-app` (the running API) and `id-beadstore-migrator` (the migration job). Connected as the Entra admin to the `postgres` database:

```sql
SELECT * FROM pgaadauth_create_principal('id-beadstore-app', false, false);
SELECT * FROM pgaadauth_create_principal('id-beadstore-migrator', false, false);
```

Then, in the `beadstore` database: the migrator owns every schema; the app gets only `USAGE` on schemas and `SELECT, INSERT, UPDATE, DELETE` on tables (plus default privileges for future tables). The app can never drop or alter a table.

### Step 8. Point the app at Azure

The production connection string has a user name and no password:

```
Host=psql-beadstore-prod.postgres.database.azure.com;Database=beadstore;Username=id-beadstore-app;Ssl Mode=VerifyFull
```

It is stored as a Container App setting (not a secret, since it holds none); `AZURE_CLIENT_ID` is set to the app identity's client id.

### Step 9. Writes that must be all-or-nothing

- **Checkout** runs in one transaction on one connection shared by the Orders and Inventory contexts (`Database.SetDbConnection` + `UseTransaction`), wrapped in `CreateExecutionStrategy().ExecuteAsync` so a retry replays the whole unit.
- **Stock reservation** is a single conditional update, so two shoppers can never buy the last piece:

  ```sql
  UPDATE inventory.stock
  SET reserved = reserved + @qty, updated_at = now()
  WHERE variant_id = @variant AND on_hand - reserved >= @qty;
  -- 0 rows updated = not enough stock: roll back and tell the shopper
  ```

- **Edits in admin** use PostgreSQL's `xmin` system column as a concurrency token, so two staff saving the same product get a "changed by someone else" message instead of a silent overwrite.
- **Payment webhooks** insert into `payments.webhook_events` with a unique key first; a duplicate delivery hits the constraint and is ignored.

## B4. Database schema

The tables below are what the EF Core migrations produce for the core buying path; ids are UUID v7 (time-ordered, generated in .NET with `Guid.CreateVersion7()`), money is `bigint` paise, and every table carries `created_at` and `updated_at`. Shipments move from the HLD's `orders.shipments` to `delivery.shipments`, because the Delivery module owns them.

```sql
-- Catalog
CREATE TABLE catalog.products (
  id uuid PRIMARY KEY, slug text NOT NULL UNIQUE, name text NOT NULL,
  story_md text NOT NULL DEFAULT '', jewelry_type text NOT NULL,
  collection_id uuid REFERENCES catalog.collections(id),
  occasion_tags text[] NOT NULL DEFAULT '{}',
  status text NOT NULL CHECK (status IN ('draft','published','archived')),
  search tsvector GENERATED ALWAYS AS (to_tsvector('english', name || ' ' || story_md)) STORED,
  published_at timestamptz, created_at timestamptz NOT NULL, updated_at timestamptz NOT NULL);
CREATE INDEX ix_products_search ON catalog.products USING gin (search);

CREATE TABLE catalog.variants (
  id uuid PRIMARY KEY, product_id uuid NOT NULL REFERENCES catalog.products(id),
  sku text NOT NULL UNIQUE, ornament text NOT NULL CHECK (ornament IN ('rose_gold','none')),
  length_mm int, price_paise bigint NOT NULL CHECK (price_paise > 0), compare_at_paise bigint,
  weight_g numeric(6,1), made_to_order boolean NOT NULL DEFAULT false, lead_time_days int NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true, created_at timestamptz NOT NULL, updated_at timestamptz NOT NULL);

-- Inventory
CREATE TABLE inventory.stock (
  variant_id uuid PRIMARY KEY, on_hand int NOT NULL CHECK (on_hand >= 0),
  reserved int NOT NULL DEFAULT 0 CHECK (reserved >= 0 AND reserved <= on_hand),
  reorder_point int NOT NULL DEFAULT 0, updated_at timestamptz NOT NULL);

CREATE TABLE inventory.reservations (
  id uuid PRIMARY KEY, order_id uuid NOT NULL, variant_id uuid NOT NULL, qty int NOT NULL CHECK (qty > 0),
  expires_at timestamptz NOT NULL, released_at timestamptz);

-- Orders
CREATE TABLE orders.orders (
  id uuid PRIMARY KEY, number text NOT NULL UNIQUE,                 -- e.g. BS-26-000123
  customer_id uuid, phone_e164 text NOT NULL, email text,
  status text NOT NULL, currency char(3) NOT NULL DEFAULT 'INR',
  subtotal_paise bigint NOT NULL, discount_paise bigint NOT NULL DEFAULT 0,
  delivery_paise bigint NOT NULL DEFAULT 0, tax_paise bigint NOT NULL DEFAULT 0, total_paise bigint NOT NULL,
  shipping_address jsonb NOT NULL, gift_note text, payment_method text NOT NULL,   -- online | cod
  idempotency_key uuid NOT NULL UNIQUE, placed_at timestamptz, created_at timestamptz NOT NULL, updated_at timestamptz NOT NULL);
CREATE INDEX ix_orders_status_created ON orders.orders (status, created_at DESC);

CREATE TABLE orders.order_lines (
  id uuid PRIMARY KEY, order_id uuid NOT NULL REFERENCES orders.orders(id) ON DELETE CASCADE,
  variant_id uuid NOT NULL, sku text NOT NULL, name text NOT NULL,
  unit_price_paise bigint NOT NULL, qty int NOT NULL CHECK (qty > 0), materials_snapshot jsonb NOT NULL);

-- Payments
CREATE TABLE payments.payments (
  id uuid PRIMARY KEY, order_id uuid NOT NULL, provider text NOT NULL,    -- razorpay | stripe
  provider_order_id text NOT NULL UNIQUE, provider_payment_id text UNIQUE,
  amount_paise bigint NOT NULL, currency char(3) NOT NULL, status text NOT NULL,
  method text, created_at timestamptz NOT NULL, updated_at timestamptz NOT NULL);

CREATE TABLE payments.webhook_events (
  id uuid PRIMARY KEY, provider text NOT NULL, dedupe_key text NOT NULL, event_type text NOT NULL,
  payload jsonb NOT NULL, received_at timestamptz NOT NULL, processed_at timestamptz, error text,
  UNIQUE (provider, dedupe_key));

-- Delivery
CREATE TABLE delivery.zones (
  pincode char(6) PRIMARY KEY, zone text NOT NULL, delivery_days int NOT NULL,
  charge_paise bigint NOT NULL, cod_limit_paise bigint NOT NULL DEFAULT 0, is_active boolean NOT NULL DEFAULT true);

CREATE TABLE delivery.shipments (
  id uuid PRIMARY KEY, order_id uuid NOT NULL UNIQUE, provider text NOT NULL,   -- own | logistics
  agent_id uuid, zone text NOT NULL, delivery_date date NOT NULL, status text NOT NULL,
  otp_hash bytea, otp_attempts int NOT NULL DEFAULT 0, cod_amount_paise bigint NOT NULL DEFAULT 0,
  cod_collected_paise bigint, external_ref text, delivered_at timestamptz,
  created_at timestamptz NOT NULL, updated_at timestamptz NOT NULL);
CREATE INDEX ix_shipments_run ON delivery.shipments (delivery_date, agent_id, status);

-- Shared
CREATE TABLE shared.outbox (
  id uuid PRIMARY KEY, type text NOT NULL, payload jsonb NOT NULL,
  occurred_at timestamptz NOT NULL, dispatched_at timestamptz, attempts int NOT NULL DEFAULT 0);
CREATE INDEX ix_outbox_pending ON shared.outbox (occurred_at) WHERE dispatched_at IS NULL;

CREATE TABLE shared.audit_log (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, actor_id uuid, action text NOT NULL,
  entity text NOT NULL, entity_id text NOT NULL, before jsonb, after jsonb, ip inet, at timestamptz NOT NULL);
```

The remaining tables (materials, media, raw materials, bills of materials, production jobs, customers, addresses, consents, reviews, pages, notifications) follow the HLD data model with the same conventions. Personal fields (`phone_e164`, `email`, `shipping_address`) are encrypted at rest by Azure, and staff can only see them through role-checked screens.

## B5. API endpoints

All routes sit under `https://api.<domain>/v1`, return JSON, and publish one OpenAPI document that the storefront generates its types from. Staff actions run inside the Blazor admin and call module services directly, so they are not public HTTP routes.

| Method and route | Auth | Purpose |
|---|---|---|
| `GET /catalog/products?type&ornament&colour&price&occasion&sort&page` | Public | Product list for shop and collections |
| `GET /catalog/products/{slug}` | Public | Product with variants, materials, media |
| `GET /catalog/variants/{id}/availability?pincode` | Public | Stock, made-to-order lead time, delivery date and charge |
| `GET /catalog/collections/{slug}`, `GET /search?q` | Public | Collection page, full-text search |
| `GET /delivery/pincodes/{pincode}` | Public | Served or not, city and state, days, charge, COD limit |
| `POST /cart`, `GET /cart`, `PUT /cart/lines/{variantId}`, `DELETE /cart/lines/{variantId}` | Cart cookie | Create and change the bag |
| `POST /cart/code` | Cart cookie | Apply a discount code |
| `POST /checkout/orders` | Cart cookie; `Idempotency-Key` header required | Validate, price, reserve stock, create our order and the Razorpay order |
| `POST /checkout/orders/{number}/confirm` | Cart cookie | Verify the Razorpay signature and mark the order Paid |
| `GET /orders/{number}/status` | Cart cookie or customer | Poll used by the Thank you page |
| `POST /orders/track` | Public, rate limited | Order number + phone → timeline |
| `POST /auth/otp/request`, `POST /auth/otp/verify` | Public, rate limited | Passwordless sign-in |
| `POST /auth/refresh`, `POST /auth/logout` | Refresh token | Rotate or end the session |
| `GET /me`, `GET /me/orders`, `GET /me/orders/{number}` | Customer | Account and order history |
| `GET/POST/PUT/DELETE /me/addresses`, `/me/wishlist`, `/me/occasions` | Customer | Saved data |
| `POST /me/orders/{number}/repair-requests` | Customer | Repair or restringing request |
| `POST /me/data-export`, `DELETE /me` | Customer + fresh OTP | DPDP rights: export and erase |
| `POST /notify/back-in-stock`, `POST /notify/pincode` | Public, rate limited | "Tell me when" sign-ups |
| `POST /webhooks/razorpay` | Razorpay signature | Payment and refund events |
| `POST /webhooks/logistics` (later) | HMAC signature | Shipment status from our logistics system |
| `GET /health/live`, `GET /health/ready` | Internal | Container Apps probes |

**Conventions:** amounts are integer paise with a currency code; dates are ISO 8601 in UTC and shown in IST by the storefront; list endpoints use cursor paging (`?after=`); errors are RFC 9457 problem details with a stable `code` field (`out_of_stock`, `pincode_not_served`, `price_changed`); every response carries a `traceId`.

## B6. Authentication and authorization

Customers sign in with a one-time code to their phone (or email), with no password to leak; staff sign in with a password plus an authenticator app. ASP.NET Core Identity stores both.

### Customer OTP flow

1. `POST /auth/otp/request {phone}`: normalise to E.164 (+91), create a 6-digit code with `RandomNumberGenerator`, store only its HMAC-SHA256 hash with a 5-minute expiry, and send it by SMS through a DLT-registered template. The response is the same whether or not the number has an account.
2. `POST /auth/otp/verify {phone, code}`: compare hashes in constant time; at most 5 tries per code, then the code is void. On success, create the customer if new and issue tokens.
3. **Access token:** JWT, 15 minutes, signed ES256 with a key held in Key Vault; claims are user id, role, and session id only, never phone or email.
4. **Refresh token:** 256 random bits, stored hashed, valid 30 days, rotated on every use. If an old refresh token is ever presented again, the whole session family is revoked (stolen-token detection).
5. The storefront's `/bff` keeps both tokens in httpOnly cookies (A9), so the browser never reads them.

### Limits (ASP.NET Core rate limiter, plus Front Door WAF in front)

| Endpoint | Limit |
|---|---|
| OTP request | 3 per phone per 10 minutes; 10 per IP per hour |
| OTP verify | 5 attempts per code; 20 per IP per hour |
| Track order | 10 per IP per hour |
| Checkout create | 10 per cart per hour |
| Everything else (anonymous) | 120 per IP per minute |

### Staff

- Password (12+ characters, checked against breached-password lists) plus TOTP second factor, mandatory; lockout after 5 failures for 15 minutes.
- Cookie authentication on the `admin.` host only, `__Host-` cookie, 30-minute idle timeout, re-authentication for refunds and data deletion.

### Authorization policies

| Role | Can |
|---|---|
| Customer | Own account, own orders (resource check: `order.CustomerId == user`) |
| Owner | Everything, including staff, refunds, reports, data export and deletion |
| Maker | Production board, inventory, product drafts (cannot publish prices) |
| Fulfillment | Orders, packing, delivery assignment |
| Delivery | Own delivery run only: addresses for that day, OTP entry, cash collected |
| Support | Orders and customers read-only, resend messages, create repair requests |

Delivery staff see a customer's address and phone only for shipments assigned to them on that day.

## B7. Checkout and payments

An order becomes Paid only after the API has checked Razorpay's signature with our secret, whichever arrives first: the shopper's browser callback or Razorpay's webhook. Both paths run the same idempotent step, so an order is marked Paid exactly once.

*An order is marked paid only after the API checks the signature; the webhook is the backup.*

```mermaid
sequenceDiagram
    participant B as Browser
    participant S as Storefront
    participant A as API
    participant R as Razorpay
    participant D as PostgreSQL
    B->>S: Tap Pay ₹2,450
    S->>A: POST /checkout/orders
    A->>D: Order + reserve stock
    A->>R: Create order
    R-->>A: order_id
    A-->>S: order_id, key id
    S-->>B: Open checkout
    B->>R: Shopper pays by UPI
    R-->>B: id + signature
    B->>S: Confirm
    S->>A: POST …/confirm
    A->>A: Verify HMAC
    A->>R: Fetch payment
    R-->>A: captured, amount
    A->>D: MarkPaid + outbox
    A-->>S: Paid
    S-->>B: Thank you page
    Note over B,D: Same job if the browser closes first:
    R->>A: Webhook, signed
    A->>D: Store event, dedupe
    A->>D: MarkPaid: no-op if paid
```

### Create the order (`POST /checkout/orders`)

1. Load the cart, re-price every line from the database, check the pincode zone, compute delivery charge, tax, and total.
2. In one transaction: insert the order (status `PendingPayment`), reserve stock with the conditional update (B3), insert a reservation expiring in 30 minutes.
3. Call Razorpay `POST https://api.razorpay.com/v1/orders` (basic auth with key id and key secret from Key Vault) with `amount` in paise, `currency: "INR"`, `receipt` = our order number, and our order id in `notes`. Store the Razorpay `order_id` in `payments.payments`.
4. Return our order number, Razorpay `order_id`, amount, and key id. A repeat call with the same `Idempotency-Key` returns the same answer.

### Confirm from the browser (`POST /checkout/orders/{number}/confirm`)

```csharp
static bool IsValidPaymentSignature(string orderId, string paymentId, string signature, byte[] keySecret)
{
    var expected = HMACSHA256.HashData(keySecret, Encoding.UTF8.GetBytes($"{orderId}|{paymentId}"));
    var given = Convert.FromHexString(signature);   // reject if not valid hex
    return CryptographicOperations.FixedTimeEquals(expected, given);
}
```

After the signature passes, the API also fetches the payment from Razorpay and checks that its status is captured and its amount and order id match ours, then runs `MarkPaid`.

### Webhook (`POST /webhooks/razorpay`)

1. Read the **raw** request body before any JSON parsing; compute HMAC-SHA256 with the **webhook secret** (a different secret from the API key secret); compare with the `X-Razorpay-Signature` header in constant time. Mismatch → `400`, logged.
2. Insert into `payments.webhook_events` with a dedupe key (Razorpay's event id, or payment id + event type); a duplicate is acknowledged with `200` and skipped.
3. Return `200` at once; a Hangfire job processes the event: `payment.captured` or `order.paid` → `MarkPaid`; `payment.failed` → record the reason; `refund.processed` → mark the refund done.

**MarkPaid** is one guarded update, `UPDATE orders.orders SET status = 'Paid' … WHERE id = @id AND status = 'PendingPayment'`, followed in the same transaction by converting the reservation into a stock deduction and writing the `OrderPaid` outbox event (which starts production or packing and sends the confirmation). If 0 rows change, it was already paid.

### Safety nets

- Every 10 minutes a job asks Razorpay about orders still pending after 10 minutes, so a lost webhook cannot strand a paid order.
- Reservations expire after 30 minutes; the stock returns and the order becomes `Expired`.
- Refunds go through `POST /v1/payments/{id}/refund`, only from the admin by Owner, and are logged in the audit log.
- Payments are set to auto-capture in the Razorpay dashboard.

### Stripe later (international)

Payments depends on one interface, so Stripe is a new adapter, not a rewrite:

```csharp
public interface IPaymentProvider
{
    string Name { get; }                                                     // "razorpay" | "stripe"
    Task<ProviderOrder> CreateAsync(Order order, CancellationToken ct);
    Task<bool> VerifyClientResultAsync(ClientPaymentResult result, CancellationToken ct);
    Task<WebhookEvent?> ParseWebhookAsync(HttpRequest request, CancellationToken ct);   // verifies the signature
    Task<RefundResult> RefundAsync(Payment payment, long amountPaise, CancellationToken ct);
}
```

The Stripe adapter will use Stripe Checkout Sessions and verify the `Stripe-Signature` header with the Stripe.net library. Checkout picks the provider by shipping country: India → Razorpay, elsewhere → Stripe.

## B8. Order states and the delivery module

An order moves only along the transitions below; each move is one guarded `UPDATE … WHERE status = @expected`, writes an outbox event, and appears on the customer's tracking timeline.

| From | To | Trigger | Who |
|---|---|---|---|
| — | PendingPayment | Online checkout created | Shopper |
| — | Confirmed | Cash-on-delivery checkout with verified phone | Shopper |
| PendingPayment | Paid | Signature verified (browser or webhook) | System |
| PendingPayment | Expired | 30 minutes without payment; stock released | System |
| Paid, Confirmed | InProduction | Order has made-to-order lines | System |
| InProduction | ReadyToPack | Every production job passes quality check | Maker |
| Paid, Confirmed, ReadyToPack | Packed | Packed and checked against the materials snapshot | Fulfillment |
| Packed | OutForDelivery | Delivery run started; delivery OTP sent to the customer | Delivery |
| OutForDelivery | Delivered | Correct OTP entered (and cash recorded for COD) | Delivery |
| OutForDelivery | DeliveryFailed | Customer unavailable, wrong address, refused; reason required | Delivery |
| DeliveryFailed | OutForDelivery | Rescheduled to a new date | Fulfillment |
| Paid, Confirmed, Packed | Cancelled | Before dispatch; refund started for online payments | Owner, Support |
| Delivered | ReturnRequested → Refunded | Return accepted under policy | Owner |

### Delivery module

- **Zones:** `delivery.zones` lists every served pincode with its days, charge, and COD limit; checkout refuses other pincodes.
- **Runs:** Fulfillment assigns packed orders to a delivery person for a date; the person's "My deliveries" screen shows that day's run in route order set by staff.
- **Delivery OTP:** a 4-digit code is generated when the run starts, sent by SMS and WhatsApp, and stored only as a hash. Three wrong entries lock the shipment; an Owner can override with a written reason, which goes to the audit log.
- **Cash on delivery:** the delivery person records the amount collected; the day's cash report per person must match before the run is closed.

### Ready for our own logistics system

```csharp
public interface IDeliveryProvider
{
    string Name { get; }                                                         // "own" | "logistics"
    Task<ServiceabilityResult> CheckAsync(string pincode, CancellationToken ct);
    Task<ShipmentRef> CreateAsync(Shipment shipment, CancellationToken ct);
    Task CancelAsync(ShipmentRef reference, CancellationToken ct);
    Task<ShipmentStatus?> ParseWebhookAsync(HttpRequest request, CancellationToken ct);   // verifies HMAC
}
```

`OwnDeliveryProvider` implements it today using the zones table and the admin screens. When the logistics system is ready, `LogisticsApiProvider` implements the same interface over its API; `delivery.zones` gains a `provider` column so pincodes can move to it one area at a time.

## B9. Background jobs and notifications

Hangfire runs every job against the same PostgreSQL database, so jobs survive restarts and are retried automatically; each job is idempotent so a retry never sends a message twice.

| Job | Schedule | What it does |
|---|---|---|
| Outbox dispatcher | Every 10 seconds | Delivers pending `shared.outbox` events to their handlers; up to 10 attempts with back-off, then alerts |
| Process webhook event | On arrival | Handles stored Razorpay events (B7) |
| Payment reconciliation | Every 10 minutes | Checks orders pending for 10+ minutes with Razorpay |
| Release expired reservations | Every 5 minutes | Expires unpaid orders after 30 minutes and frees stock |
| Send notification | On event | Renders a template and sends it through the right channel |
| Abandoned bag reminder | Hourly | One WhatsApp or email 4 hours after a bag is left, only with marketing consent |
| Back-in-stock and pincode alerts | On stock or zone change | Messages people who asked |
| Occasion reminders | Daily 09:00 IST | 7 days before a saved date, with consent |
| Review request | Daily | 10 days after delivery |
| Low stock report | Daily 08:00 IST | Finished stock and raw materials under reorder point, to the Owner |
| Data retention | Weekly | Deletes expired OTPs, sessions, old webhook payloads (after 180 days) |

### Messages and channels

| Event | SMS | WhatsApp | Email |
|---|---|---|---|
| Sign-in code | Yes | — | If signing in by email |
| Order confirmed | — | If opted in | Yes (if email given) |
| Being made (made to order) | — | If opted in | Yes |
| Out for delivery + delivery OTP | Yes | If opted in | — |
| Delivered, care guide | — | If opted in | Yes |
| Refund processed | Yes | If opted in | Yes |

SMS goes through an Indian provider (MSG91 or Gupshup) using templates registered on the DLT platform, which Indian carriers require for business SMS. Email goes through Azure Communication Services from a verified domain with SPF, DKIM, and DMARC. WhatsApp uses pre-approved templates through Gupshup or Interakt. Every message is logged in `notifications.messages` with its provider status; consent is checked at send time, not at sign-up.

## B10. Security controls

Security is layered so that no single mistake exposes customer data or money: the network hides the database, identities replace passwords, and every request is checked again inside the API.

| Layer | Control |
|---|---|
| Edge | Front Door Standard with WAF custom rules: rate limits on auth, track, and checkout; block non-India traffic to `admin.`; TLS 1.2+ only; HTTP → HTTPS redirect |
| Network | Container Apps environment and PostgreSQL in one virtual network; the database has private access only; Container Apps accept traffic only from Front Door (checked by the `X-Azure-FDID` header) |
| Identity | User-assigned managed identities for PostgreSQL, Key Vault, Blob, and Container Registry; no connection-string passwords or storage keys; GitHub deploys through OpenID Connect federation, so no Azure secret is stored in GitHub |
| Secrets | Key Vault holds the Razorpay key secret and webhook secret, the JWT signing key, the revalidate HMAC secret, and SMS and WhatsApp API keys; access by RBAC, soft delete and purge protection on |
| Data protection | ASP.NET Core Data Protection keys stored in Blob and wrapped by a Key Vault key, shared by all replicas |
| Input | FluentValidation on every request body; EF Core parameterised queries only (no string-built SQL); upload checks on images (type sniffing, 10 MB limit, re-encoded on save) |
| Output | Problem details without stack traces in production; security headers on API and admin (HSTS, nosniff, `frame-ancestors 'none'`) |
| Payments | Hosted checkout (PCI DSS SAQ A); signatures verified with constant-time comparison; amounts re-checked with Razorpay before marking paid |
| Privacy (DPDP Act) | Consent records per purpose (orders, WhatsApp updates, marketing); export and erase endpoints; personal data kept only as long as tax rules require; no personal data in logs |
| Audit | Every staff write recorded in `shared.audit_log` with before and after values, actor, and IP; refunds and overrides need a reason |
| Supply chain | Dependabot, `dotnet list package --vulnerable` in CI, container images scanned with Trivy in CI, base image `mcr.microsoft.com/dotnet/aspnet:10.0` rebuilt weekly |
| Testing | OWASP ZAP baseline scan against staging in CI; yearly external penetration test before festival season |

## B11. Configuration, environments, and deployment

Everything on Azure is created from Bicep files in the repo, and every release goes the same way: build once, test on staging, migrate the database with a job, then shift traffic to the new revision.

### Configuration

| Setting | Development | Azure |
|---|---|---|
| `ConnectionStrings:Db` | User secrets (with password) | App setting, no password (B3) |
| `AZURE_CLIENT_ID` | — | App identity's client id |
| `KeyVault:Uri` | — | App setting; secrets load at start-up |
| `Razorpay:KeyId` | Test key id | Live key id (staging keeps test) |
| `Razorpay:KeySecret`, `Razorpay:WebhookSecret` | User secrets | Key Vault |
| `Jwt:SigningKey` | Generated locally | Key Vault key |
| `Storefront:RevalidateSecret` | User secrets | Key Vault |
| `Hosts:Api`, `Hosts:Admin` | `localhost` ports | `api.<domain>`, `admin.<domain>` |

**Environments:** Development (local Docker), Staging, Production. Staging and Production each have their own resource group, Container Apps environment, database, Key Vault, and Razorpay keys (staging always in test mode).

### Azure resources per environment (Bicep)

- Virtual network with subnets for Container Apps and PostgreSQL
- Container Apps environment + apps `storefront` and `server` + job `db-migrate`
- PostgreSQL Flexible Server, database `beadstore`, Entra admin group
- Key Vault, Storage account (photos, data-protection keys), Container Registry
- Front Door Standard with routes for `www.`, `api.`, `admin.` and a WAF policy
- Communication Services (email) with a verified domain
- Log Analytics workspace + Application Insights, alert rules
- Managed identities `id-beadstore-app`, `id-beadstore-migrator` and their role assignments

### Release pipeline (GitHub Actions)

1. On pull request: build, unit and integration tests (Testcontainers), architecture tests, vulnerable-package check, Trivy scan.
2. On merge to `main`: build the `server` and `storefront` images once, tag with the commit SHA, push to Container Registry; build EF migration bundles.
3. Deploy to Staging: `az deployment group create` for Bicep, run `db-migrate` job, create new revisions with 0% traffic, smoke-test, then 100%.
4. Run Playwright end-to-end tests (A13) and the ZAP scan against Staging.
5. Manual approval, then the same images and bundles to Production in the same order. Rollback = send traffic back to the previous revision; migrations are written to be backward-compatible for one release.

GitHub signs in to Azure with OpenID Connect federated credentials scoped to each environment; no long-lived secret is stored in GitHub.

## B12. Observability, error handling, testing

Every request carries one trace id from the storefront through the API to the database and Razorpay, so any customer complaint can be followed end to end in Application Insights.

### Observability

- Serilog writes structured JSON logs; OpenTelemetry sends traces and metrics to Application Insights. Phone numbers, emails, addresses, OTPs, and tokens are never logged; a destructuring policy masks them if they slip in.
- Custom metrics: orders placed, payment success rate, webhook lag, outbox backlog, reservation expiries, delivery success rate.

| Alert | Fires when | Goes to |
|---|---|---|
| Checkout failures | > 5% of checkout calls fail in 15 minutes | Owner + developer (email, SMS) |
| Payment confirmations stuck | Any order pending > 20 minutes with a captured payment at Razorpay | Developer |
| Webhook signature failures | > 3 in 10 minutes | Developer |
| Outbox backlog | > 100 undispatched events or oldest > 5 minutes | Developer |
| API errors | 5xx rate > 1% for 10 minutes | Developer |
| Database | CPU > 80% for 15 minutes, storage > 80% | Developer |

### Error handling

- Expected failures (out of stock, pincode not served, price changed, invalid OTP) are `Result` errors mapped to `4xx` problem details with a stable `code` the storefront turns into the copy in A11.
- Unexpected exceptions are caught by one handler, logged with the trace id, and returned as a plain `500` problem details with the trace id only.
- Outbound calls (Razorpay, SMS, WhatsApp) use `Microsoft.Extensions.Http.Resilience`: 10-second timeout, 3 retries with jitter for safe calls, and a circuit breaker; payment creation is never blindly retried without the idempotent receipt.

### Testing

| Layer | Tool | Covers |
|---|---|---|
| Unit | xUnit + Shouldly | Pricing, tax, delivery charge, order state transitions, signature checks |
| Integration | `WebApplicationFactory` + Testcontainers PostgreSQL 17 | Real migrations, checkout transaction, concurrent stock reservation (two buyers, one piece), webhook dedupe |
| Contract | Snapshot of the OpenAPI document | Breaking API changes caught before the storefront breaks |
| Architecture | NetArchTest | Modules reference only each other's `Contracts` |
| End to end | Playwright suite from A13 on staging | Full purchase with Razorpay test mode |
| Security | OWASP ZAP baseline, dependency checks | Common web vulnerabilities |
| Load | k6 against staging before festival sales | 50 checkouts per minute and 500 product views per minute without errors |

---

## Sources

- Download .NET 10.0 (SDK 10.0.403, winget and install script)
- Node.js release status (24 LTS, 26 upcoming LTS)
- Next.js blog: 16.4 release and security releases
- Azure PostgreSQL Flexible Server supported versions
- Connect with managed identity to Azure PostgreSQL (`pgaadauth_create_principal`)
- Azure PostgreSQL, Entra ID authentication and .NET (`UsePeriodicPasswordProvider`)
- Npgsql.EntityFrameworkCore.PostgreSQL on NuGet
- Razorpay: payment signature vs webhook signature
- Razorpay webhooks: events and best practices
- Razorpay test integration
- Stripe: accept international payments from India
