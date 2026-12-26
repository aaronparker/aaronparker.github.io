# Redesign Implementation Plan

## Status and review gates

This is a proposed plan for review, not permission to implement or deploy. It uses the [project brief](00-project-brief.md), [requirements](02-requirements.md), [current-state assessment](01-current-state.md), [design directions](04-design-directions.md), and [design system](05-design-system.md).

The requirements and design system describe the intended information hierarchy, but there is no separate `03-information-architecture.md` in the repository. Confirm the navigation labels, subject model, curated selections, and route map before implementing those parts; this plan does not assume a separate information architecture was approved.

The Technical Monograph direction was selected, but the design system explicitly requires review of a coherent homepage, article, projects index, and mobile navigation before implementation. Approve representative visual comps and any deviations from the specification first.

The requirements call for 90 days of pre-redesign analytics and search data. Determine whether sufficient historical data exists and agree the launch gate if it does not. Technical baseline and safe preparatory work need not wait for the full measurement period, but do not claim the baseline is complete or set numerical targets without it.

## Architecture and compatibility

### Current implementation

Jekyll 4.4 and Liquid build a static GitHub Pages site. `_layouts/base.html` supplies the document shell, scripts, and integrations; `_layouts/default.html` adds the current sidebar, top bar, main landmark, and footer. Post, blog, category, tag, page, profile, redirect, and 404 layouts compose beneath them.

The 622-post count is a discovery snapshot, not a hard-coded target. Posts have explicit permalinks, while `_config.yml` also defines a fallback pattern. Featured categories and tags are output collections; projects are data in `_data/projects.yml`; the search index is built from post data.

Tailwind v4 scans sources declared in `assets/css/main.css` and generates ignored `assets/css/style.css`. Browser JavaScript is unbundled. `npm run build` also regenerates fonts and tracked icon includes; generated icons are owned by `scripts/copy-icons.js`.

The deployment workflow builds on pushes to `main` for selected paths, runs an auto-commit step, and publishes the Pages artifact. Its path filter does not include every root page or `_data/`; redesign changes in those paths need a deliberate deployment-trigger fix and a non-production validation path.

### Target technical shape

Retain Jekyll, Liquid, Markdown, existing plugins, the static build, and the current data-driven project model. Render essential identity, navigation, archive, article, and project content as HTML; use small, page-scoped scripts only for enhancement. Do not introduce a framework, CMS, runtime API, new taxonomy, or automatic content migration.

Keep the base shell and compose the new masthead, footer, search, shared page header, article row, project entry, pagination, and article subcomponents as focused includes. Separate content selection from presentation where practical, and preserve the existing include inputs or update all callers together.

Use semantic CSS tokens for surfaces, text, links, focus, typography, and spacing. Keep existing content hooks and Tailwind source discovery. Prefer incremental component replacement to a wholesale rewrite of the 3,000-line stylesheet; remove an old rule only after its remaining callers and appearance modes have been checked.

Keep Lunr, Rouge, Utterances, and opted-in Mermaid unless a tested, separately approved replacement is required. Review whether the existing zoom dependency supports the specified dialog and keyboard behaviour before choosing to adapt or replace it. Load optional scripts conditionally and preserve their non-JavaScript fallbacks.

### Routes and pagination: critical constraint

`index.html` currently uses `_layouts/blog.html`, which consumes `paginator.posts`. `posts.md` instead uses the `list` layout. `_config.yml` sets `paginate_path: /:num/`; do not assume `/posts/` is the paginator or that assigning the homepage to `home` preserves numbered pages.

Proposed compatibility approach: retain `index.html` as the root pagination source and branch its composition on paginator page number. Page one renders the approved identity-led home plus the first page of the chronological stream and a link to page two; generated numbered pages render the corresponding writing list with existing previous/next paths.

Prove that approach against the installed `jekyll-paginate` version in an isolated build before altering the shell. Compare the first, second, and final pages, ensure every post is reachable once in the chronological sequence, and verify `/posts/` and `/archive/` independently.

If it cannot preserve those contracts, stop for review of an alternative; do not silently change URLs or add a pagination plugin.

Capture actual output routes, redirect destinations, canonical tags, article heading IDs, feed entries, and sitemap entries from a production-mode baseline. Compare generated outputs by normalized URL and semantic values, not by volatile build timestamps. Explicitly approve any intentional changes and their redirects before launch.

### Shared contracts

- Preserve front matter and missing-value handling for images, attribution, `srcset`, descriptions, dates, `outdated`, `series`, `series_part`, `related_posts`, `no_toc`, `image_zoom`, `mermaid`, and `comments`.
- Preserve post headings and anchors, content text, category and tag collection routes, static pages, redirects, RSS, sitemap, canonical and social metadata, structured data, legal links, and project destinations.
- Keep Utterances issue mapping stable: its configured `issue-term` is `url`. Check the resolved canonical URL and existing comment thread on representative articles before changing any route or origin.
- Honour saved `theme` and `accessible` state. Preserve `accent-theme`, `blog-view`, and `projects-view` behaviour until their product decisions and migrations are explicitly approved.
- Maintain Kramdown hooks including `.note`, `.tip`, `.warning`, `.danger`, `.figcaption`, `.lead`, `.smaller`, `.stretch-table`, and image-only paragraph spacing. Preserve existing interactive article utilities.
- Use `relative_url` or equivalent base-path-aware output for local links, assets, search, pagination, and redirects. Verify both root and non-empty base paths.

## Milestones

Each milestone is independently reviewable and testable once its stated dependencies are met. Suggested files are not permission to change unrelated content. A milestone is done only when its required checks pass or an explicitly recorded blocker prevents claiming completion.

### M0. Establish baseline and protect compatibility

**Objective and scope:** Produce a reproducible snapshot of the existing site and a small set of high-risk fixtures before changing templates.

**Likely files:** `Gemfile.lock`, `package-lock.json`, `_config.yml`, `.github/workflows/jeykll-ci.yml`; new focused checks under `scripts/` or a test directory, if approved. Store baseline reports outside published site output.

**Tasks:**

- Reproduce the documented Node 20 and Ruby 3.4.3 build; resolve missing local gems without changing dependency versions unnecessarily. Record tool versions and baseline failures.
- Build the untouched site in production mode. Inventory output paths, aliases and redirect targets, canonicals, sitemap and feed entries, post anchors, collection routes, and pagination sequence.
- Select real fixtures for old and recent posts, missing optional metadata, code, tables, images and attribution, series, TOC, Mermaid, comments, and the embedded AVD builder. Include 404, redirects, archive, projects, and collections.
- Record representative desktop and mobile performance and third-party requests; inventory existing analytics availability and privacy/consent posture. Begin the agreed 90-day measurement where historical data is insufficient.
- Prototype the root-pagination approach in an isolated branch or temporary build outside production files; document an approved route map and any discrepancies between source intent and generated output.

**Dependencies:** Plan review; baseline measurement does not depend on visual implementation.

**Acceptance criteria:** Every baseline post and generated route is inventoried; pagination pages, redirect targets, comments mapping, and known broken links are documented separately from redesign regressions. Visual comps and unresolved product choices have explicit owners and review gates.

**Required tests:** `npm ci`, `npm run build`, and `JEKYLL_ENV=production bundle exec jekyll build`; build again with a non-empty `--baseurl`. Compare route and metadata manifests and run a representative pagination walk. Inspect generated asset changes before keeping any.

**Definition of done:** A reviewer can reproduce the baseline, identify existing failures, and distinguish them from new regressions. No assumption is made that historical analytics or a successful local Ruby build already exists.

### M1. Add repeatable regression checks and CI coverage

**Objective and scope:** Turn the baseline into automated protection before changing the experience.

**Likely files:** `scripts/`, a focused test directory, `package.json`, lockfiles only if a new test dependency is approved, and `.github/workflows/jeykll-ci.yml` or a dedicated validation workflow.

**Tasks:**

- Add checks for route and redirect manifests, feed/sitemap membership, canonical output, post anchor preservation, pagination coverage, and representative metadata. Keep fixtures and expected results reviewable.
- Add targeted generated-HTML and internal-link checks with an explicit, reviewed baseline of existing failures. Do not suppress newly introduced failures.
- Run validation on pull requests without deployment or auto-commit. Extend deployment path coverage to root content, `_data/`, collections, configuration, and relevant build inputs; keep production deployment restricted to its existing approved trigger.
- Establish deterministic browser smoke checks for keyboard, responsive overflow, and core journeys. If a browser test runner is introduced, pin it and document install/run steps.

**Dependencies:** M0 baseline and approved pagination compatibility proof.

**Acceptance criteria:** CI fails for a deliberately broken representative URL, redirect, canonical, anchor, or navigation link; it does not deploy from a validation run. Baseline exceptions have owner, reason, and scope.

**Required tests:** Run the checks against baseline and against temporary negative fixtures; execute production and non-empty-baseurl builds. Verify workflow triggers using representative changed paths.

**Definition of done:** Checks run locally and in CI with documented commands; the baseline is reviewable and no unrelated generated files are committed.

### M2. Tokens, typography, and appearance foundation

**Objective and scope:** Introduce the approved visual foundations without removing current reading features or preferences.

**Likely files:** `assets/css/main.css`, `_includes/head.html`, `assets/js/dark-mode.js`, `assets/js/accent-theme.js`, `scripts/copy-fonts.js`, `package.json`, `package-lock.json`.

**Tasks:**

- Add semantic light, dark, and accessible tokens and typography roles from the design system. Verify font licences, package availability, weights, subsets, and fallbacks before introducing proposed self-hosted fonts.
- Consolidate first-paint and runtime appearance logic where safe. Define a state transition table for system light/dark, saved `theme`, `accessible`, storage failure, and accent settings.
- Retain existing preference controls and values pending a separate removal decision. Keep forced-colours, reduced-motion, print, and legacy component hooks working during the transition.
- Keep Tailwind `@source` paths complete; ensure any new CSS imports are supported by the existing build. Do not edit ignored compiled CSS as source.

**Dependencies:** M1; visual token and font review.

**Acceptance criteria:** Existing pages remain usable across appearances, saved settings survive reload, and essential content displays when fonts or storage are unavailable. Token combinations meet the contrast thresholds in the design system.

**Required tests:** `npm run build:css` and a production Jekyll build; measure text, control, focus, notice, and syntax contrast in each actual state. Test fresh, saved, invalid, and blocked storage; system appearance changes; forced colours; reduced motion; and font-load failure.

**Definition of done:** The foundation and migration behaviour are documented, accessible modes are not weakened, and no preference or content hook is silently retired.

### M3. Site shell and navigation

**Objective and scope:** Replace the fixed sidebar presentation with the approved masthead while preserving routes and keyboard access.

**Likely files:** `_layouts/base.html`, `_layouts/default.html`, `_includes/sidebar.html`, new masthead/navigation includes, `_includes/footer.html`, `assets/css/main.css`, `assets/js/sidebar.js`, `assets/js/keyboard-shortcuts.js`.

**Tasks:**

- Create shared desktop and mobile navigation from the reviewed destination map; retain About, Community, Projects, Archive, RSS, social, contact, and legal routes in appropriate locations.
- Use a progressively enhanced inline mobile disclosure where possible; preserve usable primary links with JavaScript disabled. Keep search and appearance controls accessible.
- Preserve the skip target and unique main landmark; reconcile shortcuts and focus handling with the new shell. Retain back-to-top and reading-progress behaviour until individually reviewed.
- Test open-menu viewport changes and ensure no stale body lock or stranded focus. Retire sidebar assets only after all references and preferences are accounted for.

**Dependencies:** M2 and approved navigation/visual comps.

**Acceptance criteria:** All existing essential destinations and new primary destinations are reachable by keyboard, touch, and without JavaScript; there is no fixed desktop sidebar. Focus, current-page state, and disclosure state remain accurate.

**Required tests:** Keyboard and screen-reader smoke tests; 393, 427, 768, 1024, 1280, and 1440 CSS-pixel views; 300% zoom from 1280 CSS pixels; no-JavaScript and resize-with-menu-open tests. Run route/link checks and `npm run build:css`.

**Definition of done:** Shared shell renders correctly on all layout families, and removal candidates have no unreviewed lost functionality.

### M4. Reading shell and article metadata

**Objective and scope:** Deliver the reading-first article structure without rewriting articles or changing their links.

**Likely files:** `_layouts/post.html`, new article header, metadata, notice, series, and sharing includes, `_includes/related-posts.html`, `assets/css/main.css`.

**Tasks:**

- Extract focused includes for header, metadata, outdated notice, series, sharing, author, and related work; preserve selection logic and the maximum of six deduplicated related posts.
- Support both image and no-image articles, retain valid responsive sources and attribution, and separate title text from hero imagery. Respect incomplete historical front matter.
- Preserve authored IDs and heading structure, publication and modification date semantics, outdated overrides, series ordering, comments defaults, and deep links.
- Retain accessible callouts, prose, legacy image paragraph styling, print output, and the AVD builder; avoid inferring that a recently changed file guarantees maintained content.

**Dependencies:** M2 and M3.

**Acceptance criteria:** Representative old, recent, sparse, hero, related, series, and comment-enabled articles render without content loss, invented metadata, duplicate IDs, or changed URLs.

**Required tests:** Compare baseline body text, headings/anchors, metadata, canonicals, related order, and comments mapping. Exercise explicit outdated true/false and fallback; test print and narrow/zoomed layouts; run `npm run build:css`.

**Definition of done:** Article compatibility checks pass and a reviewer approves both image and no-image rendered examples.

### M5. Technical content and media

**Objective and scope:** Make code, wide tables, screenshots, galleries, and diagrams reliable across input and appearance modes.

**Likely files:** `assets/css/main.css`, `assets/js/code-blocks.js`, `assets/js/zoom.js`, `_includes/mermaid.html`, `_layouts/base.html`, and narrowly scoped new enhancements if needed.

**Tasks:**

- Preserve Rouge output and implement visible, labelled copy controls with exact source text, status feedback, keyboard-scrollable overflow, and no dependence on colour.
- Keep semantic tables and header associations; add labelled, keyboard-accessible local scrolling only when needed. Preserve original media links, captions, alt text, image dimensions where known, and non-JavaScript access.
- Implement keyboard-operable image zoom with modal focus containment/restoration and a full-size alternative; reduced motion removes animation, not functionality. Decide whether to retain or replace medium-zoom only after testing.
- Preserve Mermaid source on network or rendering failure. Provide an author-controlled mechanism for meaningful textual alternatives; audit and separately prioritise legacy diagrams rather than inventing descriptions.

**Dependencies:** M4.

**Acceptance criteria:** Technical content is not clipped or altered; copy and zoom expose success/failure; diagrams remain recoverable and essential meaning has an authored alternative where required. Content corrections require separate review.

**Required tests:** Compare copied whitespace and line endings with source, test clipboard rejection and JavaScript disabled, scroll long code and tables by keyboard, and test image links and zoom with reduced motion. Block Mermaid CDN and test source fallback; inspect contrast in every appearance and print.

**Definition of done:** Fixture pages and edge states pass with no content loss; any missing legacy alternatives are recorded with an explicit remediation or release decision.

### M6. Single table of contents and related navigation

**Objective and scope:** Make article navigation usable at all breakpoints without duplicating generated IDs.

**Likely files:** `_layouts/post.html`, a TOC include, `assets/js/toc.js`, `_includes/related-posts.html`, `assets/css/main.css`.

**Tasks:**

- Preserve the Kramdown-generated TOC as the single source and progressively place or present it as an inline disclosure or wide-screen rail without duplicate ID clones.
- Honour `no_toc` and missing/empty TOCs; keep links and heading offsets usable without JavaScript. Treat active-section highlighting as optional enhancement.
- Retain explicit bare-filename matching through `where_exp` and `contains`, then tag fallback, ordering, exclusions, and deduplication for related posts.

**Dependencies:** M4; M5 is independent after M4.

**Acceptance criteria:** One accessible TOC exists when authored, none when opted out or absent; links target original headings, and related content has no duplicates or empty section.

**Required tests:** Test no-JavaScript TOC, all breakpoints, keyboard navigation, anchor offsets, long contents, no TOC, and `no_toc`. Check unique IDs and explicit-plus-tag related selection against fixtures.

**Definition of done:** Article navigation passes automated checks and manual keyboard and screen-reader review.

### M7. Search and discovery interactions

**Objective and scope:** Preserve existing post search while adding the specified accessible states and contextual results.

**Likely files:** `_includes/search-modal.html`, `assets/js/search.js`, `assets/js/search-index.json`, `assets/js/keyboard-shortcuts.js`, `_layouts/base.html`, `assets/css/main.css`.

**Tasks:**

- Keep Lunr search over title, excerpt, and categories; add date and tags deliberately to the generated index and index configuration if approved for result context. Preserve escaped output and base-path-aware links.
- Implement loading, result count, no-results, fetch/index failure, and retry states; provide an archive route. Make the dialog focus-managed, closable with Escape, and restore the opener.
- Keep `/` and Cmd/Ctrl+K from intercepting typing in editable fields. Keep Writing, topic, and Archive discovery available without JavaScript.

**Dependencies:** M3 and M1; may proceed alongside M4–M6.

**Acceptance criteria:** Search returns relevant existing posts and clearly distinguishes no matches from an unavailable index; no dialog control is focusable when closed.

**Required tests:** Search titles, excerpts, categories, and any newly indexed fields; test empty query, no hits, failed fetch, retry, keyboard shortcuts, focus return, and non-empty base URL. Disable JavaScript and verify alternative discovery.

**Definition of done:** Search states and fallback pass browser and keyboard tests without breaking existing indexed URLs.

### M8. Homepage, writing, and archive

**Objective and scope:** Implement identity-led home and coherent writing discovery while preserving the complete chronological archive and numbered routes.

**Likely files:** `index.html`, `_layouts/home.html`, `_layouts/blog.html`, `_layouts/list.html`, `_layouts/tag-list.html`, `_includes/post-card.html`, `posts.md`, `archive.md`, `_config.yml`, selected `_data/` files, `assets/css/main.css`.

**Tasks:**

- Implement the M0-proven root pagination approach, including a chronological first page and accessible next link. Preserve `/2/` onward, previous/next paths, and the distinct `/posts/` and `/archive/` destinations.
- Build the approved homepage from factual identity, curated articles/projects, topic routes, recent writing, and community links. Use explicit curated references to existing items with safe missing-reference handling.
- Reuse an editorial article-row include across writing and collection pages without altering category or tag collection rules. Retain legacy grid/list functionality until its disposition is approved.
- Define category, tag, curated subject, and maintained/evergreen roles with the owner. Add only reviewed mappings; never silently relabel or reclassify posts.

**Dependencies:** M0 pagination proof, M1, M3, M7, approved information hierarchy and curated selections.

**Acceptance criteria:** A new visitor can reach expertise and selected work; all published posts remain reachable chronologically and by existing topic routes; no numbered page or collection route disappears.

**Required tests:** Compare complete baseline post and pagination manifests, including first/last item and page boundaries. Test `/`, `/2/`, final page, `/posts/`, archive, category, and tag in root and non-empty-baseurl builds; test keyboard and no-JavaScript journeys.

**Definition of done:** The route comparison is clean, approved content is factual, and the homepage and writing flows pass design and accessibility review.

### M9. Projects, profile, and community

**Objective and scope:** Present verified work and independent professional identity without turning project entries into a new documentation system.

**Likely files:** `projects.md`, `_data/projects.yml`, `_layouts/about.html`, `_layouts/page.html`, `about.md`, `community_review.md`, relevant `_data/` profile files, new project-entry include.

**Tasks:**

- Render concise project entries from existing data, retaining every canonical destination and meaningful image. Add optional audience, platform, status, and article references only when verified and approved.
- Provide selected projects on the homepage and the full index at its current route. Preserve the existing project view preference until a separate decision authorises migration.
- Reuse page and profile components for About and Community, retaining career, publication, presentation, award, contact, and employer-independence context. Do not fabricate outcomes or maintenance status.

**Dependencies:** M3 and approved content/curation; selected-project homepage integration depends on M8.

**Acceptance criteria:** Existing project destinations and profile/community evidence remain available; unknown status or relationships are omitted rather than implied.

**Required tests:** Compare project links and data with baseline, including external destinations and empty optional fields. Walk homepage-to-project-to-canonical and profile-to-contact journeys with keyboard and at mobile widths.

**Definition of done:** Project and profile content is owner-reviewed, accurately sourced, accessible, and available at preserved routes.

### M10. Integration, privacy, and performance

**Objective and scope:** Verify interactions among page families, third-party services, and publishing infrastructure before release.

**Likely files:** `_includes/my-head.html`, `_includes/my-body.html`, `_includes/my-scripts.html`, `_includes/utterances-comment.html`, `_layouts/base.html`, CI workflow files, relevant asset and build scripts.

**Tasks:**

- Audit Cloudflare analytics, Utterances, Gumroad, Mermaid, and other external requests for purpose, failure isolation, and the agreed privacy/consent posture. Do not add tracking or claim consent compliance without approval.
- Measure homepage, article, projects, and archive on mobile and desktop against M0; inspect font, image, layout shift, transfer size, and optional script costs. Investigate regressions rather than inventing numeric budgets.
- Verify RSS, sitemap, social metadata, structured data, redirects, SEO, search index, legal pages, comments mapping, and the interactive AVD utility in a production build.
- Confirm generated icon/font ownership and CI deploy triggers; ensure optional services cannot block essential content.

**Dependencies:** M5–M9.

**Acceptance criteria:** No unexplained material performance regressions, missing integration, unapproved new tracking, or content-blocking external failure remains. Privacy and baseline gaps are explicitly owned.

**Required tests:** Automated route, HTML, link, feed, sitemap, and metadata checks; browser network-failure simulation; representative performance runs under recorded conditions; comments and builder smoke tests; production and base-path builds.

**Definition of done:** Integration findings are resolved or documented with owner-approved release decisions and a reproducible comparison to M0.

### M11. Release readiness and handover

**Objective and scope:** Validate the full experience, secure approval, and define a reversible release without deploying as part of this plan.

**Likely files:** `.github/workflows/jeykll-ci.yml`, `README.md`, relevant publishing documentation, and `DESIGN.md` only after the actual shipped system is ready to document.

**Tasks:**

- Complete the cross-browser, keyboard, screen-reader, forced-colours, reduced-motion, reflow, touch, print, and no-JavaScript matrix. Capture known issues and owner-approved exceptions.
- Re-run the baseline comparison for all post URLs, aliases, redirect targets, headings, canonical tags, feed, sitemap, and numbered pages. Review any approved changes individually.
- Document publishing and build commands, token and include ownership, preference migration, data curation, generated assets, monitoring, rollback, and the actual final design. Do not replace incumbent `DESIGN.md` with an unshipped proposal.
- Review the 90-day baseline status, privacy decisions, visual comps against rendered pages, and unresolved accessibility or content issues. Approve release separately.

**Dependencies:** M10 and all preceding acceptance criteria.

**Acceptance criteria:** All critical journeys and compatibility gates pass, release exceptions are explicitly approved, and the previous deployable artifact or revision can be restored without rewriting content or URLs.

**Required tests:** Full production build and complete regression suite; root and non-empty-baseurl verification; manual representative assistive-technology and real-device checks. Re-run changed-post Vale/codespell checks where content was actually changed.

**Definition of done:** The owner has reviewed the rendered site, test evidence, monitoring plan, and rollback procedure; implementation is ready for a separate deployment decision.

## Verification matrix

| Area | Required evidence |
|---|---|
| Routes and content | Complete baseline-to-candidate manifest, intentional redirect review, article anchor comparison, feed and sitemap membership |
| Responsive | 393, 427, 768, 1024, 1280, and 1440 CSS pixels; 300% zoom from 1280; minimum effective layout width 393px; no page-level overflow except permitted local technical-content scrolling |
| Accessibility | Keyboard-only journeys; visible focus; screen-reader landmarks, names and status; 4.5:1 normal text, 3:1 large text and required control boundaries/focus; forced colours and accessible mode |
| Progressive enhancement | Navigation, article, archive, TOC and project destinations work without JavaScript; search and optional media expose clear failure states |
| Preferences | Light, dark, accessible, OS preference, persisted keys, blocked storage, reduced motion, and any approved preference migration |
| Technical content | Exact code copy; wide table semantics and scrolling; image links, alt text and zoom; Mermaid failure and authored alternatives; TOC and related selection |
| Platform | Production and non-empty-baseurl builds; supported current desktop and mobile browsers; print; Pages CI without accidental deployment |
| Performance and privacy | Repeatable mobile/desktop measurements against M0; external request inventory; approved analytics and consent posture |

Automated accessibility and HTML checks are supporting evidence, not proof of accessibility. Agree the exact browser and assistive-technology combinations before release; include at least one real screen-reader/keyboard pairing and representative mobile touch use.

## Risks, decisions, and mitigations

| Risk or assumption | Mitigation or decision |
|---|---|
| Root homepage replacement breaks `jekyll-paginate` numbered output. | Prove root pagination first; compare all generated pages and ordering. Preserve page-one chronology as well as curated home content. |
| Historical permalinks, headings, redirects, or comment threads change. | Compare actual baseline output, preserve front matter and URL-based Utterances mapping, and review each intentional exception. |
| No separately approved information architecture or curated content inventory exists. | Confirm labels, taxonomy roles, featured work, and route map before M3/M8/M9; omit unsupported claims and relationships. |
| Design system is specified but visual comps and font licences are not approved. | Review coherent comps and font evidence before visible implementation; use fallbacks until selected assets are verified. |
| Ninety days of suitable historical metrics may not exist. | Inventory available data, start collection if needed, and obtain an explicit launch decision; defer fixed success targets until the baseline is valid. |
| Local Ruby gems were missing during discovery. | Establish a reproducible baseline in M0; record actual failures rather than treating an unbuilt site as validated. |
| Legacy content has incomplete alt text, data, or accessible diagram descriptions. | Preserve source and links, create authored remediation backlog, and obtain explicit launch decisions for material gaps; do not fabricate alternatives. |
| Removing accent, view toggles, progress, or shortcuts breaks user choices. | Keep current behaviour until a separate decision, migration, and regression tests are approved. |
| External services, clipboard, fonts, or local storage fail. | Isolate enhancements, surface errors, keep static content available, and test each failure mode. |
| Generated assets or deployment automation introduce unrelated changes. | Review build diffs; modify icon sources, not generated SVGs; separate PR validation from deployment and review workflow path filters. |
| Automated checks miss usability or content problems. | Combine full route checks with real rendered samples, human accessibility review, and owner validation; record known baseline defects separately. |

## Review decisions before implementation

1. Approve the milestone order and the root-pagination compatibility approach after the baseline proof.
2. Confirm navigation labels, taxonomy roles, curated entries, project metadata ownership, and how unknown maintenance status is presented.
3. Approve representative homepage, article, project, and mobile navigation comps, plus proposed font licences and appearance choices.
4. Decide whether accent and grid/list preferences, reading progress, or shortcuts should change; retain them until a migration is approved.
5. Confirm the 90-day measurement and privacy approach, supported browser/assistive-technology matrix, and launch criteria for known legacy accessibility gaps.
6. Approve the validation and deployment workflow changes, rollback owner, and a separate release decision.
