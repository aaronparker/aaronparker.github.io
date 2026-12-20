# Current-State Discovery

## Scope

This document records the existing stealthpuppy.com implementation as evidence for a redesign. It does not define a replacement visual direction. `DESIGN.md` was treated as a description of the incumbent design system, not as a requirement for the redesigned site.

Repository evidence was supplemented with a baseline build attempt. `npm ci` and `npm run build` completed, but `bundle exec jekyll build --quiet` could not start because locally installed Ruby gems required by the bundle are missing. No Jekyll build result was produced.

`CLAUDE.md` is not present in the repository. `AGENTS.md` points to `.github/copilot-instructions.md` as the canonical repository guidance.

## 1. Current website architecture

The site is a Jekyll 4.4 static blog published from a custom local theme. It is not a remote-theme implementation: layouts and includes live in `_layouts/` and `_includes/`, and the complete page shell is assembled from those repository files.

The deployment path is GitHub Pages:

- The site URL is `https://stealthpuppy.com`.
- GitHub Actions builds assets with npm, builds Jekyll with Ruby/Bundler, uploads `_site/`, and deploys through GitHub Pages.
- The repository includes a GitHub Pages deployment workflow, a dependency-update workflow, and a Vale/codespell workflow for changed post Markdown.
- Jekyll output is normally static HTML with no application server or database.

The principal content systems are:

- 622 files in `_posts/`
- 2 draft files in `_drafts/`
- 10 featured category documents in `_featured_categories/`
- 5 featured tag documents in `_featured_tags/`
- 16 root-level pages and HTML/Markdown entry points
- 11 project entries in `_data/projects.yml`
- Author, resume, publication, presentation, and award data in `_data/`

The repository has a large, multi-year archive beginning in 2005. It is a content-first digital publication rather than an application, although it includes a few interactive utilities such as search and an AVD dynamic group builder.

## 2. Jekyll layouts and includes

The layout chain is:

```text
base.html
└── default.html
    ├── blog.html
    ├── post.html
    ├── page.html
    ├── about.html
    ├── list.html
    ├── tag-list.html
    ├── home.html
    ├── redirect.html
    └── not-found.html
```

### Base and shell

- `_layouts/base.html` owns the document shell, skip link, core scripts, analytics, comments support, Mermaid support, and global overlays.
- `_layouts/default.html` owns the top bar, mobile sidebar overlay, sidebar, main content offset, footer placement, search modal, and back-to-top control.
- `_includes/head.html` owns early theme initialization, SEO output, favicons, stylesheets, fonts, RSS, and third-party DNS hints.

### Content layouts

- `_layouts/post.html` handles both hero and non-hero article presentations, metadata, categories, tags, outdated-content notices, series navigation, in-page TOC, article body, sharing, comments, and related posts.
- `_layouts/blog.html` renders a paginated 10-post grid/list with a persisted view preference.
- `_layouts/page.html` provides the standard page wrapper and optional Utterances comments.
- `_layouts/about.html` provides a narrow reading-width page and author profile content.
- `_layouts/home.html` renders a hero, nine recent posts, and featured categories.
- `_layouts/list.html` renders a category archive.
- `_layouts/tag-list.html` renders a tag archive.
- `_layouts/redirect.html` provides canonical, JavaScript, and HTTP refresh redirect behavior.
- `_layouts/not-found.html` provides the 404 page.

### Important includes

- `_includes/sidebar.html` is responsible for author identity, primary navigation, archive and RSS utilities, external social links, and accent swatches.
- `_includes/post-card.html` is a shared post-card primitive for home, blog, category, tag, and related-post contexts.
- `_includes/related-posts.html` combines explicit `related_posts` front matter with tag-based fallback candidates.
- `_includes/search-modal.html` provides the on-demand search dialog and live status region.
- `_includes/footer.html` contains copyright, license, and changelog links.
- `_includes/utterances-comment.html` mounts GitHub Issues-backed comments.
- `_includes/avd-dynamic-group-builder.html` is a standalone interactive feature embedded in relevant content.
- `_includes/mermaid.html` loads Mermaid support for posts that opt in.

The layout system is reasonably modular at the shell level, but content-heavy behavior is duplicated or embedded across several layouts. `_layouts/post.html`, `_layouts/blog.html`, `projects.md`, and `_includes/avd-dynamic-group-builder.html` contain substantial inline Liquid or JavaScript.

## 3. Existing navigation and information hierarchy

The desktop information architecture is anchored by a fixed left sidebar. The sidebar contains:

- Author avatar and name
- Short author/tagline description
- Main navigation:
  - About
  - Community
  - Projects
- More:
  - Archive
  - RSS Feed
- Connect:
  - GitHub
  - LinkedIn
  - Bluesky
  - Ko-fi
  - Spotify
- Accent theme swatches

On smaller screens, the sidebar becomes an off-canvas navigation panel opened from a top bar. The top bar contains the site name, search, light/dark mode, accessible mode, and navigation controls.

### Page hierarchy

- `/` is the blog home page: hero identity, nine recent posts, and category browsing.
- `/posts/` is the paginated blog archive.
- `/archive/` is the chronological archive.
- `/about/` is the professional profile and work history.
- `/projects/` is a project/tool index sourced from `_data/projects.yml`.
- `/community_review/` and several static pages serve community and legal/support content.
- `_featured_categories/` provides category landing pages.
- `_featured_tags/` provides curated tag landing pages.
- Individual posts use category-based permalinks and carry the majority of the content hierarchy.

### Content cross-navigation

Posts link to categories, optional featured tags, optional series, a table of contents, related posts, sharing controls, and comments. Category and tag pages use card grids and breadcrumb-style headers. Blog and project pages also offer grid/list view controls.

The current hierarchy is discoverable, but the primary taxonomy is inconsistent: category and tag systems are both used, while featured collections expose only selected category and tag values. There is no obvious top-level distinction between the blog archive, projects, author profile, and practical resource views beyond the sidebar.

## 4. CSS architecture and design tokens

The CSS pipeline is Tailwind CSS v4 with:

- `@import "tailwindcss"`
- `@plugin "@tailwindcss/typography"`
- Class-based `.dark` and `.accessible` variants
- A Tailwind `@theme` block for fonts, accent colors, and sidebar width
- `@source` entries for layouts, includes, posts, featured collections, Markdown, HTML, and JavaScript

The generated CSS is `assets/css/style.css`; `assets/css/main.css` is the authored source. `npm run build:css` detects utility usage and regenerates the stylesheet.

### Existing tokens

The incumbent system exposes:

- Font tokens:
  - `--font-sans`: DM Sans
  - `--font-heading`: Sora
  - `--font-mono`: Geist Mono
- Accent tokens:
  - `--color-accent`
  - `--color-accent-dark`
  - `--color-accent-deepest`
- Layout token:
  - `--sidebar-width: 280px`
- Slate-based dark and light surfaces
- An accessible yellow override
- 4, 8, 16, 24, and 32-pixel spacing conventions
- 4, 6, 8, and 12-pixel rounding conventions documented in `DESIGN.md`

Theme-specific CSS classes are `.theme-blue`, `.theme-purple`, `.theme-pink`, `.theme-red`, `.theme-orange`, `.theme-amber`, `.theme-green`, `.theme-gray`, and `.theme-rainbow`. The same high-contrast `.accessible` class can override other preferences.

### CSS organization

Authored CSS is concentrated in one 3,000-line `assets/css/main.css`. It combines:

- Tailwind configuration
- Theme tokens
- Base styles
- Sidebar and top-bar layout
- Post cards and hero treatment
- Article prose and callouts
- Code block rendering
- Tables, lists, images, and embeds
- Search, modal, and focus behavior
- View/grid/list states
- Print styles
- Reduced-motion behavior
- System high-contrast behavior
- Full accessible override rules

Utility classes are mixed with a large unlayered component-style CSS section. `DESIGN.md` describes component intent, but it is not generated from or connected to a machine-readable token source.

## 5. JavaScript features and dependencies

The site uses a small dependency set and no bundler:

### npm dependencies

- Lunr 2.3.9: client-side full-text search
- Medium Zoom 1.1.2: image zoom dependency
- Tailwind CSS 4.3.5 and Tailwind Typography
- Fontsource DM Sans, Sora, and Geist Mono
- Lucide and Simple Icons assets copied during the build

### Standalone browser modules

- `dark-mode.js`: theme preference, system preference detection, and dark/accessible transitions
- `accent-theme.js`: persisted accent theme selection
- `sidebar.js`: off-canvas navigation, focus trap, Escape handling, and body scroll lock
- `search.js`: on-demand Lunr index loading, result rendering, keyboard navigation, focus trapping, and live announcements
- `toc.js`: moves the Kramdown TOC, maintains tablet/desktop variants, and uses `IntersectionObserver` for active heading state
- `keyboard-shortcuts.js`: search, dark mode, help modal, pagination, preference display, and reset behavior
- `code-blocks.js`: language labels, copy controls, line numbers, and clipboard status
- `back-to-top.js`: scroll visibility and smooth return to top
- `zoom.js`: full-screen image viewer and Escape/focus restoration
- `blog.html` and `projects.md` contain page-local grid/list preference scripts
- `_includes/avd-dynamic-group-builder.html` contains a 150-line-plus interactive form and clipboard script
- `_includes/my-head.html` lazily loads Gumroad embed/overlay scripts
- `_includes/my-body.html` decodes Cloudflare email protection spans

The search index is generated by Jekyll from `assets/js/search-index.json`, which serializes 622 post titles, URLs, descriptions/excerpts, and categories.

## 6. Accessibility considerations

The current implementation contains several strong accessibility foundations:

- A skip-to-main-content link
- Semantic `<main>`, `<nav>`, `<article>`, headings, and breadcrumb structures
- `lang` output from `site.lang`
- Descriptive button labels and `aria-expanded`, `aria-pressed`, `aria-current`, and `aria-modal` state
- Search and sidebar focus traps
- Live regions for search and copy feedback
- Screen-reader-only search status
- Image and icon `aria-hidden` handling
- Active heading and category state
- Reduced-motion support
- OS `prefers-contrast: more` support
- A dedicated `.accessible` high-contrast mode
- Visible focus rings
- Print styles
- Outdated-content notices
- Share controls with descriptive labels

The strongest concerns are:

- Multiple independent theme and preference scripts duplicate state initialization and can diverge.
- The image zoom dialog is not a fully complete focus management implementation for trapping and background inertness.
- The mobile sidebar body lock and focus restoration depend on JavaScript and do not synchronize viewport/layout changes automatically.
- Accent themes can affect text and link contrast; the unusually large theme set creates many combinations that require repeated audit.
- Rainbow and theme CSS contain exceptions that may override accessible color behavior.
- Several inline SVG utilities rely on surrounding `aria-hidden` attributes rather than a reusable icon API.
- `alt` text quality is inconsistent across historical posts.
- Historical Markdown may contain skipped heading levels, repeated titles, bare URLs, generic link text, or tables/code that need content-by-content review.
- The accessible mode is not documented through a formal accessibility testing workflow, and no automated accessibility runner is configured.
- Search result links are generated with JavaScript and use limited text; keyboard behavior is custom and should be regression-tested.
- Redirection and legacy permalink behavior should be measured for assistive and crawler impact.

## 7. Responsive behaviour

The existing layout has three main breakpoints:

- Mobile: below 1024px, full-width main content, hidden sidebar, mobile top bar
- Tablet: 640px+ for two-column grids and a mid-width tablet TOC
- Desktop: 1024px+ for fixed 280px sidebar and desktop layout
- Large desktop: 1280px+ for the right sticky desktop TOC

Additional behavior includes:

- Sidebar density and avatar shrink at low viewport heights
- Single-column cards on small screens
- Two-column cards at 640px+
- Three-column cards at 1280px+
- Post content at 68-character maximum width
- Hero height clamps from 360px to 580px
- Grid and list view preferences that are separately implemented for blog and projects
- Dedicated print layout
- A compact 719px-height state that hides the sidebar tagline

Responsive behavior is spread across Tailwind utilities, CSS components, and JavaScript. Breakpoints are partly implicit in utilities and partly explicit in component rules. A redesign should inventory shipped widths, not rely on Tailwind or `DESIGN.md` breakpoints alone.

## 8. Content types and publishing workflow

The primary content types are:

- Blog posts
- Featured category pages
- Featured tag pages
- Static pages
- Projects/tool entries
- About/resume/profile data
- Presentations, publications, and awards
- Draft posts
- Redirect pages
- 404 and utility pages

The publishing workflow is Markdown plus Jekyll front matter:

- Posts live in `_posts/` and use date-prefixed filenames.
- Drafts live in `_drafts/`.
- Jekyll Compose supplies defaults for drafts, posts, and projects.
- `bundle exec jekyll serve` is the local preview workflow.
- `npm run build` copies fonts, icons, vendor JavaScript, and compiles Tailwind CSS.
- `bundle exec jekyll build` renders the static site.
- GitHub Actions deploy content pushed to `main`.
- Vale and codespell check changed posts and drafts and can create GitHub issues for errors.
- Dependency updates run weekly and trigger Jekyll deployment after dependency changes.

Front matter is varied and historically evolved. Across 622 posts:

- 622 have a custom `permalink`
- 622 have categories
- 621 have tags
- 104 have an `image`
- 36 have a `description`
- 3 have `series`
- 19 have `related_posts`
- Two featured categories in the collection set content to `sitemap: false`

There are no automated unit tests or framework-level test runner. Validation is primarily build-based, plus HTML Proofer in dependency CI and text linting for posts.

## 9. SEO and permalink requirements

The site's SEO foundation is provided by Jekyll plugins and front matter:

- `jekyll-seo-tag`
- `jekyll-sitemap`
- `jekyll-feed`
- `jekyll-last-modified-at`
- `jekyll-relative-links`
- `jekyll-redirect-from`
- `jekyll-default-layout`
- `jekyll-titles-from-headings`
- `jekyll-readme-index`

The canonical production URL is `https://stealthpuppy.com`.

Post URLs are explicitly preserved through front matter. Most posts use:

```text
/:categories/:year-:month-:day-:title/
```

at the Jekyll configuration level, but every one of the 622 posts also has a custom permalink. It appears that the individual permalink is the effective compatibility contract. Any redesign must preserve these URLs exactly.

Additional SEO requirements include:

- Preserve `/archive/`, `/posts/`, `/about/`, `/projects/`, `/community_review/`, legal pages, redirects, and category/tag URLs.
- Preserve RSS at `/feed.xml`.
- Preserve category and tag permalink rules.
- Preserve canonical links and old redirect behavior.
- Preserve `sitemap` and `robots` behavior for utility and generated pages.
- Keep article metadata for title, description, publication date, modified date, categories, tags, author, and social/SEO fields.
- Maintain JSON-LD/BlogPosting and WebPage output emitted through Jekyll SEO Tag.
- Preserve image responsive `srcset` behavior where present.
- Preserve image attribution and external source links.
- Preserve existing social sharing URLs and open graph metadata.
- Maintain redirects for legacy imports and root aliases.

The search index is static and regenerated at Jekyll build time. It is an SEO-independent discovery feature rather than a replacement for crawler-visible navigation.

## 10. Technical constraints affecting a redesign

- Jekyll and Liquid are the rendering platform; a redesign cannot assume component framework patterns.
- GitHub Pages deployment and GitHub Actions impose static-build constraints.
- The complete 622-post archive makes content migration and URL preservation high risk.
- Individual post permalinks and historical front matter are authoritative compatibility surfaces.
- Assets are self-hosted and the build regenerates fonts, icons, vendor JavaScript, and CSS.
- `_includes/icons/` is generated and must be changed by `scripts/copy-icons.js`, not by hand editing.
- Tailwind utility discovery is controlled by `@source` paths in `assets/css/main.css`.
- `assets/css/style.css` is generated and ignored; source edits belong in `assets/css/main.css` or build inputs.
- Front matter conventions are inconsistent across 20 years of content.
- The site supports last-modified metadata, custom descriptions, hero images, image srcsets, attribution, TOCs, series, related posts, comments, and outdated notices.
- The implementation uses many third-party integrations: Utterances, Cloudflare analytics, Gumroad, Mermaid, Google verification metadata, social services, and external project pages.
- Existing comments may be tied to exact URLs and issue terms.
- Search depends on a generated JSON file and Lunr loaded from a vendor bundle.
- Theme preferences are stored in `localStorage`; redesigning shell controls must account for migration and reset behavior.
- The build depends on Ruby, Bundler, Node/npm, and system packages. Local dependency drift is already a practical risk.
- GitHub Actions runs production builds and commits generated dependency changes.
- The deploy workflow can auto-commit build changes and has limited explicit test coverage.

## Existing features worth preserving

- A fast static Jekyll implementation with no application backend
- The 622-post archive and preserved permalink history
- Search across titles, descriptions/excerpts, and categories
- Dark, light, and accessible modes
- Persistent blog and project grid/list preferences
- Post metadata, reading time, series navigation, and related posts
- Outdated-content warnings for old or explicitly flagged articles
- Category and tag landing pages
- RSS and sitemap support
- Share controls, comments, archive, and print behavior
- Responsive article TOC
- Code copy controls, language labels, line numbers, and image zoom
- Keyboard shortcuts and back-to-top behavior
- Responsive post cards and self-hosted fonts
- System high-contrast and reduced-motion support
- Project data separated from presentation in `_data/projects.yml`
- Author/profile information separated into `_data/`
- Lazy loading for Gumroad embeds and lazy loading for card images

## Complexity that could be removed

- Duplicate theme initialization in `_includes/head.html` and JavaScript modules
- Separate blog and project grid/list implementations that can share a view-control pattern
- Multiple modal implementations with similar but duplicated focus-trap code
- Inline scripts in `_layouts/blog.html`, `projects.md`, and post sharing sections
- A monolithic 3,000-line CSS file covering configuration and many component styles
- Multiple accent themes whose relative value to the redesign is unclear
- The compact sidebar-as-primary-navigation model, if analytics or research shows it limits discovery
- Duplicated category/tag discovery logic across layouts and includes
- Bespoke category/tag data where Jekyll already exposes built-in collections
- Large icon and vendor build scripts that may have drifted from authored source conventions
- The AVD dynamic group builder if it is not part of the redesigned content strategy, or a requirement to preserve it in its current form
- Legacy front matter fields that are unused or inconsistently populated
- Historical permalink overrides that may be safe to normalize only after redirect and analytics review

## Architectural problems

- No machine-readable design system: `DESIGN.md` is documentation, not a generated source of truth.
- CSS is split between utilities and one large component file, with design decisions spread across `main.css`, Tailwind utilities, and Liquid templates.
- Preference state is distributed across `localStorage` keys and independent scripts.
- Layout behavior is partly in CSS and partly in JavaScript without a small shared convention.
- Article layout logic is highly conditional and contains hero, metadata, TOC, series, and sharing concerns in one file.
- Home, blog, category, and tag views implement separate card grids with repeated markup.
- The navigation model is overloaded by a fixed sidebar, top bar, utility links, social links, and theme controls.
- Historical content front matter is not consistent enough for fully reliable automated transformations.
- The build pipeline has no visual or automated accessibility regression suite.
- A Jekyll build can succeed locally or in CI while a focused old-page or permalink contract is broken.
- External integrations are mixed into core shell includes and can create network/privacy dependencies.

## Opportunities for simplification

- Create a clearer content shell with shared article, card, archive, profile, project, and utility primitives.
- Separate visual tokens from component behavior and remove derived or unused token values.
- Unify theme/preference state behind one small preference module.
- Extract modal and focus-trap behavior into consistent patterns.
- Move view toggles and preference behavior behind shared progressive-enhancement components.
- Separate responsive layout rules from reusable component styles.
- Establish a strict front matter profile for new content while creating migration fallbacks for legacy posts.
- Normalize and document the category/tag model after measuring their actual use.
- Use Jekyll collections or data for stable resource types instead of page-local markup.
- Preserve URL contracts in a redirect or permalink manifest before changing layout structure.
- Add build-time link/HTML validation and targeted accessibility checks for representative templates.
- Establish an archive policy for old content: preserve, update, redirect, or mark as historical.

## Technical risks

- A redesign that changes Jekyll output paths or permalink handling may break 622 indexed URLs.
- The local Ruby/Bundler dependency state is already not reproducible in this environment.
- Generated icon and CSS assets can be accidentally committed or left stale.
- Search and theme behavior may regress if templates or base URLs change.
- Comments and external issue-term behavior may depend on exact URLs.
- Third-party scripts can undermine privacy, performance, CSP, or offline rendering.
- Increasing JavaScript or interaction complexity may weaken static-site simplicity.
- A wholesale front matter migration could alter Jekyll's interpretation of dates, categories, tags, excerpts, or images.
- Replacing responsive or accessible patterns can regress low-vision, keyboard, or mobile users.
- Dependency automation can auto-commit changes without enough visual or integration verification.
- The archive contains incomplete, outdated, and low-quality historical content that may not respond uniformly to a single visual treatment.
- Repeated theme combinations make manual accessibility testing expensive.

## Redesign objective questions

1. What should the redesign accomplish first: better long-form reading, stronger lead discovery for practical resources, improved author credibility, or a more coherent modern identity?

2. Which audience segment is most important to optimize for: MSP practitioners, SMB administrators, enterprise EUC architects, or visitors arriving for a specific technical problem?

3. What are the top tasks that visitors must be able to complete in 30 seconds on desktop and mobile?

4. Should the archive remain a central part of the new hierarchy, or should recent and evergreen material be elevated above the chronological feed?

5. Which content should be considered evergreen and authoritative versus historical or potentially outdated?

6. Should category and tag taxonomies remain, merge, or be replaced? Which taxonomy terms currently drive meaningful discovery?

7. Is the fixed sidebar still appropriate, or should the redesign use a simpler header and more focused navigation?

8. Is the author profile meant to be the primary trust signal, or should individual articles and project work carry the strongest emphasis?

9. Should Projects, About, Community, and Blog remain separate top-level destinations, and what should their relative priority be?

10. How much of the existing dark/light/accessibility/personalization behavior is part of the required experience?

11. Are the 622 posts all in scope for visual compatibility, or is the redesign permitted to limit its first implementation to representative new and high-traffic templates?

12. Which analytics or search signals are available to identify high-value pages, entry paths, and common failure states?

13. Are exact permalink preservation and redirect-free navigation mandatory for all existing posts?

14. Which third-party integrations are essential: comments, analytics, Gumroad, Mermaid, RSS, search, or social sharing?

15. What is the acceptable migration scope for front matter, assets, and historical image markup?

16. What browser, assistive technology, viewport, and accessibility support levels are required at launch?

17. Is performance or Core Web Vitals constrained by a target, and is there a baseline to compare against?

18. Is the redesign a visual refresh within the same Jekyll architecture or an opportunity to change publishing and implementation architecture?

19. What is the required publishing workflow for authors: Markdown only, Jekyll Compose, a CMS, or automated GitHub workflow?

20. What is the success measure for the redesign: task completion, search use, time to relevant article, content reuse, conversion to projects/community, or simply reduction in perceived redesign debt?
