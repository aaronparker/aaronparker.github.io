# Redesign Requirements

## 1. Strategic requirements

### SR-1: Personal brand first

The redesigned experience must present Aaron Parker as a technical expert before presenting the site as only a blog.

- The homepage must establish his role, fields of expertise, and credible work.
- About, Writing, Projects, and Archive must have distinct purposes.
- Articles and projects must act as evidence of expertise, not as disconnected lists.

### SR-2: One clear primary action

The primary intended action must be exploration of Aaron's work and expertise.

- The homepage must provide clear routes to selected articles and projects.
- Professional and community evidence must be reachable in a small number of interactions.
- The site must not compete for the visitor's attention through multiple equal calls to action.

### SR-3: Supporting publication, developer, and knowledge roles

The technical publication, project hub, and digital-garden functions must support the personal-brand purpose.

- Topic and archive pages must make technical knowledge easy to find.
- Project pages or entries must explain value and link to canonical work.
- Connected ideas may be used to improve discovery but must not replace clear navigation.

### SR-4: Independent brand stewardship

The site must present Aaron's experience independently from his current employer or external product branding.

- Employment and project history must be factual.
- The site must not imply that current employer work or products are personal claims.
- Contact and professional links must lead to the independent personal brand.

## 2. Primary and secondary audiences

### AU-1: Primary audience

The site must be optimised for MSP, SMB, enterprise, and end-user computing practitioners who need practical technical knowledge.

### AU-2: Secondary audience

The site must also serve:

- Technical leaders and recruiters
- Conference and community organisers
- Open-source adopters and contributors
- Long-term peers and readers
- Prospective partners

### AU-3: Audience signals

Templates must make the intended audience clear without over-personalising or fragmenting the content.

- Article metadata must show topic, date, and maintenance/relevance status.
- Project summaries must identify the intended practitioner or use case.
- Profile content must distinguish expertise, selected work, and career history.

## 3. Visitor journeys

### JR-1: Homepage to expertise

A first-time visitor must be able to identify Aaron's expertise and open a representative project or article from the homepage.

### JR-2: Problem-driven article discovery

A visitor must be able to search or browse from a topic into a relevant technical article.

### JR-3: Professional evaluation

A recruiter, organiser, or collaborator must reach a concise profile, selected work, career evidence, and contact or professional links.

### JR-4: Project discovery

A visitor must reach a project or tool summary and follow a clear outbound route to the canonical repository or documentation.

### JR-5: Subject exploration

A visitor must move between related articles and maintained resources without losing the original topic context.

### JR-6: Historical article access

A visitor reaching an old or bookmarked article must receive clear historical context and routes to newer or related material where appropriate.

### JR-7: Mobile and keyboard journeys

The journeys must remain complete on mobile and through keyboard and screen-reader interaction.

## 4. Information architecture

### IA-1: Required top-level destinations

The information architecture must include distinct destinations for:

- Profile and expertise
- Writing or articles
- Projects
- Archive or history
- Community and professional contact

The exact labels and level of prominence require validation, but the purposes must remain distinct.

### IA-2: Homepage structure

The homepage must establish:

- Identity and role
- Areas of expertise
- Selected work
- Recent or maintained writing
- Projects or tools
- Professional and community routes

The latest-post feed must not be the sole homepage identity.

### IA-3: Writing hierarchy

The writing experience must support:

- Curated subject areas
- Featured or maintained articles
- Recent articles
- Chronological archive
- Series
- Category and tag navigation
- Search
- Related work

### IA-4: Taxonomy roles

The redesign must define:

- Which fields are categories
- Which fields are tags
- Which subjects receive curated landing pages
- Which relationships are explicit
- Which relationships are generated

Unused or duplicated taxonomy values must not be presented as primary discovery controls.

### IA-5: Archive preservation

The complete 622-post archive must remain available and discoverable.

- Existing article permalinks must remain unchanged or receive reviewed redirects.
- The archive must support chronological and topic-based access.
- The redesign must not silently remove or demote historical content.
- Historical status must be visible when the article is old or intentionally marked outdated.

## 5. Project requirements

### PR-1: Showcase format

Projects must use a concise showcase format with:

- Name
- Summary
- Intended use or audience
- Main technologies or platform
- Status
- Canonical link
- Relationship to relevant articles

### PR-2: Selected-project emphasis

The homepage or profile must include a curated set of representative projects. The full project index must remain available.

### PR-3: Canonical external destinations

The site must clearly label repository, documentation, demo, or download links and direct visitors to the canonical destination.

### PR-4: Maintenance context

Project status must be accurate and explicit. The interface must not imply active maintenance without evidence.

### PR-5: Project-to-content linking

Relevant project entries must connect to explanations, announcements, or articles that provide context.

### PR-6: Project scope

The redesign must not attempt to replace external project documentation or turn every project into a duplicative page unless a project brief establishes that need.

## 6. Article requirements

### AR-1: Reading-first templates

Article templates must prioritise:

- Title and summary
- Author and publication context
- Topic and category
- Reading time
- Publication and update dates
- Table of contents
- Article body
- Related work
- Sharing and comments
- Accessibility and print support

### AR-2: Publication metadata

Article presentation must distinguish:

- Original publication date
- Last update date
- Current or maintained status
- Historical or potentially outdated status
- Series position
- Related articles

The metadata contract must handle 622 posts with inconsistent historical front matter.

### AR-3: Evergreen and maintained content

The interface must make a maintained or evergreen resource discoverable without applying unsupported labels to all old content.

### AR-4: Historical context

An article that may be outdated must show the warning before the main instructions, without hiding the original content or changing the URL.

### AR-5: Table of contents

The table of contents must remain usable on small and large viewports and must reflect the article's actual heading hierarchy.

### AR-6: Code and technical media

The redesign must preserve or improve:

- Code language labels
- Copy controls
- Line or structure aids
- Horizontal overflow handling
- Tables
- Embedded diagrams
- Images and image zoom
- Captions and attribution

### AR-7: Historical content quality

Redesign work must not rewrite or silently correct article copy. A content cleanup stage must be separate and explicitly scoped.

## 7. Personal brand requirements

### PB-1: Brand hierarchy

Personal identity must appear consistently across the homepage, profile, article bylines, project summaries, and professional links.

### PB-2: Evidence-led profile

Profile copy must use concise evidence rather than unsupported superlatives:

- Technical fields
- Practical experience
- Selected writing
- Selected projects
- Community and professional roles

### PB-3: Career history

Career history should remain available in a concise, supportive format. It must not dominate the homepage.

### PB-4: Boundary from employment

The site must clearly present Aaron's independent work and professional history without implying employer endorsement.

### PB-5: Voice

The written voice must remain technical, practical, direct, and community-oriented.

### PB-6: Contact and professional routes

The experience must provide routes for:

- LinkedIn or another professional profile
- GitHub or community work
- Speaking or writing enquiries
- Professional or advisory conversations
- RSS or email follow-up if available

## 8. Content discovery requirements

### CD-1: Navigation

Primary navigation must expose the core purposes without requiring visitors to infer the difference between Blog, Projects, Community, and About.

### CD-2: Search

Search must:

- Support titles, summaries, and topics
- Present sufficient context for each result
- Be usable by keyboard
- Announce result count
- Recover gracefully when the index cannot load

### CD-3: Curated discovery

The homepage and subject pages must expose curated collections rather than only the latest 10 posts.

### CD-4: Related content

Related work must be relevant, deduplicated, and based on explicit and topic relationships.

### CD-5: RSS and crawler discovery

RSS, sitemap, canonical metadata, social metadata, and crawler-visible navigation must remain intact.

### CD-6: Legacy route discovery

The redesign must preserve or redirect URLs for the entire article archive and known static pages.

## 9. Features to retain

The requirements retain the following unless a measured replacement proves better:

- Jekyll and static GitHub Pages delivery
- RSS and sitemap
- Search
- Categories and tags
- Article archive
- Project data
- Dark/light themes
- Accessible high-contrast mode
- Responsive and print layouts
- Reduced-motion and increased-contrast support
- Table of contents
- Series
- Related posts
- Sharing
- Comments
- Code copy
- Image zoom
- Outdated-content warning
- Back-to-top and keyboard navigation

## 10. Features to remove or reduce

The following are candidates for removal only after replacement or evidence:

- Excessive accent-theme customisation
- Sidebar-led identity at a scale that reduces content and navigation clarity
- Duplicated grid/list controls
- Repeated state or preference logic
- Homepage-only latest-post hierarchy
- Taxonomy labels with no user value
- Generic social and utility controls that do not support the agreed journeys
- Generic project cards that do not explain value or status

No URL, article, accessibility affordance, or useful project route should be removed merely for visual simplification.

## 11. Accessibility and usability

### UX-1: Responsive

The completed redesign must provide complete, usable layouts across representative mobile, tablet, desktop, and large-desktop widths.

### UX-2: Keyboard

All navigation, search, project links, article controls, dialogs, themes, and preference controls must work with a keyboard.

### UX-3: Focus

Dialogs and off-canvas navigation must trap and restore focus correctly.

### UX-4: Screen readers

Landmarks, headings, labels, live regions, button state, and navigation state must be available and unambiguous.

### UX-5: Contrast

The accessible mode must remain available and must not be weakened by future accent or visual systems.

### UX-6: Motion

The redesign must respect `prefers-reduced-motion` and must not use motion as the only carrier of state or meaning.

### UX-7: Print

Representative technical articles must remain readable and navigable in print.

### UX-8: Zoom and reflow

Article and navigation layouts must remain usable at browser text zoom and narrow reflow widths.

## 12. Technical and operational requirements

### TR-1: Static architecture

The implementation should preserve Jekyll and GitHub Pages unless a documented migration decision supersedes them.

### TR-2: Build pipeline

The frontend build and Jekyll build must remain reproducible in documented development and CI environments.

### TR-3: Generated assets

Authored CSS, generated CSS, fonts, icons, and vendor JavaScript must have clear ownership and regeneration instructions.

### TR-4: Front matter compatibility

New templates must include fallbacks for missing or inconsistent historical front matter.

### TR-5: URL compatibility

No existing known permalink may break as a result of redesign work.

### TR-6: External dependencies

Third-party scripts must have a documented purpose and must not block core content or reading.

### TR-7: Test coverage

The redesign should add representative checks for:

- Build success
- HTML structure
- Internal links
- Required redirects
- Accessibility
- Responsive smoke tests
- Search behavior
- Code and article templates

## 13. Performance and privacy

### PP-1: Core content first

Article, profile, project, and navigation content must not wait for optional third-party scripts.

### PP-2: Asset efficiency

Images must use appropriate sizes and lazy loading. Third-party embeds must remain optional or lazy-loaded.

### PP-3: Baseline

A pre-redesign performance baseline should be recorded for representative homepage, article, project, and archive pages.

### PP-4: External scripts

Analytics and comments must not interfere with reading or navigation and must have an explicit privacy and consent posture consistent with the site.

## 14. Success metrics

### SM-1: Baseline

Before redesigning, record at least 90 days of analytics and search data for:

- Organic and direct sessions
- Entry pages
- Homepage interaction
- Internal search
- Article completion or reading depth
- Project outbound clicks
- 404 and redirect volume
- Professional/community outbound routes
- Core Web Vitals

### SM-2: Brand discovery

Track the percentage of sessions reaching the profile, selected work, projects, or professional links within the first few interactions.

### SM-3: Article usefulness

Track search success, article reading depth, related-article navigation, and routes from articles to projects or profile work.

### SM-4: Project discovery

Track project-page visits, canonical outbound clicks, and relevant article-to-project transitions.

### SM-5: Qualified attention

Track outbound professional, speaking/community, GitHub, LinkedIn, and contact events. Avoid reporting raw outbound clicks as trust or professional outcomes.

### SM-6: Archive health

Track orphaned or low-discovery posts, 404 volume, redirect use, outdated warnings, and visits to maintained or curated collections.

### SM-7: Accessibility and performance

Track representative accessibility audits and performance baselines across mobile and desktop.

### SM-8: Review cycle

Set numeric targets after the baseline period. Report on six-month and twelve-month comparisons rather than comparing a redesigned period to an undefined current state.

## 15. Acceptance criteria

The project brief and requirements are complete when:

- The primary purpose and primary audience are unambiguous.
- The distinction between profile, publication, project, and archive is explicit.
- Visitor journeys have observable entry and exit points.
- Project and article schemas are defined at a usable level.
- The archive and URL compatibility requirements are stated.
- Accessibility, performance, privacy, and technical constraints are testable.
- Success metrics have a baseline and review period.
- No implementation or visual design work is included.
