# CLAUDE.md

Project: website and Training Management Platform (LMS) for Crystal Entrepreneurship Centre, starting with the public site for the OAUSTECH Entrepreneurship, ICT, Digital Skills and Emerging Technologies Training Programme (26 weeks, Okitipupa, Ondo State).

Read these first:
- `docs/scope-v2.md`: the ten modules, exclusions and roles (student, tutor, admin, super_admin). Supersedes the module list in `features.md`.
- `docs/infra.md`: free-tier setup: `web/` (Next.js static export on Render) + `api/` (Express on Render), Supabase, email over SMTP (or Resend)
- `docs/auth.md`: auth and user management design (current phase)
- `docs/features.md`: original feature study, data model draft
- `docs/proposal.md`: original client proposal (kept as written; uses "learner" and "instructor")
- `content/landing-copy.md`: approved landing page copy

## Current phase

**Phase 2: Auth and user management** (`docs/auth.md`), on the `feat/auth` branch. Free services only. Phase 1 (the landing page) is done and must keep prerendering as static.

Terminology: use **student** and **tutor** in code, UI and docs, never "learner" or "instructor".

## Stack

- Next.js (App Router) + TypeScript (strict)
- Tailwind CSS with design tokens defined once (CSS variables plus Tailwind theme)
- `next/font` for fonts
- pnpm monorepo: `web/` (this Next.js site, `output: "export"`) and `api/` (Express + TypeScript). Supabase (Postgres, Auth, RLS) with migrations in `api/supabase/migrations`; email over SMTP from our own domain (Resend also supported). See `docs/infra.md`.
- The web app never holds the Supabase service role key; privileged work goes through the API.
- Package manager: pnpm
- No UI kit for the landing page. Hand-built components.

Suggested layout:
```
web/src/app/(marketing)/page.tsx      landing
web/src/app/(marketing)/layout.tsx
web/src/app/(platform)/...            admin, tutor, student, plus (auth) for login
api/src/...                           Express API
web/src/components/marketing/...      landing sections
web/src/components/ui/...             buttons, links, accordion
web/src/content/landing.ts            copy as typed data, pulled from content/landing-copy.md
web/src/lib/site.ts                   phone, form link, address, urls
```

## Content rules

- Use the copy in `content/landing-copy.md`. Do not invent claims, numbers, testimonials, partner logos or statistics.
- **No em dashes (—) anywhere**, in copy, alt text, metadata or code comments that render. Use a full stop, comma, colon or "to" (e.g. "Weeks 1 to 6" or the en dash range "1–6").
- No filler marketing phrases such as "unlock your potential", "in today's fast-paced world", "seamless", "cutting-edge", "elevate", "journey", "empower" unless they are already in the approved copy.
- No emoji in the UI.
- Keep the British spelling used in the copy (programme, organise, visualisation).
- Items the copy marks "to be confirmed" (dates, fees, certificates) must not be shown as facts. Hide them or show "Details to be announced".
- Phone: +234 703 203 8565 (make it a `tel:` link). Applications for this cohort are closed: the site's calls to action are Register as a student (`/register/`, for students already on the programme, primary in the hero and header) and Log in (`/login/`), both kept in `web/src/lib/site.ts`. Do not add Apply links. There is no account activation and the platform sends no email (client decision, November 2026): students register themselves at `/register/` (name, email, phone, sex, matric number or, for 100 Level students without one, registration number, department and level 100 to 500; active at once) or are imported by an admin, then log in with their email or matric number, and the matric number is also their first password; admins set tutor and admin passwords and reset any password from the Users page. Courses (meeting with the school management, 25 November 2026): in the platform UI the eight training areas are called **courses** (code and tables keep `programme`; the landing page still calls the whole training a programme). Every student takes every active course and is enrolled automatically; Entrepreneurship is the main course and is listed first (`programmes.sort_order` 0). Lectures hold on Wednesdays from 2 pm to 6 pm, and on Saturdays when needed (`web/src/lib/timetable.ts`). There is one course, Entrepreneurship and Innovation, whose outline holds the eight course names (ENT 101 to 108 for 100 Level, ENT 201 to 208 for 200 Level). The Phase I timetable (six virtual Wednesdays, client document of 30 November 2026) is data in `api/src/scripts/phase1-timetable.ts`; `pnpm schedule:phase1 --start YYYY-MM-DD --yes` schedules it once the Week 1 date is confirmed, and run again with only `--yes` it attaches tutor accounts (matched by name) to their classes. Each class shows its tutor or facilitator (`classes.facilitator`); tutor accounts are attached per class (`class_tutors`), which also adds them to the course, and only attached tutors get that class's push reminder.

## Design direction: sweet and neutral, not "AI template"

The feel: a well-made printed prospectus from a good university. Warm paper, calm ink, one soft accent. Editorial, quiet, confident.

### Do not use
- Gradient blobs, glowing orbs, floating circles, decorative rings or dotted circle patterns
- Purple, indigo or neon gradients, gradient text
- Glassmorphism, frosted cards, heavy drop shadows
- A grid of identical rounded cards each with an icon in a coloured circle on top
- Pill badges above every heading ("✨ New", "Why us")
- Big rounded-full buttons with arrow icons everywhere
- Stock "3 columns of features with icons" as the default answer to every section
- Fake dashboard screenshots, fake stats ("10k+ students")
- Lottie or bouncy animations, parallax, cursor effects

### Do use
- **Palette (starting point, tune if needed):**
  - `--paper` #F5F1E8 (page background)
  - `--paper-2` #ECE5D7 (alternate section background)
  - `--ink` #1F1D1A (text)
  - `--ink-muted` #5F5A51 (secondary text)
  - `--line` #D8D0C0 (hairline rules and borders)
  - `--accent` #A0573B (warm clay, for links, buttons, small highlights)
  - `--accent-soft` #E9D6C9
  - `--sage` #6E7B63 (sparing second accent, e.g. Phase Two)
- **Type:** a readable serif for headings (e.g. Newsreader or Source Serif 4) and a plain sans for body and UI (e.g. Public Sans or Instrument Sans). Large, well-spaced headings, comfortable body size (17 to 18px), max line length around 68ch.
- **Structure:** hairline rules (1px `--line`) to separate content, short kickers instead of section numbers (client removed the 01, 02... section tags), generous whitespace, left-aligned text, a clear grid. Asymmetry is fine.
- **Corners:** small radius (2 to 6px) or square. No pills except maybe tiny tags.
- **Imagery:** real photos only, with no visible captions or credit lines (alt text only; credits are kept in `web/public/images/CREDITS.md`). Until then use plain neutral placeholders with a caption like "Campus photo", not illustrations or AI images.
- **Motion:** subtle fade or rise on scroll at most, under 300ms, and off under `prefers-reduced-motion`.

### Landing page sections (in this order)
1. **Hero:** big serif headline "26 Weeks to Learn. Build. Innovate. Become an Entrepreneur.", short intro, Register as a student button with an "Already registered? Log in" link, and Enquire (phone), location line. The OAUSTECH main gate photo.
2. **About:** intro paragraphs on the left; on the right one numbered list of six benefits ("Why participate" and "What you can expect to gain" merged) and one line on who it is for. The auditorium photo under the intro.
3. **Programme structure:** a horizontal 26-week ruler/timeline, weeks 1 to 6 marked "Virtual" and 7 to 26 marked "Physical and practical at OAUSTECH". Stacks vertically on mobile. This is the visual centrepiece.
4. **Programme in pictures:** asymmetric grid of six photos (stock plus the campus gate).
5. **Training areas (8):** an index list (01 to 08) like a book's table of contents. Each row expands (accordion) to show its photo, topics and one short "What you will gain" line. Not a card grid.
6. **Who's behind the programme** (`#about-us`): Crystal Entrepreneurship Centre and OAUSTECH (motto set large, library photo) side by side.
7. **From our past trainings** (`#past-trainings`): standard section header, one line of intro, then a uniform grid of Crystal's own photos, all 4:3 (2 columns on mobile, 3 on tablet, 4 from 1024px, max 1100px wide). At most 8 in the grid, with "View all photos" opening the lightbox if there are more. Never render a photo wider than its source; drop any that look blurry.
8. **FAQ:** accordion, six questions.
9. **Final call to action and footer:** Already registered? Log in (with "New student? Register here"), contact, university website, location.

Removed for good (applications are closed): eligibility, the separate "Who should participate", "What you can expect to gain", and standalone "Why OAUSTECH" sections, and the certificate question.

## Branding and images

### Branding: both brands, side by side
- OAUSTECH runs the programme in collaboration with Crystal Entrepreneurship Centre.
- **Header:** OAUSTECH logo and the Crystal Entrepreneurship Centre logo side by side, separated by a thin vertical rule (1px `--line`).
- **Organisers wording (client, 30 November 2026):** the school leads: "Olusegun Agagu University of Science and Technology in collaboration with Crystal Entrepreneurship Centre" (`partnershipLine` in `web/src/lib/site.ts`), shown under the hero kicker, in the About us intro, in the final call to action facts and in the footer. In About us, OAUSTECH comes first.
- The Crystal Entrepreneurship Centre logo (client supplied, November 2026) is `crystalLogo` in `web/src/content/images.ts`, with a transparent background; `crystalLogoMark` is the same logo without the RC number for small sizes (header, footer, platform sidebar). The original is `web/assets/photo-originals/crystal-logo.jpg`.

### Images: real photos, self-hosted
- Use real images from the OAUSTECH website, downloaded into `web/public/images/` and served with `next/image`. Never hotlink.
  - Logo: https://oaustech.edu.ng/images/logo.png to `web/public/images/oaustech-logo.png`
  - Campus photo: https://oaustech.edu.ng/cache/resized/0930ca64ead13e2113232a6df145a9c7.jpg to `web/public/images/oaustech-campus.jpg` (hero and Programme in pictures)
  - Auditorium: https://oaustech.edu.ng/cache/resized/e5032fe998fcdad7d034560cc740340a.jpg to `web/public/images/oaustech-auditorium.jpg` (About)
  - Library: https://oaustech.edu.ng/cache/resized/25409442948fc7b1a29bf29244f3c3f6.jpg to `web/public/images/oaustech-library.jpg` (About us, OAUSTECH column)
- If a download fails, use a neutral placeholder captioned "Campus photo" and report it. Never substitute stock photos or AI images.
- Write proper, descriptive alt text. No em dashes in alt text.
- Crystal's own training photos (client supplied) live in `web/public/images/crystal/` as WebP; originals stay out of the build in `web/assets/photo-originals/`. They are added alongside the existing photos (client's choice, November 2026): they appear in the past trainings gallery only, and every other photo keeps its place.
- Photos have square corners, a hairline frame, no filters or overlays and no visible captions.
- Register every photo in one place (`web/src/content/images.ts`) rather than hard-coding paths in components.

## Quality bar

- Mobile first, test at 360px, 768px, 1280px
- Semantic HTML, one `h1`, visible focus states, accessible accordions (button + `aria-expanded`), colour contrast AA
- Lighthouse 95+ on performance and accessibility
- SEO: title, description, Open Graph, `lang="en-GB"`
- No layout shift from fonts or images

## Working style

- Small commits with clear messages
- After building a section, run the dev server and check it at mobile and desktop widths
- If something in the copy is unclear or missing, leave a `TODO(content):` comment and list it in your summary instead of inventing text
