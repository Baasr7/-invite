# Suhana and Sakeer · Nikkah invitation

## Run and deploy

Use Node.js 24 or later. There are no npm dependencies or build steps. Run `npm start` from this folder and visit `http://localhost:3000/wedding-invitation`. The root route serves the same invitation.

For guests, deploy this folder on a Node host with HTTPS and a persistent disk. Set `SITE_URL` to the public HTTPS origin and `RSVP_DB` to an absolute path on the disk, such as `/data/replies.sqlite`. Set `PORT` if the host assigns one. Start with `npm start`. Run one service instance with that disk. SQLite needs write access to its parent directory. Keep the database outside any public file directory. Back it up regularly. Static-only hosting requires a separate RSVP service and pre-rendering the invitation. The included server handles both.

Visit the deployed page, check its Google Maps destination, test a reply and preview the production URL in WhatsApp before sending it to guests. Search indexing is off by default. Hosting a public link makes the family details available to visitors with the link.

## Edit the invitation

- `weddingConfig.mjs` holds all names, family details, event and venue lists, copy, contacts, sharing metadata, RSVP options and motion settings. Restart the server after changes. Dates must be ISO timestamps with an explicit UTC offset. The primary ceremony drives the cover and countdown. Event dates print in Asia/Kolkata.
- `static/style.css` holds the cream, rose and mauve palette, type scales, spacing and stationery composition. Waterfall supplies the handwritten names and Cormorant Garamond supplies the serif type. Both are served locally. Licences are in `static/fonts/`.
- `render.mjs` generates the eight semantic sections and social metadata on the server. The primary information, Arabic blessing and directions are readable before JavaScript runs.
- `static/app.js` enhances opening, countdown and RSVP. `static/genie.js` handles motion independently of the wedding data.
- The families' formal invitation and thank-you text are editable proof wording. The initials serve as the monogram. Fill `contacts` with approved international numbers to display call and WhatsApp actions. Fill the venue’s optional `mapsUrl` with a verified pin or directions URL when available. The default link uses the supplied venue name and address.
- The 1200 × 630 sharing image is a rendering of the invitation design. Replace `static/invitation.jpg` when the artwork or personal details change. `sharing.canonicalUrl` may override the canonical address. Set `SITE_URL` at deployment to make the image URL absolute for crawlers.
- The family’s typed details govern spelling where the visual reference differs. The reference guides the calligraphy, formal capitals, floral separator and watercolor treatment.

## Garden, blossoms and music

The illustrated arch, garden, watercolor branch and hinged gates are styled in `static/garden.css`. The leaf artwork is in `static/gate-leaf.svg`. The closing dua and its English translation are editable in `weddingConfig.mjs`.

`static/atmosphere.js` creates five-petal cherry blossoms at taps, along finger drags and on pointer movement. Three ambient cherry blossoms drift slowly on phone screens and five on larger screens. Their starting positions are staggered at load. The flower control pauses the ambient drift while leaving touch and scroll interactions available. Background tabs and reduced-motion preferences suspend the drifting flowers. Native scrolling sends small clusters of flowers and loose petals from the page edges. Each animation removes its elements on completion. Limits of 12 flowers on narrow screens and 18 on larger screens bound the animation work. Reduced-motion settings disable particle generation.

The Play music control loads an original 45-second instrumental with harp, flute and strings. Playback begins on a guest's tap, loops softly, and pauses from the same control. To change the piece, replace `static/wedding-music.mp3` with your licensed recording. The server supports audio byte ranges, including mobile media requests.

## RSVP records

The browser sends a validated guest name, attendance, accompanying guest count and ceremony selection to `POST /api/rsvp`. The server validates again and commits a row to SQLite before confirming. Retries with the same random token and content are idempotent. Conflicting content on an already saved token receives a conflict response. A successful receipt survives refresh in the current tab. Separate devices or tabs can still submit separate replies.

To read the guest list on the server, use the SQLite CLI:
```sh
sqlite3 -header -csv /data/replies.sqlite 'SELECT guest,attendance,guests,events,received_at FROM replies ORDER BY received_at;'
```
There is no public guest-list endpoint. The local default database path is `data/replies.sqlite`. For another database service, keep privileged credentials server-side and return `{"stored":true}` only after durable storage. Serve the invitation over HTTPS in production.

## Motion and accessibility

Tapping the central seal swings the two illustrated gates inward from their outer hinges. The Bismillah appears through the arch before the page moves to the invitation. Scroll, the skip link and reduced-motion preferences bypass the sequence. Keyboard activation jumps directly to the blessing. Skip opening scrolls smoothly to the invitation and cancels any pending gate transition. Reduced motion keeps the handoff instant. On first entry, each chapter rises 16 pixels and fades in over 680 milliseconds. The bride and groom each have their own reveal. Reading groups stay visible on return visits within the page. Native document scrolling works from the beginning.

The Genie effect reconstructs the paper silhouette and two inset rules from corresponding horizontal mesh rows. A smooth Gaussian pinch varies by row and shifts toward the leading end with scroll direction. The SVG layer was selected because these panels contain only paper and fine rules. Live text and controls remain in the DOM. No raster snapshots or animation libraries are required.

A passive native scroll listener wakes a requestAnimationFrame loop. Pixel displacement divided by elapsed time yields signed speed. An exponential filter damps noise, a clamp bounds the target, and a damped spring with time-based substeps returns toward zero. Adjust intensity, curvature, origin, directional influence, stiffness, damping, mass, recoveryMs, maximumPinch, velocitySensitivity and mobileIntensityMultiplier in genieScroll. Defaults are in static/genie.js.

IntersectionObserver limits drawing to visible panels. Phone viewports use fewer rows and lower intensity. The loop sleeps after recovery, suspends in hidden tabs and disables motion on repeatedly slow frames. Reduced motion and unavailable SVG animation support leave the server-rendered paper shape intact.

Design review applied design-taste-frontend for composition and spacing, emil-design-eng and choreograph for focus, interruption and sequencing, and review-animations and animation-performance for final interaction review. The family’s reference determined the colors, type and eight-section order. Commercial preset layouts, photography, navigation and additional motion sequences were omitted.

The structural and motion references were studied for ideas. All interaction code is original.

## Verification

The garden revision was tested in Chromium and WebKit for gate movement, focus transfer to the Bismillah, music play/pause, blossom cleanup, reduced-motion behavior, Arabic rendering and the final blessing. Emulated touch sequences also verified that flowers originate along the drag path in Chromium.

Chromium layout checks covered 320, 360, 390, 430, 768, 1024 and 1440 CSS pixels. The review included rendered mobile and desktop screenshots, unclipped full names and Arabic, keyboard opening, repeated activation, skipping, simulated native touch and wheel scrolling, reduced motion, the Kolkata ceremony boundary, expired countdown, RSVP field visibility, network failure and retry, and stored acceptance and decline. Sixteen simultaneous submissions using one token created one row in an isolated test database.

A second WebKit pass at 320, 390, 768 and 1440 verified layout, font loading, the invitation opening, scroll deformation, spring recovery and attendance controls. These were browser-engine tests. Physical iPhone, Android and trackpad checks remain pending. The directions URL contains the supplied destination. Google Maps rate-limited the automated lookup, so the exact arrival pin remains unverified.

Waterfall was chosen by comparing twelve script samples. The full names retain natural letter spacing for connected strokes, with responsive sizing, a compact line height and separate clearance for the small serif AND. The watercolor was adapted from the supplied card. The original typeface could not be confirmed from the image.
