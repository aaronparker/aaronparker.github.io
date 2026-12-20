# Redesign Project Brief

## Purpose

Redesign stealthpuppy.com as Aaron Parker's personal technical brand, with the site's writing, projects, community work, and professional experience presented as interconnected evidence of expertise.

The primary purpose is to help relevant visitors understand who Aaron is, what he knows, and what work he has produced, then provide clear routes into useful articles and projects. Technical publication, the open-source project hub, and the digital-garden concept are supporting functions, not competing homepage identities.

## Decision Basis

This brief is based on the current-state assessment and the following agreed preferences:

- Personal technical brand is the first priority.
- The most important visitor action is exploring Aaron's work and expertise.
- Projects should be presented as a concise showcase with brief summaries and outbound destinations.
- The full article archive is a core asset and must remain discoverable.
- Success is measured primarily by trust and qualified professional attention.
- Qualified attention may include speaking, writing, advisory, community, engineering leadership, or open-source opportunities.
- Expertise evidence should combine hands-on work, published writing, community leadership, and career history.
- Career history should be present but supportive rather than dominant.
- The site should clearly distinguish Aaron's independent identity and stewardship from his current employer.

## Positioning options considered

### Option A: Personal technical brand

Position Aaron as the central expert, with articles and projects proving the depth of his work.

**Advantages:** Clarifies identity and creates a coherent place for career, writing, projects, and community activity. Supports professional and speaking opportunities.

**Risks:** Over-personalisation could turn practical resources into biography, and the site could become harder to use as a publication.

**Decision:** Recommended. It best satisfies the agreed primary goal and can support the other functions without allowing them to compete for the same role.

### Option B: Technical publication

Position the site as a leading end-user computing and automation publication.

**Advantages:** Strong article discovery and established search authority. The archive can remain central.

**Risks:** Weakens the personal-brand outcome and makes author identity and professional work secondary. A publication masthead can also create unnecessary expectations about editorial breadth and production frequency.

**Decision:** Support as a secondary mode.

### Option C: Developer or open-source hub

Position the site around projects, tools, scripts, and documentation.

**Advantages:** Clear utility for practitioners and better visibility for open-source work.

**Risks:** The broad project collection is currently too shallow to function as the primary destination, and some projects link to independent documentation outside this repository.

**Decision:** Support through concise project showcase pages and outbound destinations.

### Option D: Digital garden

Position the site around connected ideas, topics, and continuously maintained notes.

**Advantages:** Makes accumulated knowledge easier to explore and gives older work renewed context.

**Risks:** A garden metaphor can reduce findability and imply maintenance status that the archive does not currently guarantee.

**Decision:** Use selectively through topic collections and connections. Do not make "digital garden" the main public position.

## Primary purpose

The redesigned website should answer five questions quickly:

1. Who is Aaron Parker?
2. What technical fields does he work in?
3. What credible work has he produced?
4. Where can a visitor read, use, or learn more about that work?
5. How can the right person contact or follow him?

The homepage should be a brand and evidence entry point, not only a chronological blog feed.

## Primary audience

### Technical decision-makers and practitioners

- MSP operators
- SMB and enterprise end-user computing specialists
- Modern management, virtual desktop, application packaging, and automation engineers
- Windows and macOS device-management practitioners

This audience is likely to arrive with a technical problem or a specific project in mind. Their experience should lead to relevant evidence, articles, and tools.

## Secondary audiences

- Recruiters and technical leadership seeking a current and credible view of expertise
- Conference, podcast, community, and publication organisers evaluating speaking or writing work
- Open-source contributors and project adopters
- Peers and long-term readers seeking known topics or historical context
- Prospective partners interested in Aaron's practical engineering experience

## Visitor journeys

### 1. Establish expertise

Visitor arrives through a homepage or search result, understands Aaron's role and focus areas, scans selected work, and follows an article or project that validates the first impression.

### 2. Solve a technical problem

Visitor searches or browses for a topic, filters into an article or evergreen resource, reads it, and finds a route to a related project or topic.

### 3. Evaluate professional work

A recruiter, organiser, or prospective collaborator opens the profile, reviews selected projects and writing, checks career history, and finds a contact or professional link.

### 4. Discover open-source work

Visitor reaches Projects or a project reference, understands the problem it solves and its maintenance status, then follows the canonical external repository or documentation.

### 5. Explore a subject

Visitor enters through a topic, category, or linked article and moves between related content, recent work, and maintained/evergreen resources.

### 6. Revisit the archive

Visitor searches for historical technical knowledge or navigates an older URL, receives enough context to assess relevance, and discovers more current related work where available.

## Content discovery requirements

- Make the main navigation explain the difference between About, Writing, Projects, and Archive.
- Put the strongest and most relevant work in curated collections rather than relying only on publication date.
- Preserve chronological discovery for the complete archive.
- Use current and maintained status as a discovery signal, not as an unsupported judgement for every page.
- Use topics across categories, tags, series, and related articles with clear purpose.
- Keep evergreen resources easy to identify.
- Preserve search and improve result context so visitors understand why a page is relevant.
- Preserve direct URLs and redirect any changed legacy route deliberately.
- Make related work and article continuation prominent without turning every page into a dense graph.

## Projects

Projects should demonstrate capability and provide a direct route to the canonical work.

Each project entry should answer:

- What is the project?
- What problem does it solve?
- Who is it for?
- Which technologies or workflows does it involve?
- What status is it in?
- Where can the visitor learn more or use it?

Projects should remain outward-facing showcases rather than a replacement CMS or documentation system. Selected projects should be included in a curated home-page or profile view, with the full project index available through primary navigation.

## Technical articles

Articles are evidence of expertise and should remain readable, navigable, and usable.

The new architecture should organise articles through a clear hierarchy:

- Curated subject areas
- Evergreen or maintained articles
- Recent writing
- Chronological archive
- Series and related articles
- Categories and tags with distinct roles

Every article should preserve the full historical permalink and provide enough metadata to understand the publication date, maintenance status, topics, and relationship to newer work.

## Personal branding

Personal branding should be:

- Credible and evidence-based
- Specific to end-user computing, automation, virtualisation, modern management, and practical engineering
- Independent of employer branding
- Useful rather than promotional
- Consistent across the profile, selected work, project summaries, article author presentation, and professional links

Career history should support the expertise claim through selected responsibilities and outcomes, not dominate the homepage or replace the working evidence.

## Distinctiveness

The site should feel distinctive because it combines:

- Two decades of practical technical writing
- Deep end-user computing expertise
- Hands-on projects and open-source work
- A clear technical voice based on implementation experience
- A useful archive, not a generic portfolio
- Current perspective alongside historical knowledge
- Community contribution as part of professional identity

The redesign should not rely on novelty, trend, or personality effects alone.

## Retain

- Static Jekyll architecture
- Preserved post URLs and permalink contracts
- RSS and sitemap
- Article metadata and reading support
- Table of contents, series, and related-post navigation
- Search
- Dark/light and accessible modes
- Reduced-motion and high-contrast support
- Print behavior
- Category and tag discovery
- Archive access
- Project data separated from presentation
- Comments, sharing, and code copy
- Outdated-content warning
- Existing responsive article and project utilities

## Remove or reduce

- Homepage emphasis on a generic chronological feed as the primary brand experience
- Personalised accent rainbow and excessive theme customisation if user research does not establish a clear value
- Fixed-sidebar decoration that obscures content or dilutes the main navigation
- Duplicated grid/list implementations
- Duplicated theme and modal state logic
- Overloaded utility navigation and redundant social/profile surfaces
- Taxonomy clutter without a clear role
- Generic project cards that do not explain value or status
- Personal-page copy that repeats the same biography in several places

Potential removals remain subject to analytics, accessibility, and direct visitor feedback. Removal should not compromise archive URLs or useful features before replacement.

## Success indicators

Success should be measured across brand trust, discovery, usefulness, and professional outcomes.

- Organic visitors reach a curated subject or project destination after a top-level brand or content entry.
- Readers complete or meaningfully scan representative technical articles.
- A higher percentage of first-time sessions reach the About, Projects, or selected-work areas.
- Search is used successfully and abandoned less frequently.
- Curated evergreen pages receive stronger engagement than a uniform latest-post feed.
- Older articles receive more correct routes to maintained or related work.
- Project pages produce a measurable outbound click to repositories or canonical documentation.
- Qualified professional enquiries, speaking/community invitations, or technical leadership conversations increase.
- Lighthouse or an equivalent performance baseline improves while article templates remain accessible.
- JavaScript and interaction requirements do not prevent core reading or navigation.
- Permalink monitoring reports no accidental 404 or redirect loss.

Because there is no agreed analytics baseline in the repository, a 90-day baseline period should precede fixed numeric targets. The first redesign stage should instrument only the metrics required to evaluate these outcomes and then set targets for six-month and twelve-month comparisons.

## Constraints

- Jekyll remains the publishing platform unless the objectives and migration risks justify a broader change.
- Existing post and project URLs must be preserved or deliberately redirected.
- The static-site and GitHub Pages architecture should remain practical.
- The redesign must preserve accessibility, responsive reading, keyboard use, print, search, RSS, sitemap, and historical content.
- Existing content should not be rewritten or reclassified silently.
- `DESIGN.md` is incumbent documentation and must not constrain the future visual direction.

## Deliverables from this stage

- A replacement project brief
- A testable requirements set
- A subsequent information architecture and visual direction stage

This stage does not include implementation, visual design, migration scripts, or content rewriting.
