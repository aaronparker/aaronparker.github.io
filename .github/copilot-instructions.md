# Repository guide

## Build and checks

```bash
npm ci
bundle install
npm run build                 # fonts, icons, and CSS
bundle exec jekyll build      # production site to _site/
bundle exec jekyll serve      # local site with rebuilds
```

After changing HTML templates or CSS, run `npm run build:css` so Tailwind detects the classes and updates `assets/css/style.css`. `npm run build` regenerates fonts, vendor JavaScript, icons, and CSS. Icon generation overwrites files in `_includes/icons/`; change `scripts/copy-icons.js` when updating generated icons.

There is no configured unit-test runner or single-test command. For a focused check of one post or draft, run:

```bash
vale sync
vale --no-wrap _posts/<post-file>.md
codespell _posts/<post-file>.md --ignore-words=.codespell-ignore
```

Replace the path with the file being checked. CI runs Vale and codespell on changed Markdown files under `_posts/` and `_drafts/`.

## Architecture

- This is a Jekyll 4.4 site with a local theme. `_config.yml` configures plugins, defaults, collections, and permalinks; layouts and includes are implemented in this repository rather than a remote theme.
- Layouts compose from `_layouts/base.html`, which owns the document shell, shared scripts, and global modals, through `_layouts/default.html`, which adds the top navigation and centered page shell. Page layouts provide post, blog, category, tag, home, about, and redirect views; reusable UI lives in `_includes/`.
- Posts and drafts are Markdown files with Jekyll front matter. Featured categories and tags are collections. The about page reads resume, profile, publication, presentation, and award data from `_data/`.
- Tailwind CSS v4 is configured in `assets/css/main.css` and compiled to the ignored `assets/css/style.css`. The CSS-first configuration includes the typography plugin, custom dark and accessible variants, theme tokens, and `@source` paths used to discover utility classes.
- The JavaScript has no bundler: files in `assets/js/` are standalone browser modules loaded by the base layout. Search uses Lunr and the generated `assets/js/search-index.json`; image zoom uses medium-zoom. `scripts/` copies npm-provided fonts and vendor libraries into `assets/` and generates SVGs in `_includes/icons/`.
- The post layout supports either a hero image with overlaid title and metadata or a standard post heading. It also composes optional TOC, outdated-content notice, series navigation, sharing, author bio, and comments.

## Repository-specific conventions

- Keep this file LF-only; do not add carriage-return (`\r`) characters. Leave each Markdown paragraph on one physical line and rely on the editor's visual soft wrapping.

### Styling and themes

- Tailwind scans the paths declared by `@source` in `assets/css/main.css`. When adding markup outside those paths, update the source list so its utility classes are emitted.
- Dark mode (`.dark`), accessible mode (`.accessible`), and accent themes (`.theme-{name}`) are classes on `<html>`. Their preferences are persisted in local storage. Accent colors are controlled by `--color-accent`, `--color-accent-dark`, and `--color-accent-deepest`.
- Accessible mode uses a high-contrast yellow accent (`#fde047`). Theme values and component colors are defined in `assets/css/main.css`; use those tokens rather than introducing parallel accent colors. The top navigation and main content share a centered maximum width.
- `.post-content` uses Tailwind Typography. If a Tailwind utility overrides a component rule, add the necessary rule outside `@layer` blocks at the bottom of `assets/css/main.css`.
- Image-only paragraphs in `.post-content` have dedicated spacing and line-height rules near the bottom of `main.css`; preserve those selectors when changing article image markup.

### Content and Jekyll

- Posts use `/:categories/:year-:month-:day-:title/` permalinks. Keep descriptions concise for SEO and social previews. Post images can include responsive `srcset` values and attribution.
- The generic page layout defaults to `max-w-4xl`; set `full_width: true` in front matter to use the centered shell's full width. The about layout uses the same width cap and adds a responsive TOC.
- `featured_categories` publish at `/:name/`; `featured_tags` publish at `/tag-:name/`. Blog pagination is 12 posts per page at `/:num/`.
- `page.outdated: true` forces the outdated-content notice; `false` suppresses it. Otherwise the notice appears when the last-modified year is at least two years old.
- A post with `image.path` renders its title and metadata over the hero image; without an image, it uses the standard post heading. Keep image attribution in `image.attribution` and its responsive sources in `image.srcset`.
- `page.series` enables navigation across posts with the same series value, ordered by `series_part`.
- Post sharing controls are rendered after the article body (LinkedIn, Bluesky, and copy-link). Comments use Utterances and default to enabled for posts; set `comments: false` to disable them.
- Jekyll's `post.path` includes `_posts/`, while `related_posts` front matter stores bare filenames. Match related paths with `where_exp` and `contains`, not exact `where` matching.
- Liquid does not support ternary operators. Use `{% if %}`, `{% else %}`, and `{% endif %}` for conditional output.
- The blog grid/list toggle stores its preference in local storage under `blog-view`. Preserve the `.posts-list` class and its unlayered CSS rules when changing that view.

### Theme behavior

- `dark-mode.js` reads the saved light/dark choice and system preference. Accessible mode overrides dark mode; switching modes updates the classes and saved preferences.
- `accent-theme.js` reads and writes `localStorage['accent-theme']` and applies `.theme-{name}` to `<html>`.
- `toc.js` moves Kramdown's `#markdown-toc` into the layout's TOC containers and uses an `IntersectionObserver` to highlight the active heading. Below `xl`, posts show the toggle from `md` upward; about pages show it at all widths.
- `keyboard-shortcuts.js` maps `/` to search, `?` to the shortcuts dialog, `d` to dark mode, arrow keys to pagination, and `Esc` to closing dialogs.

### Icons and visual behavior

- SVG icons are included from `_includes/icons/`. The build script copies upstream icons and adjusts their strokes/fills to `currentColor`; make generated changes in `scripts/copy-icons.js`.
- The post table of contents is sticky at `xl` and wider; blog cards use one column on mobile, two on tablet, and three on desktop.
- If rebuilt CSS appears unchanged in a browser, force-refresh the stylesheet or add a temporary query string to its URL to bypass the browser cache.

## Agent workflows

- Issues and specs are local Markdown files under `.scratch/`; follow `docs/agents/issue-tracker.md`.
- For domain vocabulary and architecture decisions, follow `docs/agents/domain.md`. Read the glossary and relevant ADRs when present; proceed if they do not exist.
