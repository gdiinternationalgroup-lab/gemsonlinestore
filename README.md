# GDI Gems & Jewellery Online Store Sri Lanka

React + Three.js showroom. Run `npm install`, `npm run dev` (port 5173), `npm run build`, or `npm test`.

## Edit products in one place

Edit **`src/data/products.json`**. Put the original photo in **`public/images/products/`** and add one product entry. There is no separate list of product hotspots to update.

- `id`: unique stable ID, e.g. `11-new-gem`.
- `name`: visible product label.
- `hall`: `gems` or `jewellery`.
- `image`: `/images/products/your-file.webp` (displayed with `object-fit: contain`).
- `caratWeight`, `priceLkr`, `certificate`: `null` displays **Placeholder — not set**. Enter a number for `priceLkr` when confirmed; do not include commas or a currency prefix.
- Gems: `gemType`, `colour`, `cut`, `origin`.
- Jewellery: `itemType`, `mainGem`, `metal`, `size`.
- Optional `imageNote`: identification / disclosure note shown with details.
- Optional `anchor: {"u": 0.4, "v": 0.65}`: image-relative counter location (0–1) if custom placement is wanted. Otherwise a preset counter location is assigned automatically.

Entries are ordered within each hall in groups of five. The first five fill bay 1, the next five fill bay 2, etc. At least three bays are presented per hall with unfilled slots reserved. Bay counts expand automatically. `src/catalog-core.js` controls bay capacity and original counter anchors.

**Spatial limitation:** the original showcase panorama is reused for the display bays. The app does not claim these are newly photographed rooms. New, physically wider halls / longer counters require new supplied panoramas or a separate 3D room model. The uploaded wall panoramas, front scene, and showcase images have not been edited.

## Product imagery and 3D limitation

The product viewer is explicitly a **single-photo interactive tilt / zoom preview**, not a 360° product model. Drag provides subtle perspective tilt with inertia; idle motion and a viewer-rim glint respect reduced-motion preferences. No side or rear views are invented. A true rotatable product needs multi-angle photos or a GLB/glTF model. No facet sparkle is painted onto the user's photos. At default zoom, the entire uploaded image is shown; zoom intentionally magnifies the viewport without modifying its source file.

Ten of the fourteen supplied product files are mapped by visible subject. The four additional loose-stone photos are not published as products. The requested Cat's Eye label is retained, but its supplied star-patterned blue-stone photo has an identification warning in the catalogue and details. Confirm this assignment before launch. All specifications remain draft, including origin as provided by the shop owner, and must be verified before sale.

## WhatsApp and enquiry cart

Set top-level `whatsappNumber` in `src/data/products.json` to the shop's international number, digits only. **No shop number has been provided.** Until configured, the button opens a generic WhatsApp contact chooser with a prefilled product enquiry and a visible note explains this. No message is sent automatically.

The cart is a local enquiry list, stored under `gdi-enquiry-cart` in browser local storage. It stores product IDs and quantities only, caps quantities at 99, validates restored IDs, and contains no checkout, billing, orders, payment collection or confirmed stock reservation. Unknown or malformed stored entries are ignored. Product close preserves the existing showcase camera angle; browsing product photos never replaces a panorama.

## Guide

The GUIDE opens a responsive, keyboard-accessible route map. It links directly to Building Front, Entrance, both wall stops in each hall, and each hall's showcase. Red indicates the current place. Dialogs trap keyboard focus, close with Escape, and return focus where available. Desktop and mobile screenshots are in `previews/`.

## Node-based walking tour

`src/walking.js` is the editable route graph: E1–E3, G1–G5 and J1–J5,
plus left/right showcase stops in both halls (17 indoor stops total).
`src/TourViewer.jsx` renders world-anchored floor dots and transitions between
nodes with a panorama cross-dissolve, camera push and angle/FOV interpolation.
Reduced-motion preferences shorten transitions. GUIDE exposes every stop;
breadcrumbs show visited locations and Back retraces one visited node.
Product hotspots are available only after approaching a shelf; the row itself
has approach hotspots instead. Existing catalogue, hall-only product navigation,
details, editable specifications and local enquiry cart are preserved.

**Imagery limitation:** stops reuse the supplied panoramas with calibrated
angles/zoom. This is simulated walking, not newly captured viewpoints or real
translational parallax. The original image files are unchanged. E3's two hall
choices are navigation markers, not newly drawn physical doorways.

`previews/walk-g2-to-g4.gif` shows the browser-rendered G2 → G3 → G4 route.
Entrance and Gems desktop/mobile screenshots use the `walking-` prefix.
Run `npm test` for catalogue and walking-graph checks; `npm run build` builds
production assets.

## Home hero (December 2026)

The home is now a responsive image-led page in `src/Building.jsx` and
`src/home.css`, not the former exterior sphere. The two owner-supplied files in
`public/images/home/` are exact byte copies: portrait phone (1152×2048) and wide
landscape/tablet (2048×1152). `<picture>` switches the source for portrait
screens up to 900px. Images retain their intrinsic ratio and full width, with
ash space to complete the viewport. The old `building.webp` hero was removed.

A transparent, keyboard-accessible button is positioned by percentages over
the red button in each image and enters E1. Sparkles, flag/atrium glow and the
button pulse are CSS overlays; the gentle whole-artwork breathing animation
never enlarges past its container or crops an edge. All effects respect reduced
motion. Five scroll sections follow: Academy, Services, Featured Collection,
Why GDI and Contact. No unconfirmed phone/address or academy credentials are
invented. The existing interior navigation and product data remain unchanged;
only the interior brand's CSS black image background was removed and the name
made bold, as requested.

## GitHub Pages deployment

`.github/workflows/pages.yml` builds and deploys the current Arena branch using
GitHub Actions. In repository Settings → Pages, select **GitHub Actions** as the
source. The `github-pages` environment must allow deployment from
`arena/3292cd23-gemsonlinestore`. The connection needs Pages and Actions access.

`GITHUB_PAGES=true npm run build` sets Vite's base to `/gemsonlinestore/`.
`src/asset-url.js` applies that base to runtime panorama, hero, logo and product
URLs; local development retains `/`. Navigation uses component state and hash
anchors, not server-side paths, so refreshing the published root/hash URLs
loads the app without a rewrite rule. Refresh starts at the home hero.
Expected URL after a successful deployment:
https://gdiinternationalgroup-lab.github.io/gemsonlinestore/
