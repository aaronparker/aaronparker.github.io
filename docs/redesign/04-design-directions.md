# Design Directions

## Purpose

This document proposes three fundamentally different UX and visual directions for the redesign of stealthpuppy.com. Each direction treats the existing Jekyll site as a static publishing system and applies the approved [project brief](00-project-brief.md) and [requirements](02-requirements.md).

These are direction-level concepts, not visual designs or implementation specifications. They do not require a redesign of the content archive at the same time.

The directions deliberately avoid a new fixed left sidebar, generic portfolio grids, decorative dashboard panels, and a purely chronological homepage.

## Direction 1: The Technical Monograph

### Core design concept

Present stealthpuppy.com as Aaron's ongoing technical publication: a measured, authoritative body of work where his profile, projects, and articles feel like parts of one intellectual record.

The visual metaphor is an edited professional monograph rather than a magazine, portfolio, or software interface. Its character comes from strong publication hierarchy, carefully chosen typography, precise rules, and a restrained technical accent.

The archive remains a core asset. The homepage moves away from "latest posts" as the dominant idea and instead leads with selected expertise, major subject areas, and representative work.

### Intended audience experience

A visitor should immediately understand three things:

- Aaron is a practitioner with deep, lived expertise.
- The site contains useful technical knowledge.
- The strongest work is easy to find, with the full archive available without dominating the experience.

For a practitioner, the site feels calm and credible. For a recruiter or organiser, the profile and selected work feel quickly evaluable. For a long-term reader, it retains the useful qualities of a serious publication.

### Visual identity

- **Typeface:** an editorial serif for article titles and long-form reading, paired with a compact grotesk or humanist sans for interface copy and metadata.
- **Editorial scale:** prominent but controlled display sizes, strong line-height contrast, and no oversized marketing-style claims.
- **Colour:** warm off-white reading surfaces, near-black text, muted steel-gray metadata, and one precise accent such as deep red or technical blue.
- **Surfaces:** mostly paper-like fields and hairline rules, with no heavy shadows or nested cards.
- **Marks:** simple section numbers, publication date marks, topic labels, and an understated return to Aaron's name and identity.
- **Tone:** exact, mature, useful, and independent.

Dark mode should remain a reading mode rather than a neon or dashboard variation. It can invert the paper and ink colors while preserving the same hierarchy.

### Navigation model

Use a compact horizontal masthead across the top of the page:

1. Aaron Parker or the stealthpuppy identity
2. Writing
3. Projects
4. About
5. Archive
6. Search

Topic and subject navigation live below the masthead or on a dedicated Writing page. They are not repeated in every header.

Article navigation uses breadcrumbs, a compact topic index, an in-page table of contents, and end-of-article related work. On large screens, the article has a narrow left margin for metadata and a right rail for the table of contents. Neither rail becomes a fixed application sidebar.

### Homepage structure

A useful monograph homepage might run in this order:

1. Brief identity statement with a factual role and expertise summary.
2. A short list of principal fields, for example modern management, virtual desktops, automation, and application deployment.
3. Selected work: two or three projects and two or three representative articles.
4. A curated Writing section organised by subject rather than by publication date.
5. Recent writing with a clear link to the full archive.
6. A short professional and community close, with selected speaking, writing, or open-source evidence.

The homepage should not place a large image or headline carousel ahead of the identity statement.

### Article page structure

- The article begins with a concise title, summary, topic, publication date, update date, and reading time.
- Historical-status context appears before the body.
- The main text uses a wide but readable measure, typically around 65-75 characters.
- Code, tables, diagrams, and images are first-class editorial elements rather than full-bleed decorations.
- The table of contents is an optional rail on desktop, a compact expandable block on smaller screens, and ordinary in-document links without JavaScript as a fallback.
- Related work appears after the article in explicit "Continue in..." or "Related projects" groups.
- Comments and sharing remain available but do not compete with reading.

### Projects page structure

Projects use an editorial index rather than a card gallery:

- A compact project register at the top.
- Rows or split entries containing name, intended audience, problem solved, platform, status, and canonical link.
- A small number of featured projects receive expanded editorial summaries.
- Each entry links to one or more relevant articles.
- Outbound repository or documentation links are clearly labelled.

The project name and purpose carry more weight than imagery or visual effects.

### Responsive design behaviour

- On wide screens, the masthead remains horizontal and article metadata/TOC occupy separate margins.
- At medium widths, the right TOC becomes an inline expandable block.
- On small screens, the masthead condenses to name, menu, and search.
- Article and project text move to one column; project status and links stay in a readable summary block.
- No desktop content should depend on hover.

### Accessibility considerations

- Maintain strong heading and focus-order hierarchy.
- Keep article contrast high in warm-light and dark reading modes.
- Use text for publication and maintenance status, not only color.
- Avoid hiding TOC links behind animation-only controls.
- Retain visible print styles and clear internal link destinations.
- Respect reduced motion and high-contrast system settings.

### Strengths

- Strongest fit for a serious technical publication and personal authority.
- The full archive can coexist with curated material.
- Article reading is the clear hero experience.
- Easy to defend as a professional and community resource.
- Lowest conceptual risk for a broad range of visitors.

### Weaknesses

- May feel conventional if the typography and editorial hierarchy are not strongly characterised.
- A weak project selection process could leave Projects underweighted.
- The homepage requires disciplined curation because there is no natural "feature event".
- Two decades of inconsistent article presentation make metadata treatment especially important.

### Trade-offs

This direction balances all four roles but does not maximise any one of them. It is strongest for readers and professional evaluators and weaker for a highly interactive or prominent project hub.

## Direction 2: The Fieldwork Interface

### Core design concept

Present the site as Aaron's practical technical workspace: a precise, scanable index of tools, procedures, decisions, and evidence. The experience feels as if a senior practitioner organised a large body of operational knowledge.

This direction takes "fieldwork" as its physical and digital referent: technical manuals, lab notebooks, system diagrams, annotated outputs, and useful reference tables. It is not a simulated terminal or a wallpaper of IDE elements.

The central idea is that visitors enter by problem, system, or project and can scan the evidence before committing to a deep read.

### Intended audience experience

A practitioner should feel oriented quickly:

- What environment or platform is this for?
- Is this currently maintained?
- What is the procedure or reference?
- Where is the tool or source of truth?
- Where does this relate to Aaron's broader work?

For recruiters and organisers, the interface should still expose the identity and selected work, but the primary visual energy comes from evidence and usefulness rather than biography.

### Visual identity

- **Typeface:** a compact grotesk or neo-humanist sans for interface labels, paired with a practical monospace face for code, technical values, and identifiers.
- **Reading type:** body copy remains in a highly legible sans or neutral humanist serif when it improves dense reading.
- **Colour:** near-black or warm white base, cool gray structural lines, and a small set of functional colours with explicit meanings.
- **Accent:** one field-specific signal, such as safety orange or dark cyan, used for active controls and canonical links.
- **Surfaces:** flat sections, ruled groups, and bordered data regions rather than rounded cards.
- **Marks:** status labels, topic codes, short source identifiers, and simple field notation.
- **Tone:** direct, rigorous, operational, and intentionally unpromotional.

Theme modes should be implemented as light and dark working surfaces, not as an elaborate accent marketplace.

### Navigation model

Use a persistent horizontal utility header and a problem-oriented discovery area:

- Home or expertise overview
- Browse by platform or capability
- Writing
- Projects
- Archive
- Search

The strongest navigation concept is an index view rather than nested page menus:

- Platform or topic facets
- Current/evergreen status
- Content type
- Year
- Project or tool relationship

Search should be prominent in the utility header and available as a command-style overlay.

There is no fixed sidebar. Section indexes can appear within a page and become compact jump controls on mobile.

### Homepage structure

1. A concise identity line and role statement.
2. A large practical search control, with suggested queries and popular subjects.
3. A "Browse by environment" area: Microsoft Intune, Windows 365, Azure Virtual Desktop, application lifecycle, automation, and macOS.
4. A small set of maintained or frequently used resources.
5. Featured projects in an operational register.
6. Recent publications and archive entry points.
7. A brief evidence footer linking profile, speaking/community work, and professional contact.

The homepage functions as a front door to knowledge, not a publication cover.

### Article page structure

- A compact document header identifies title, environment, topic, status, author, and dates.
- A jump index appears near the title and remains useful across the page.
- The article uses a narrow reading column with a wider code or diagram column where the content permits.
- Procedures use clear subheads, steps, callouts, and expected outcomes.
- Historical warnings and update notes sit in visible document-status regions.
- Series and related procedures appear as ordered records, not a card wall.
- Article completion and "next useful step" links lead to a tool or related project.

This direction can make complex articles easier to scan, but the extra structure must not turn every short post into a form.

### Projects page structure

Projects become a filterable technical register:

- Platform or ecosystem
- Project type
- Status
- Audience
- Canonical destination

The list can switch between compact rows and expanded evidence without creating two separate content models. Each project entry includes the problem, implementation context, relationship to articles, and external destination.

Selected projects can occupy a homepage "field kit" area, but the full index remains primary.

### Responsive design behaviour

- Wide screens support a main reading column and separate in-page reference rail.
- Medium screens reduce facets and show one or two filter groups at a time.
- Small screens turn filters and index jump controls into explicit accordions or bottom sheets.
- Tables convert to labelled rows or horizontal scroll only when the relationship cannot be represented safely otherwise.
- Search and primary navigation remain reachable in the mobile header.

### Accessibility considerations

- Status must use text and icons, not only colors or shapes.
- Facets need clear labels, native controls, and visible selected states.
- The command/search overlay needs robust focus management and result announcements.
- Code, tables, and diagrams require the same contrast and zoom support as plain text.
- Operational callouts should not rely on amber or red alone.
- The interface should preserve a no-JavaScript browse path.

### Strengths

- Makes a very large archive feel more usable.
- Strong fit for practitioners entering with a problem or platform.
- Projects and technical resources can be presented with real status and context.
- Search and filtering can increase problem resolution and project discovery.
- Distinctive without relying on decorative portraiture or oversized marketing typography.

### Weaknesses

- A dense or overly system-like interface can reduce trust or feel like an app.
- Facets and status labels require disciplined content taxonomy work.
- Project and article schemas become more complex.
- Too much visible structure can make short or historical articles feel over-engineered.
- The personal-brand role can become secondary unless biography and selected work remain prominent.

### Trade-offs

This is the strongest direction for problem solving and project discovery. It is the weakest when the goal is a deeply personal, lyrical, or editorial brand experience, and it requires the most new content governance.

## Direction 3: The Expertise Atlas

### Core design concept

Present stealthpuppy.com as Aaron's map of expertise: an evolving, connected record that shows where his work came from, how it relates, and what he is doing now.

The experience is not a literal network graph. It is an evidence-led portfolio narrative organised around themes, selected trajectories, and linked bodies of work.

The strongest visual device is structure: a changing editorial layout, asymmetrical evidence placements, and clear pathways between biography, projects, topics, and articles.

### Intended audience experience

The visitor should experience the site as a guided exploration rather than a library or software console:

- Start with a distinctive statement of expertise.
- Select a subject or work area.
- Encounter representative outcomes and writing.
- Follow links into a deeper topic or project.
- Finish with a sense of the person, not only the publications.

This direction is especially strong for professional evaluation because it can show breadth and coherence.

### Visual identity

- **Typeface:** a characterful display sans or humanist serif for identity, paired with a neutral grotesk for navigation and a robust serif or sans for reading.
- **Scale:** a deliberate contrast between a small, factual information layer and a few large editorial moments.
- **Colour:** one warm neutral base, a deep navy or forest structural color, and a limited set of topic colors assigned to real subject areas.
- **Layout:** asymmetrical but ordered compositions, ruled lanes, split columns, and strong section transitions.
- **Surfaces:** white-space-led, with some borderless evidence blocks and restrained full-width sections.
- **Marks:** topic paths, dates, project type, and "selected work" labels rather than abstract decorations.
- **Tone:** assured, reflective, connected, and practical.

The topic colors are editorial categories, not user-selectable themes. They do not become the dominant visual field.

### Navigation model

Use a slim global header plus one of two contextual navigation patterns:

- Topic pages with clear neighboring subjects
- Project or profile pages with a "From here" path

The global destinations remain:

1. Work
2. Writing
3. Expertise
4. Archive
5. Search

Navigation should reveal an evolving identity and content map, not just a list of pages.

On long profile or topic pages, an in-page anchor index replaces an application-style sidebar. Article pages use a more conventional reading header.

### Homepage structure

1. A prominent identity statement with a compact factual role summary.
2. A "Selected trajectories" or "Areas of expertise" section that opens into major subjects.
3. A featured project story with context and outward link.
4. A featured article or series that demonstrates current thinking.
5. A timeline or selected work view spanning writing, projects, speaking, and professional milestones.
6. A way into the complete archive and long-term topic routes.

The homepage should not become a full career timeline. The timeline is a selected evidence view, not a complete resume.

### Article page structure

- The article retains a clear title, summary, and metadata header.
- A contextual "This article is part of" section connects it to a topic and series.
- The reading column remains narrow and stable.
- Supporting evidence from projects or prior writing appears as a right-hand or end-of-article route.
- Historical context is explicit but not overstated.
- Related articles are grouped by subject trajectory, for example:
  - Start here
  - Implementation
  - Troubleshooting
  - Current tools

The page should feel connected without turning every paragraph into a link or graph node.

### Projects page structure

Projects are presented as selected work stories:

- A small project statement and intended audience
- A featured project narrative with context, constraints, and outcomes
- A compact register of additional projects
- Related articles and tools linked in each project entry
- Direct repository, documentation, or demonstration actions

This direction can adapt to future case studies because project entries share a stable evidence structure. It requires fewer cards and more intentional editorial sequencing.

### Responsive design behaviour

- Wide screens use asymmetrical evidence layouts without making text unpredictable.
- Medium screens reduce split compositions and preserve a clear reading sequence.
- Small screens present identity, expertise areas, selected work, and paths in that order.
- Mobile article pages use a standard reading column with no forced side journeys.
- Project actions remain visible and persistent enough to find after the summary.

### Accessibility considerations

- Asymmetry must never change heading or reading order.
- Topic color must be redundant with text labels.
- Split and overlapping layouts should collapse without inaccessible absolute positioning.
- Selected timeline items need semantic dates and headings.
- Contrast, focus, and text zoom remain independent of the editorial composition.
- Links should describe the destination rather than relying on "Explore".

### Strengths

- Strongest expression of personal brand and professional coherence.
- Projects and articles can reinforce one another as evidence.
- The experience can feel distinctive and memorable without decorative excess.
- A selected work view can serve recruiters, organisers, and peers well.
- Topic trajectories support a digital-garden role in a controlled way.

### Weaknesses

- The hardest direction to scale across 622 unevenly structured posts.
- High-value curation is required across every topic and career stage.
- A timeline or linked knowledge narrative can become subjective or promotional.
- It risks prioritising the brand story over practitioner utility.
- It requires strong content editing to avoid overstatement or duplicated biography.

### Trade-offs

This direction maximises personal distinctiveness and professional evaluation. It is weaker for immediate problem solving unless article and topic discovery are exceptionally strong.

## Comparative summary

| Dimension | Technical Monograph | Fieldwork Interface | Expertise Atlas |
|---|---|---|---|
| Primary hierarchy | Identity, selected work, subjects, archive | Identity, search, topics, resources, projects | Identity, trajectories, projects, writing |
| Navigation | Compact masthead plus topic and in-page navigation | Masthead plus filters, search, and indexes | Slim header plus contextual topic and work paths |
| Typography | Editorial serif plus restrained sans | Compact sans plus monospace accents | Characterful identity type plus practical text faces |
| Layout | Ruled editorial compositions and reading margins | Flat working grids and reference lanes | Asymmetrical evidence-led sections |
| Colour | Warm neutral, ink, one technical accent | Neutral base with functional status colors | Neutral base with restrained subject colors |
| Homepage | Identity, evidence, subjects, recent work | Identity, search, environments, maintained work | Identity, trajectories, selected work, writing |
| Article | Publication-like long-form reading | Procedure-oriented reference reading | Contextual knowledge journey |
| Projects | Editorial register and selected summaries | Filterable technical register | Selected case studies and evidence trail |
| Main strength | Credibility and archive balance | Fast problem solving | Personal distinction and professional evaluation |
| Main risk | Convention or weak curation | Interface density | Curation and scale |

## Recommendation

**Direction 1: The Technical Monograph** is the best initial recommendation.

It aligns most closely with the approved brief: personal expertise remains central, while practical reading and the full archive receive equal respect. It is also the least disruptive route to preserving 622 articles and the existing Jekyll information model.

It is not recommended for immediate implementation. It should first be tested in a design review against real evidence:

- One representative article from 2005
- One recent long-form article
- One code-heavy article
- The profile/About journey
- The current project index
- Archive, topic, search, and mobile navigation

The review should verify whether the monograph feels authoritative rather than conventional and whether projects have enough prominence.

If the review shows that users primarily arrive to solve a problem, Direction 2 should replace or supplement the recommendation. If the review shows that professional evaluation and long-term body-of-work coherence dominate, Direction 3 is the stronger candidate.
