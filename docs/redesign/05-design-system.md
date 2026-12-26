# Technical Monograph Design System

## Status and scope

This is the proposed implementation specification for the **Technical Monograph**, selected by Aaron on 20 December 2026. It translates the [approved direction](04-design-directions.md), [project brief](00-project-brief.md), and [requirements](02-requirements.md) into a coherent system for future review and implementation. It does not change the live site or replace the incumbent `DESIGN.md`.

The homepage is an **Experience** surface: a concise professional introduction supported by real work. Articles are **Read** surfaces: the reader's question and the document come first. Search and navigation are **Operate** surfaces: conventional controls and clear states take priority over visual novelty.

## 1. Design thesis

Stealthpuppy is a personal technical publication, not a generic portfolio or an administration console. Its signature is the **publication register**: a quiet horizontal rule with a section label and, when relevant, a genuine date or topic. Use it at major section boundaries, not around every component.

The masthead, title pages, section openers, and metadata establish a recognisable editorial identity. Article prose remains calm, high contrast, and easy to scan. Code, tables, diagrams, and screenshots are primary content, not decoration.

### Principles

1. **Evidence before assertion.** Give prominence to real articles, projects, community work, and experience; do not invent impact, maintenance status, or project relationships.
2. **Reading before ornament.** Preserve text selection, native links, stable line lengths, legible code, and predictable document structure.
3. **An archive, not a feed.** Curated entry points supplement rather than replace chronological and topic access.
4. **One identity, many entry points.** The home page introduces Aaron; a deep-linked article remains useful without requiring a visit to the homepage.
5. **Progressive enhancement.** Articles, navigation, contents, and project destinations work without JavaScript. Enhanced search and interactions expose clear failure states.

## 2. Visual foundation

### Colour strategy

Use restrained warm paper, dark ink, and one deep technical blue. Section rules and publication metadata provide the monograph character; avoid photographs of paper, simulated grain, glows, gradients, or a full-screen portfolio hero.

The expected reading scene is a practitioner moving between documentation and code in both a bright workplace and a dim home office, so light and dark are equal reading modes.

Values below are initial design tokens for implementation, not a claim that every possible combination has been validated. Apply text, border, and state roles deliberately; do not use an accent as a universal status colour.

| Semantic token | Light | Dark | Intended role |
|---|---|---|---|
| `--surface-page` | `#f8f6f1` | `#141c23` | Page and article ground |
| `--surface-raised` | `#f0ede6` | `#202d36` | Code headers, search results, restrained panels |
| `--surface-overlay` | `#ffffff` | `#202d36` | Dialog surface |
| `--text-primary` | `#242a30` | `#e5e9e9` | Body text and headings |
| `--text-secondary` | `#505b63` | `#b5c1c6` | Dates, captions, secondary labels |
| `--link` | `#244b70` | `#a4d5ec` | Links and selected navigation |
| `--link-hover` | `#17364f` | `#d3effa` | Hovered links; retain underline |
| `--border` | `#7b858b` | `#82949e` | Rules and visible component boundaries |
| `--focus` | `#17364f` | `#d3effa` | Focus outline, with contrasting offset |
| `--notice-text` | `#633f00` | `#ffe1a3` | Warning text and border on its notice surface |
| `--notice-surface` | `#fff0ce` | `#3d300f` | Outdated and warning notices |
| `--error-text` | `#8a2525` | `#ffc3ba` | Error text and border, accompanied by a label |

Primary text on the page ground is approximately 13.42:1 in light mode and 14.07:1 in dark mode. Secondary text is approximately 6.44:1 and 9.35:1 respectively. The normal link on the page ground is approximately 8.40:1 and 10.91:1.

These calculations cover only the named pairs; all other pairings, including notices, hover, focus, syntax, and overlays, require verification in the rendered implementation.

The named accessible mode remains independently selectable: black `#000000` ground, white `#ffffff` text, yellow `#fde047` links and focus, with explicit visible borders. Do not equate this palette with site-wide WCAG compliance. Ensure focus remains visible around yellow elements and respect operating-system forced colours rather than disabling them.

### Typography

| Token | Proposed family and fallback | Use |
|---|---|---|
| `--font-reading` | Source Serif 4, Georgia, serif | Article body and article titles |
| `--font-interface` | Source Sans 3, system-ui, sans-serif | Masthead, navigation, metadata, controls |
| `--font-code` | Geist Mono, ui-monospace, monospace | Code, terminal output, technical values |

Source Serif 4 is proposed for a sturdy screen-reading texture and a recognisable publication voice; Source Sans 3 supplies a plain, legible counterpoint. Verify font licensing, available variable subsets, rendering and load cost before adoption.

Self-host the selected fonts, use `font-display: swap`, subset where appropriate, and use the fallbacks immediately when fonts cannot load. Do not require a font download to read content.

| Role | Size | Weight | Line height | Intended use |
|---|---|---|---|---|
| Display | `clamp(2.5rem, 5vw, 4rem)` | 600 | 1.1 | Homepage identity |
| Article title | `clamp(2.125rem, 4vw, 3.25rem)` | 600 | 1.15 | Article H1 |
| Section heading | `clamp(1.5rem, 2.2vw, 2rem)` | 600 | 1.2 | H2 and major section openers |
| Subheading | `1.25rem` | 600 | 1.3 | H3 |
| Body | `1.125rem` | 400 | 1.65 | Long-form prose |
| Interface | `1rem` | 400–600 | 1.5 | Navigation and controls |
| Metadata | `0.875rem` | 400–600 | 1.45 | Dates, captions, labels |
| Code | `0.875rem` | 400 | 1.6 | Listings and inline code |

Respect user font-size preferences; use relative units and allow titles to wrap. Metadata must not become decorative microtype. Use one H1 per page, logical heading order, sentence case, and no colour-only link identification. Prose links are underlined by default.

### Spacing, shape, and motion

| Token | Value | Use |
|---|---|---|
| `--space-1` | `0.25rem` | Icon/label separation |
| `--space-2` | `0.5rem` | Tight metadata gaps |
| `--space-3` | `0.75rem` | Compact controls |
| `--space-4` | `1rem` | Default component gap |
| `--space-6` | `1.5rem` | Paragraph and control group spacing |
| `--space-8` | `2rem` | Figure and article section spacing |
| `--space-12` | `3rem` | Major page sections |
| `--space-16` | `4rem` | Large-screen section separation |
| `--radius-control` | `0.25rem` | Buttons, inputs, code containers |
| `--rule-width` | `1px` | Editorial dividers; controls still meet contrast requirements |
| `--focus-width` | `3px` | Keyboard focus indicator with `2px` offset |
| `--duration-short` | `150ms` | Optional control state transition |

Prefer spacing and rules over nested cards. Restrained elevation is permitted for a dialog when required to separate it from the backdrop. Under `prefers-reduced-motion: reduce`, remove nonessential transitions and view-transition motion; navigation and content must remain immediately available.

## 3. Layout and navigation

### Grid and reading measure

- Set the outer shell to a maximum `76rem`, centred with responsive gutters: `1rem` at small widths, `1.5rem` from `40rem`, and `2rem` from `64rem`.
- Set article prose to a maximum `68ch`, targeting approximately 60–75 characters per line at the chosen body size. Do not force fixed heights on text or headings.
- At `80rem` and above, allow an article grid with a `10rem` metadata margin, a flexible reading column capped at `68ch`, and a `13rem` contents rail, with `2rem` gaps. Suppress the metadata margin first if the available width cannot support the reading measure.
- From `48rem` to below `80rem`, show one reading column with an inline contents disclosure. Below `48rem`, use the same structure with mobile gutters.
- Figures and tables may extend into available margins up to the shell width, but must never force page-level horizontal overflow.
- At a minimum effective layout width of 393 CSS pixels, including after browser zoom, navigation and prose reflow without horizontal scrolling. At 300% zoom, a 1280 CSS-pixel starting viewport yields approximately 427 CSS pixels. Code, tables, and diagrams may have independently scrollable regions when their two-dimensional content requires it.

### Masthead and mobile navigation

The masthead presents the `stealthpuppy` identity and Aaron Parker's name, followed by Writing, Projects, About, Archive, and Search. Community and contact remain easy to reach through About or a clearly labelled secondary route. Use `aria-current="page"` only for the actual current page.

At widths that cannot fit all links without wrapping, replace the links with a **Menu** button and keep Search directly available. The button exposes `aria-expanded` and `aria-controls`; the expanded navigation includes the same destinations and appearance controls in the same order.

Prefer an inline disclosure so there is no modal trap. If an overlay is chosen during implementation, it must make background content inert, trap focus, close on Escape, and restore focus to the opener.

Without JavaScript, the primary links remain present and usable. Switching viewport size while the menu is open must not leave the page scroll-locked or focus stranded. The skip link always targets the page's main landmark.

### Page compositions

- **Home:** identity and factual expertise; selected articles and projects; subject entry points; recent writing and full archive; community and professional routes. Selected material is curated from real content, not fabricated statistics.
- **Writing and archive:** editorial list rows with title, topic, date, and optional summary; expose search, subject browsing, pagination, and a route to the chronological archive.
- **Projects:** a featured-work introduction followed by an editorial register. Each entry supplies name, purpose, audience or platform, verified status when known, canonical destination, and relevant articles when available.
- **About and community:** a readable profile, selected work and community evidence, with employment distinguished from independent work.
- **Article:** masthead; breadcrumb or topic; title, summary and dates; notice and series where applicable; contents; body; sharing, author, related content, and optional comments.

## 4. Article components

### Article header and metadata

The header displays title, author, publication date, topic, and reading time. Show a modification date only when a reliable value differs from publication; never infer that a changed file proves that technical content is current. Display descriptions, hero images, tags, and attribution only when present and valid.

The hero is optional: if `image.path` exists, present the image and attribution without putting essential text over the photograph. If no image exists, retain a complete title and metadata header. Preserve `image.srcset` where valid; do not assume every post has every source size. Keep a descriptive alternative for meaningful images and empty alt text only for decorative images.

For `page.outdated`, preserve the current explicit true/false override and existing year-based fallback until a separately approved policy changes it. Render the warning before procedural instructions. Series navigation must be an ordered, labelled list with the current item identified in text or `aria-current`.

### Long-form prose

Use normal document flow, descriptive heading anchors, and visible paragraph spacing. Links are underlined by default, including in colour modes. Use lists for steps, real block quotes for quotations, and semantic headings rather than visual-only labels.

Preserve existing Kramdown callouts (`.note`, `.tip`, `.warning`, `.danger`), `.figcaption`, `.lead`, `.smaller`, and `.stretch-table` content hooks while assigning equivalent styles in the new system.

The 622-post archive contains short legacy posts as well as long tutorials. Missing descriptions, images, categories, tags, or TOCs must not create blank components or invented data. Preserve authored heading IDs and Kramdown-generated anchors so deep links keep working.

### Code blocks

- Render Rouge's existing `.highlighter-rouge > .highlight` output as a `pre`/`code` listing in a bounded region. Use the reading column by default and the wider content area for long examples.
- A compact header shows a human-readable language label only when identifiable; an unknown language does not create a misleading label. A **Copy code** button remains visible on touch, hover, and keyboard focus.
- Copy only source text, including intended whitespace and line breaks, not line numbers, the header, or button labels. Announce success or failure in a polite status region; retain selectable source text if clipboard access fails or JavaScript is unavailable.
- Preserve spaces and indentation. Enable horizontal scrolling within the listing rather than clipping or forcing page-level overflow. A focusable, named scroll region must be keyboard scrollable when overflow exists.
- Optional line numbers are decorative, excluded from accessibility output and clipboard text. Do not number wrapped visual lines separately from source lines.
- Syntax colours must meet at least 4.5:1 for normal-sized text on the actual code surface in each appearance mode. Syntax colour is supplemental; the text remains understandable without colour.
- Inline code may wrap at safe boundaries; do not insert characters or alter copied commands. Provide sufficient contrast independent of prose-link colour.

### Wide tables

Preserve semantic `table`, caption when available, `thead`, `tbody`, `th`, and header associations; do not rewrite a meaningful data table as unrelated cards. Tables fit the prose column when possible and can extend to the available content width.

When a table exceeds its container, place it in a labelled, keyboard-focusable horizontal scroll region with a visible overflow cue and accessible instructions. Keep column relationships intact; scrolling must not move the page horizontally.

Provide sufficient cell padding, visible boundaries, and a non-colour-only distinction for header cells. Avoid sticky columns that obscure data at zoom. In print, allow landscape or pagination as needed without clipping.

### Screenshots, figures, and galleries

- Preserve original image/link destinations, responsive sources, captions, author-supplied alt text, and image attribution. An image linking to a download, documentation, or another page must remain a functional link.
- Render a single screenshot as a semantic figure when the source provides a caption; keep it within the available width and preserve aspect ratio. Do not crop explanatory text.
- Use `srcset`/`sizes` only for sources that exist. Give images intrinsic dimensions when known, lazy-load below-the-fold media, and avoid layout shifts.
- A gallery is a simple ordered set of figures with captions and meaningful link names. It must remain fully readable as a list without JavaScript; no mandatory carousel or automatic advance.
- Offer zoom only when the image itself or its same-image link is an appropriate trigger. The labelled keyboard-operable control opens a named dialog with a close button and Escape handling, focus containment, focus restoration, and a full-size alternative link. With reduced motion, keep zoom functional without animation. With JavaScript unavailable, the original image link remains usable.
- Decorative hero images use empty alt text; screenshots that convey instructions need concise descriptive alt text and an accompanying text explanation when necessary. Do not fabricate descriptions for existing images.

### Mermaid diagrams

Load Mermaid only for opted-in content, as the existing `page.mermaid` contract does. Present diagrams in a bounded figure with a descriptive title or caption when provided. Use theme-aware line, text, and surface colours; verify text and connectors in light, dark, and accessible modes.

Preserve the authored diagram source and make it available in a labelled disclosure or equivalent if rendering fails, scripts are unavailable, or the graphic is not accessible. Do not claim raw Mermaid source alone is an equivalent description: require an author-supplied text summary or structured alternative for diagrams that convey essential meaning.

Support keyboard scrolling for wide diagrams and provide a direct view or download where appropriate. No external runtime may block surrounding article text.

### Table of contents

Generate one semantically labelled contents navigation from the actual Kramdown `#markdown-toc` links. Keep it in the document and usable without JavaScript; enhance its placement at larger widths without duplicating IDs.

On mobile and tablet, use a labelled disclosure with `aria-expanded` and `aria-controls`, retaining its links in logical reading order. Honour `page.no_toc: true` and hide empty containers when no source TOC exists.

At wide widths the contents rail may be sticky below the masthead, with its own scroll region if necessary. Active-heading highlighting is an enhancement only: it must not change the link destination, reading order, or focus, and must not rely solely on colour. Account for sticky header offset when following heading links.

### Related content and sharing

Use a simple list of up to six relevant items after the article. Preserve the existing priority: explicit `related_posts` filenames first, then posts sharing tags; exclude the current URL and duplicates.

Suppress the entire section when no items resolve. Each row has a descriptive title, topic and date when available, and optional description; do not require a thumbnail or fabricate a project relationship.

Keep LinkedIn, Bluesky, and copy-link actions, followed by author context and opt-in/default comments according to existing front matter. Sharing controls must have descriptive names and visible focus. Clipboard failures are announced; external destinations use their existing URL contracts.

## 5. Search and interaction components

### Search

Keep a labelled Search control in the masthead. The enhanced search dialog contains a visible label, search input, close button, loading/status region, results, and a link to browse the archive.

| State | Required behaviour |
|---|---|
| Closed | Trigger is keyboard accessible; no hidden dialog controls are focusable. |
| Opening | Move focus to the search field; save the opener and prevent interaction with the background. |
| Loading | Announce that the index is loading; retain the query. |
| Results | Show descriptive title, excerpt when present, topic and date when available; announce result count and support ordinary keyboard link navigation. |
| No results | State that there are no results and offer a way to edit the query or browse the archive. |
| Error | Announce the index/network failure, offer retry and archive navigation; do not show a success-shaped empty state. |
| Closing | Escape and the close button close the dialog and restore focus to the opener. |

Preserve `/` and `Cmd/Ctrl+K` shortcuts without intercepting text entry. The current `assets/js/search-index.json` indexes posts using title, excerpt, and categories; adding date, tags, or other fields requires a deliberate search-index change. The static Writing and Archive links are the no-JavaScript discovery fallback, not a claim that Lunr search works without JavaScript.

### Buttons, links, and inputs

- Use native buttons for actions and anchors for navigation, with visible names or accessible names for icons.
- Interactive targets should be at least `44 × 44` CSS pixels; do not overlap adjacent targets. Inline prose links are exempt from the separate target-size goal but must remain readable and distinguishable.
- Controls show default, hover, focus-visible, active, and disabled states. Disabled states remain legible and explain unavailable actions where necessary.
- Inputs have persistent labels, explicit error text, and associated descriptions. Do not use placeholder text as the only label.
- Links have an underline or another persistent non-colour cue. External destinations are described by their link text; opening a new tab is not the default and is disclosed when necessary.

### Appearance preferences

Offer light, dark, and accessible appearances without making colour swatches the navigation's centrepiece. Initial light/dark choice follows the system unless an explicit saved choice exists; accessible mode is an explicit separate preference. Apply the chosen appearance before first paint when possible, and handle storage unavailability without blocking page content.

The existing keys `theme`, `accessible`, `accent-theme`, `blog-view`, and `projects-view` are user data. Define and test any migration before removing or changing their meanings. Continue to honour accessible mode and saved light/dark choices; do not silently reset them.

Accent-theme and view-toggle retirement is conditional on the separate product decision and an accessible replacement where appropriate.

## 6. Jekyll component mapping

The following is a proposed mapping, not a file-change list. Exact include names are suggestions; use existing Liquid and repository conventions and keep content contracts stable.

| Current source | Responsibility today | Proposed reusable mapping and compatibility |
|---|---|---|
| `_layouts/base.html` and `_includes/head.html` | Document shell, SEO, global scripts, initial theme | Retain the shell, SEO tag, feed, canonical metadata, and production analytics. Centralise appearance initialisation; load page-specific enhancements only where needed. |
| `_layouts/default.html` and `_includes/sidebar.html` | Top bar, sidebar, content shell, search | Replace the fixed sidebar presentation with masthead and mobile navigation includes. Preserve main landmark, search, appearance controls, and useful destinations. |
| `_layouts/home.html` and `index.html` | Home layout exists; `index.html` currently uses `blog` | Create the approved identity-led home composition and explicitly connect the homepage to it. Preserve a discoverable Writing route and existing pagination behaviour rather than assuming `home.html` currently renders `/`. |
| `_layouts/blog.html`, `posts.md`, and `archive.md` | Blog list, pagination, archive | Share an article-list row and pagination include; preserve existing route and paginator contracts. Confirm current route generation before changing the layout assignment. |
| `_layouts/list.html` and `_layouts/tag-list.html` | Featured category and tag listings | Share breadcrumb, page header, and article-list includes. Preserve their distinct collection rules and `/:name/` and `/tag-:name/` URLs. |
| `_layouts/post.html` | Hero, metadata, notices, TOC, content, sharing, related posts, comments | Compose article header, metadata, notice, series, TOC, figure/prose, sharing, author and related-list includes. Retain all documented front-matter branches and article IDs. |
| `_includes/post-card.html` and `_includes/related-posts.html` | Reused card, curated and tag-based related selection | Separate content selection from editorial list rendering; preserve explicit filename matching, tag fallback, ordering, deduplication and six-item limit. |
| `projects.md` and `_data/projects.yml` | Data-backed project list and inline view toggle | Render project-register entries from the existing data; absent audience, status, or related work remains absent rather than invented. Do not require a new project collection. |
| `_layouts/page.html`, `_layouts/about.html`, `_layouts/not-found.html`, `_layouts/redirect.html` | Static, profile, 404, and redirect pages | Share appropriate header and prose components. Retain 404 and redirect behaviour, canonical output, optional comments, and `hide_description` handling. |
| `_includes/search-modal.html`, `assets/js/search.js`, `assets/js/search-index.json` | Search dialog, Lunr logic, generated data | Use one search-dialog component and explicit state handling; preserve post search and `relative_url`/`baseurl` behaviour. |
| `assets/js/toc.js` | Relocates and clones generated TOC | Enhance a single server-rendered contents navigation; preserve links and heading IDs without duplicate DOM IDs. |
| `assets/js/code-blocks.js`, `assets/js/zoom.js`, `_includes/mermaid.html` | Code, images and diagram enhancement | Introduce narrowly scoped enhancement modules while retaining Rouge output, original links, opt-out flags and usable fallbacks. |
| `_includes/utterances-comment.html`, `_includes/footer.html`, `_includes/my-head.html` | Comments, footer, Gumroad | Preserve configured integrations and licensing/attribution. Keep external scripts conditional or lazy and independent of core reading. |
| `_includes/avd-dynamic-group-builder.html` | Embedded interactive article utility | Preserve the working form, its output and accessibility independently of the article restyle. |
| `assets/css/main.css` and `scripts/copy-icons.js` | Tailwind tokens/styles and generated icons | Put semantic tokens and components in the authored CSS pipeline; retain Tailwind `@source` coverage. Change generated icons through the script, never by editing generated SVGs. |

`related_posts` uses bare filenames while Jekyll `post.path` includes `_posts/`; retain the repository's `where_exp`/`contains` matching convention. Avoid ternary syntax in Liquid.

Preserve `page.image_zoom`, `page.mermaid`, `page.no_toc`, `page.comments`, `page.series`, `series_part`, `outdated`, `image.attribution`, and responsive image metadata. Do not migrate front matter or URLs as an incidental styling change.

## 7. Decisions to retire or reconsider

The following are proposed retirements of **visual decisions**, not permission to remove content or accessibility features:

| Existing decision | Future treatment | Decision status |
|---|---|---|
| Fixed 280px sidebar as the site's persistent identity and primary navigation | Replace with the horizontal masthead and mobile navigation described above. | Retire for the selected direction. |
| Dark-first slate interface as the only visual centre | Treat light and dark as equal reading modes with semantic tokens. | Retire the hierarchy, retain both modes. |
| Hero image with title and metadata overlaid | Separate article text from optional imagery for readability and consistent no-image layouts. | Retire overlay treatment; retain images and credits. |
| Accent colour swatches and rainbow as central identity | Replace with one restrained accent; preserve accessible mode and saved preferences while a migration is decided. | Visual direction retires swatch-led identity; removal of controls needs product approval. |
| Card-grid treatment for every content collection | Use editorial lists, with selected entries allowed additional emphasis. | Retire as the universal default; retain useful content and discovery. |
| Sora/DM Sans heading and body identity | Replace with the proposed serif/sans pairing after font review. | Proposed; verify licensing and rendered reading quality. |
| `DESIGN.md` rules requiring a sidebar, accent rarity percentages, no shadows, and particular dark-first styling | Treat as incumbent documentation, not the new system's authority. | Retire as requirements for redesign. |
| Current hidden-on-hover code copy affordance and zoom disabled for reduced motion | Keep copy visibly operable and keep zoom functional without animation. | Retire interaction decisions, not capabilities. |
| Duplicate theme initialisation, separate modal focus traps, and duplicate view-toggle scripts | Consolidate only during a scoped implementation, with preference migration and regression coverage. | Technical simplification candidate, not an instruction to remove user choices. |

Confirm the eventual handling of accent preferences, blog/project grid-list toggles, reading progress, and keyboard shortcuts before deleting them. Existing `DESIGN.md` remains untouched during this specification stage; any later replacement should document the actual shipped system.

## 8. Implementation acceptance criteria

The following are gates for a future implementation, not claims about the current site.

### Foundation and responsive behaviour

- The homepage, Writing, Projects, About, category, tag, archive, 404, and article pages use the same semantic tokens and masthead; there is no persistent desktop application sidebar.
- At 393, 427, 768, 1024, 1280, and 1440 CSS pixels, navigation is usable, content follows DOM order, and no ordinary prose or controls are clipped.
- At 300% zoom from a 1280 CSS-pixel viewport, prose and navigation reflow; independently scrollable code, tables, and diagrams remain keyboard operable. Effective widths below 393 CSS pixels are outside the supported range.
- Light, dark, accessible, system increased-contrast/forced-colours, and reduced-motion states remain readable and operable. Saved `theme` and `accessible` preferences survive migration.
- Normal text reaches at least 4.5:1 contrast, large text at least 3:1, and required non-text control boundaries and focus indicators at least 3:1 against adjacent colours in all states. Measure rendered combinations rather than relying solely on token names.

### Articles and technical content

- Test a short 2005 article, a recent long article with hero and attribution, a post without an image or description, a code-heavy post, a wide-table post, a screenshot-heavy post, and a Mermaid-enabled post. No factual content or authored anchor changes.
- Confirm publication, modification, and outdated notices behave correctly with explicit true/false overrides and missing optional metadata; no current/maintained status is invented.
- Code preserves exact copied content and indentation; line numbers are not copied; copy success and failure are announced; long lines scroll without page-level overflow.
- Wide tables retain semantic header relationships and are keyboard scrollable. Screenshots keep their alt text, links and captions; zoom works by keyboard and with reduced motion.
- Mermaid content has a usable textual alternative for essential information and remains recoverable if the CDN or JavaScript fails.
- TOC links work at every breakpoint with and without JavaScript, have no duplicate IDs, honour `no_toc`, and reach the correct heading. Related items follow the existing selection order without duplicates or empty headings.

### Navigation, search, and compatibility

- Complete keyboard-only journeys through the masthead, mobile menu, appearance controls, TOC, search, and copy controls; focus remains visible and returns correctly after closing each dialog.
- Test search loading, results, no results, index failure, retry, Escape, `/`, and `Cmd/Ctrl+K`. Static archive and topic navigation remain available with JavaScript disabled.
- Verify root, post, category, tag, archive, project and redirect URLs against a baseline generated from the existing site; inspect redirects rather than assuming the global post permalink applies to every post.
- Preserve RSS, sitemap, canonical and social metadata, structured data, comments issue mapping, image attribution, and legal links. Verify a non-empty `baseurl`.
- Build CSS and Jekyll in the documented toolchain, then run representative HTML/link, accessibility, responsive and print checks. Compare real rendered pages at desktop and mobile widths; no acceptance claim is made from the specification alone.

### Review before implementation

- Confirm the proposed font licences, exact colour combinations, and the handling of optional preferences and legacy media.
- Review the homepage, an article, a project index, and mobile navigation as one coherent system; do not treat this document as approval of a visual comp.
- Record any approved deviations and preserve the site archive, independently of whether a feature is visually restyled.
