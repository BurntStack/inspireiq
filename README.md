# Inspire Educational Institutions — React website

The website is built in React, with one responsive navbar shared across every page. The supplied reference pages, audit PDF, and Inspire print artwork inform the content and features.

## Run

```sh
npm install
npm run dev
```

Open **http://127.0.0.1:5500** and keep the terminal running. Start the React site with **`npm run dev`**, rather than Live Server or a Python static server, because Vite must compile the JSX and resolve package imports.

This workspace defaults new VS Code terminals to Command Prompt on Windows, so `npm run dev` works without PowerShell execution-policy changes. Open a new terminal after applying the workspace settings. Port 5500 is fixed: if another server is using it, stop that server and run `npm run dev` again.

```sh
npm run build       # Production files in dist/
npm run preview     # Preview the production build
npm test            # Browser tests; installed Chrome required
```

## Pages

- `/`: Homepage with three expandable highlights, subject shortcuts, and a latest-paper notice.
- `/why-inspire`: Teaching approach, reasons to choose Inspire, learning process, FAQs, posters, original print artwork, and promotional videos. Older `/about` links redirect here.
- `/classes`: Three class cards, board emblems, batch and weekly subject schedules, fee enquiries.
- `/study-materials`: Eight labeled practice PDFs plus published question papers, with board, class, subject, type, and search filters.
- `/results`: Approved student achievements with entered exam details, actual marks, and matching illustrated avatars; no fictional marks.
- `/reviews`: Approved feedback or sourced Google excerpts in a continuous carousel.
- `/gallery`: Inspire photos and admin uploads with a keyboard-accessible viewer.
- `/contact`: Enquiry form, phone/WhatsApp contact, address, exact Google Maps business pin.
- `/faq`: Frequently asked questions.
- `/admin`: Separate admin sign-in and content manager.

Old `.html` URLs redirect to their React routes. In-app navigation supports browser history.

## Source files

- `index.html`: Minimal Vite document that mounts the React app. Page content lives in JSX.
- `src/main.jsx`: React entry point for all routes.
- `src/App.jsx`: Routes, metadata, enquiry state, and shared layout.
- `src/components/`: Navbar/footer, dialog/form, reviews, and admin UI.
- `src/pages/`: React pages.
- `src/data/reference.json`: Content recovered from the supplied reference website.
- `src/data/reviews.json`: Attributed Google review snapshot.
- `style.css`: Existing homepage styling.
- `src/react.css`: React layouts, responsive styles, and local font declarations.
- `public/assets/`: Public photographs, posters, videos, and board credits.
- `public/materials/`: Practice PDFs recovered from this project's earlier reference material.
- `public/fonts/`: Locally hosted DM Sans and Outfit with licenses.

Update `public/assets/` for React public media. The CSS hero background uses `/assets/hero-reference.jpg`; uploaded desktop and mobile hero images override it. All 11 distinct print PDFs from the supplied ZIP are in `public/assets/posters/`.

## Google reviews

The public listing for **Inspire Educational Institutions (Tuition Centre)** was checked on **6 December 2026**: **4.9/5 from 123 reviews**. The site keeps four sourced excerpts as its fallback until the owner publishes more approved reviews through admin. The carousel supports up to fourteen distinct reviews, with owner-selected reviews ordered first.

Cards show short excerpts, original reviewer display names, ratings, dates, and individual source links. The rating and review count are a dated snapshot. Admin can update the rating, count, checked date, and review selection/order through **Website content**. Automatic Google updates require separate API credentials and integration: Place Details returns rating/count but only up to five reviews; Business Profile review listing requires authorized business access. No extra Google reviews should be invented to fill fourteen slots.

Cards move continuously in a loop with no visible scrollbar. The Pause button, keyboard focus, and touch stop autoplay. Reduced-motion preferences are respected.

## Enquiry form and leads

The contact form and enquiry popup validate each field and save submissions to the private Supabase `site_leads` table. Indian mobile numbers are normalized to `+91` E.164 format before saving. The admin can review leads on `/admin`, mark them as contacted or closed, and delete them. Visitors may submit leads but cannot read them. A WhatsApp link remains available, and the form only says a lead was saved after the database confirms it. If saving fails, the visitor can continue in WhatsApp and must press **Send** there.

The Classes page shows the current weekday and Saturday batch timetable plus the weekly subject plan. Enquiry dropdowns include those same schedule choices. Their values fit the existing Supabase lead columns, so this schedule update needs no database migration.

The enquiry popup appears after three seconds, once per browser visit. It avoids interrupting another dialog or someone completing a form.

Run the latest `supabase-setup.sql` in the project SQL Editor to create the `site_leads` table and its row level security policies. The optional `VITE_LEAD_ENDPOINT` is used only when Supabase is not configured.

## Supabase content manager

The local `.env.local` stays private. Production builds also include the browser-safe project URL and publishable key from `.env.production`; neither file contains a service-role key. This is a Vite React app, so browser configuration uses `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. You can override the production values in your deployment provider and rebuild there. `@supabase/supabase-js` and `@supabase/ssr` are installed; this client-rendered app uses `supabase-js` directly. The `@supabase/supabase-client-nextjs` shadcn block is for Next.js and does not fit this app.

To activate the admin account:

1. In the Supabase project, create an email/password user in **Authentication → Users** for `inspire@admin.com`. Set the password privately there; this repository does not store it.
2. Run [`supabase-setup.sql`](supabase-setup.sql) in the project SQL Editor. It grants that Auth user admin rights, creates `site_content`, `site_page_edits`, and `site_leads`, enables row level security, and creates the `site-media` storage bucket. Rerun the file after updates; it is safe to repeat. If the SQL is run before the user exists, run it again after creating the user.
3. Open `/admin` and sign in. The admin can review leads; edit or remove existing text and photos; add, edit, or delete paragraphs; and remove or restore whole page sections. Removed built-in content stays available through **Restore original**. The Page FAQs tab edits prefilled questions and answers and adds new FAQs to a selected page. The Website content tab also manages hero photos, up to five additional Why Inspire features, verified student totals, student testimonials and videos, owner-selected feedback, a manually checked Google rating snapshot, homepage highlights, question papers, posters, videos, and gallery photos.

Student achievements use separate Supabase fields for class, board, exam, year, marks obtained, and total marks. Run the latest SQL again before saving these new fields. Select the male or female illustration and confirm permission before publishing a student's name and result. The results page displays the 2013 legacy now; student strength and pass totals remain unpublished until verified numbers and periods are entered and published in admin.

The whole site, including the admin page, follows the device's light or dark appearance setting automatically.

The publishable key is safe for browser use; a service-role key must never be added to frontend files. Admin writes are enforced by database and storage policies, not by the React interface.

Owner-entered feedback is labeled **Shared by Inspire**, without invented Google provenance. Sourced Google reviews are maintained in `src/data/reviews.json`.

## Reference content

The supplied [reference website](https://inspire-tuition.vercel.app/about) informed the initial structure. Eight local practice PDFs remain clearly labeled as practice resources rather than official board papers. The live reference Study Materials page could not be reached from this workspace, so its current content was not independently verified. Fictional result scores have been removed. No teacher qualifications or actual student marks were invented.

Gallery photos retain their original source links in the viewer. Original posters and videos are preserved on Why Inspire. Board credits are in `public/assets/boards/SOURCES.txt`; font licenses are in `public/fonts/`.

## Deployment and verification

For a Vercel Git deployment, commit the source files, `package.json`, `package-lock.json`, `.env.production`, and `vercel.json`; Vercel installs dependencies and builds `dist/` itself. Do not commit `node_modules/`, `dist/`, or `.env.local`. Override the browser-safe Supabase values in Vercel project settings if they change, then redeploy. `vercel.json` configures the build and application route fallback. For a manual static deployment elsewhere, upload **`dist/`** after `npm run build`. `public/_redirects` supports Netlify. Other hosts should serve `index.html` for application routes and serve assets, fonts, and materials as static files.

Browser checks cover desktop/mobile routes, navigation/history, legacy links, class filtering, material filtering/preview/download, review attribution and scrolling, reduced motion, gallery controls, and WhatsApp handoff. Live Supabase writes and live lead delivery require backend setup and are not verified by these local checks.

Startup regression checks verify every route uses the single JSX entry point. Development responses disable caching, and a failed module load or React render shows a recovery message instead of an empty white page.

For the responsive and admin workflow checks in Chrome, Firefox and WebKit (Safari's engine), run these commands in PowerShell. Chrome must already be installed. Browser downloads stay in the ignored `.browser-cache` folder:

```powershell
$env:PLAYWRIGHT_BROWSERS_PATH = "$PWD\.browser-cache"
node node_modules/playwright/cli.js install firefox webkit
node node_modules/playwright/cli.js test --config=playwright.cross-browser.config.js
```

The viewport checks cover phones, tablets, laptops and landscape screens. Home keeps a full-screen hero; inner-page heroes leave space to reveal the next section. Heroes can grow on short screens to keep text readable. Admin tests simulate database and storage responses; they do not publish content or modify live enquiries. WebKit testing does not replace a final check on a physical iPhone or Mac.
