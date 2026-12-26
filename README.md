# stealthpuppy.com

## Browser smoke tests

Build the root-URL production site and run the Chromium smoke tests locally:

```bash
npm ci
bundle install
npx playwright install --only-shell chromium
npm run build
JEKYLL_ENV=production bundle exec jekyll build
npm run test:browser
```

The suite serves `_site/` on `127.0.0.1:4173`, blocks third-party requests, and fails on page errors or failed same-origin requests. It selects a searchable homepage article from the generated index. Run it before rebuilding with a base URL. CI installs Chromium's system dependencies with `npx playwright install --with-deps --only-shell chromium`.

The supported minimum is 393 CSS pixels of effective layout width, including after zoom. The 427px viewport approximates 300% zoom from a 1280px-wide desktop viewport; it is not an automated browser-zoom test.

## License

<a rel="license" href="http://creativecommons.org/licenses/by-nc-sa/4.0/"><img alt="Creative Commons License" style="border-width:0" src="https://i.creativecommons.org/l/by-nc-sa/4.0/88x31.png" /></a><br />This work is licensed under a <a rel="license" href="http://creativecommons.org/licenses/by-nc-sa/4.0/">Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License</a>.
