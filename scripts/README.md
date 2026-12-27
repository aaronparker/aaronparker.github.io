# Site regression checks

The generated-site checks protect existing routes, redirects, canonical URLs, representative page and social metadata, article heading anchors, internal links, Atom feed membership, sitemap membership, and root pagination. They run against the production Jekyll output at both the root URL and a non-empty base URL.

Run the check after building the site:

```bash
JEKYLL_ENV=production bundle exec jekyll build
npm run test:site
JEKYLL_ENV=production bundle exec jekyll build --baseurl /ci-base
npm run test:site -- --baseurl /ci-base
```

The compatibility fixture is `baseline/site-regression-fixture.json`. It records the existing non-article routes, redirects, sitemap routes, canonical exceptions, article heading anchors, and current legacy internal-link failures. New articles are validated dynamically against the search index, generated article pages, feed, sitemap, and pagination. Any new internal-link failure makes the check fail.

Pagination sitemap entries are checked dynamically, including when a new page is needed. Older fixtures may still list numbered routes; those entries are ignored in the static sitemap comparison. Base-URL checks detect local links that omit the prefix, while explicit absolute production URLs continue to resolve against the production root.

The separately maintained `baseline/site-metadata-fixture.json` records representative article and page titles, descriptions, publication dates, and social metadata. URL-valued metadata is checked against the selected base URL. Review and update this fixture manually when an intentional metadata change affects a representative page; `npm run baseline:site` does not overwrite it. `npm run test:site` also runs focused negative tests for missing, duplicate, and changed metadata.

When an intentional static route, redirect destination, canonical exception, sitemap route, existing article heading anchor, or legacy internal-link exception changes, review the generated output and update the fixture with `npm run baseline:site` after a production build. Review the fixture diff and include it with the change; do not update it automatically in CI.

The pull-request workflow has read-only repository permissions and performs no commit or deployment. The Pages deployment workflow separately watches Jekyll content, configuration, data, assets, and build inputs.
