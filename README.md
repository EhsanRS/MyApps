# Biomeders Apps

An independent app catalogue for https://apps.biomeders.nl with Relay at /relay/, CytoCount at /cytocount/, FigSmith at /figsmith/ and a data notice at /privacy/. Cloudflare serves each file directly. A small Worker at /api/count aggregates usage in an EU D1 database. A daily cleanup removes old rows. No VPS, separate hostnames, Docker or always-on database server are needed.

## Deploy from GitHub

Pushes to `main` build and test all registered apps and run a Cloudflare dry run. The publish step stays off until you run it manually or opt into automatic publishing.

1. Check that `biomeders.nl` is active in your Cloudflare account and `apps.biomeders.nl` is available or already belongs to this Worker. Publishing makes the catalogue and all registered apps public.
2. Copy your Cloudflare **Account ID** from the account dashboard. [Create a Cloudflare API token](https://dash.cloudflare.com/profile/api-tokens) scoped to that account and the `biomeders.nl` zone. Grant **Workers Scripts → Edit**, **D1 → Edit** and **Account Settings → Read** on the account, plus **Workers Routes → Edit** and **Zone → Read** on the zone. Keep the token private.
3. In [MyApps → Settings → Secrets and variables → Actions](https://github.com/EhsanRS/MyApps/settings/secrets/actions), add two repository secrets named `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN`. Relay uses each visitor’s own Gemini key.
4. Open [Deploy to Cloudflare](https://github.com/EhsanRS/MyApps/actions/workflows/cloudflare.yml), select **Run workflow**, choose **main** and run it. The final step creates or reuses the EU D1 database, initializes the schema and publishes the tested files. The Worker manages the custom domain and HTTPS. A successful dry run alone leaves production unchanged.
5. Once the certificate is ready, check [the library](https://apps.biomeders.nl/), [Relay](https://apps.biomeders.nl/relay/), [CytoCount](https://apps.biomeders.nl/cytocount/) and [FigSmith](https://apps.biomeders.nl/figsmith/). Try the built-in samples.

For automatic publishing after successful checks on `main`, set the [Actions repository variable](https://github.com/EhsanRS/MyApps/settings/variables/actions) `AUTO_DEPLOY` to `true`. Delete it to return to manual releases. Use one deployment system for this Worker to avoid duplicate releases. When an app changes, update its reviewed commit in `apps.json` in this repository. A push to an app repository alone does not change the hosted version.

To view private analytics on a local checkout, install Node.js 24 and run `npm ci`, `npm run login` and `npm run report`. Open `.private/metrics.html` locally. Keep the report out of GitHub Actions logs and artifacts.

## Publish from Windows

1. Extract the whole ZIP. Install [Node.js 24 LTS](https://nodejs.org/) and [Git](https://git-scm.com/downloads/win) if needed.
2. Run Publish.cmd. It installs the locked dependencies, opens Cloudflare OAuth in your browser and runs the tests before deploying. Use the Cloudflare account managing biomeders.nl. The zone must be active. If multiple accounts are available set CLOUDFLARE_ACCOUNT_ID to the desired account ID in your terminal before running the commands below.
3. Review any Cloudflare domain prompts. The custom domain is apps.biomeders.nl. Do not replace an unrelated DNS record or Worker. Wrangler will attach the hostname and manage HTTPS. Certificate activation can take time.
4. Open https://apps.biomeders.nl/ and launch Relay from its row. Choose Try sample, then test with a personal Gemini key and a permitted audio source. No Gemini key belongs in this project or in Cloudflare.
5. Run Report.cmd to refresh a local, private dashboard. Allow a few minutes for new counters and select the desired app or time range. The report file is .private/metrics.html. It is never included in the static site.

The same setup in a terminal from this directory works on Windows, macOS or Linux.

```sh
npm ci
npm run login
npm run deploy
npm run report
```

The deploy command creates or reuses the EU-restricted D1 database biomeders-app-counts, initializes its table and deploys the biomeders-apps Worker. It creates wrangler.local.json with the real database ID. Use npm run deploy for updates. The placeholder in wrangler.json is for local emulation only. Keep the Cloudflare credentials on your machine. Report generation uses Wrangler credentials. There is no public statistics endpoint.

## App catalogue and independent repositories

The catalogue is a separate Git project. It owns the homepage, metrics, publishing scripts and apps.json. Relay lives in [EhsanRS/Relay](https://github.com/EhsanRS/Relay). No application source trees need to be committed to this catalogue. Removing a registry entry and deploying again removes its route without changing the app repository.

Use **Add app** to bookmark a live website in this browser. Check **I made this app** to see it under My apps. Star an app for quick access. Press / to search, then Enter to open the first result. Use Library settings for a JSON backup. Imports replace local settings and shortcuts after confirmation. Personal entries are never added to the shared registry. Browser storage is accessible to trusted apps on this origin, so avoid sensitive links.

### FigSmith

The catalogue publishes the `studio` directory from [EhsanRS/FigSmith](https://github.com/EhsanRS/FigSmith/tree/biomeders) at /figsmith/. The build uses a sparse checkout of the pinned commit to read the editor, MIT license, web search index, manifest and two web packs. Node 24 decompresses the archives at build time. The trusted build tool validates the packs and generates small, compressed static blocks under /figsmith/library/. The raw archives and other repository files are excluded. Keep `sparseBranch` set to `biomeders` and update the pin when publishing a new version.

See the [illustration browser and category guide](docs/figsmith-library.md) for examples and the subject map. The library build uses `tools/taxonomy` to assign a primary category, subcategory and topic to each illustration. The automated checks reject missing paths and mismatched menu counts.

The editor combines 77,020 indexed icons and 262 original Biomeders icons. The 128 FigSmith icons bundled with the editor also appear in Core and count once. Search queries stay in the browser. The browser requests the compressed index and illustration blocks as needed. Hosting logs can include block paths. Projects reference the original icon IDs, so keep packs available when upgrading. CC BY artwork requires attribution. The editor embeds credits in SVG and PNG exports and offers a separate text file.

The simplified editor runs in the browser. Templates, icons, vector exports, PNG rendering and draft storage work locally. The app stores the current draft and embedded raster images in IndexedDB and favorites in local storage. Use File → Save project for a backup. FigSmith Simple JSON projects have their own format. The catalogue collects only common aggregate usage counters.

### CytoCount

The library uses the web folder on the [biomeders branch of EhsanRS/CytoCount](https://github.com/EhsanRS/CytoCount/tree/biomeders), forked from the MIT-licensed [CytoCount](https://github.com/jameshyojaelee/CytoCount). Its browser app needs no compute server. The library excludes test files and copies the original LICENSE to /cytocount/license.txt. The fork adds navigation, the library palette and local fonts. The image analysis code is unchanged. For research use only. See the [original validation report](https://github.com/jameshyojaelee/CytoCount/blob/db22608906f39462d9a67bbd6927003ee445dd20/docs/VALIDATION.md) for limitations.

**Simple** starts with a file picker, drag and drop, camera and sample. Results appear after an image is opened. **Advanced** exposes the full inspector. The layout preference stays in this browser. Switching layouts preserves edits and analysis settings.

The app can request camera access on its own route. History stays in the browser. The service worker controls /cytocount/ and caches the UI for offline use. When changing the app or its cached assets, bump CACHE_NAME in web/sw.js in the fork. Analytics use only the shared open, load-time, error and visible-minute counters.

To update CytoCount, publish the changes to the biomeders branch, pin the full commit hash in apps.json and run npm test. Keep the exclude list and includeLicense flag. The fork contains the full interface, so no additional patch is needed.

### Publish a static app from its own repository

1. Commit the ready-to-serve static files to a public GitHub repository. Use a subdirectory such as web containing index.html with a closing head tag and logo.svg. Use relative asset URLs. The catalogue does not execute build scripts from other repositories. For frameworks, publish compiled output to a release branch with the correct path prefix.
2. Add an object like this to apps.json with a real, full Git commit hash. The id is the public path. No nested slashes are needed.

```json
{"id":"my-tool","name":"My Tool","category":"Productivity","description":"A short description","repo":"OWNER/REPOSITORY","commit":"FULL_COMMIT_HASH","folder":"web","icon":"logo.svg"}
```

3. Run npm run dev. Check the listing and http://localhost:8791/my-tool/ locally. Then run npm run deploy. Publishing a new app version means updating only the pinned commit in apps.json and redeploying. Changes to an app repo never promote themselves. Cloudflare serves the resulting site directly, with no request to GitHub at runtime.
4. To list an existing website without hosting its code, add an entry like the following. External websites open in another tab.

```json
{"id":"docs","name":"Documentation","category":"Reference","url":"https://example.org/","mine":false}
```

Cloudflare receives only dist and the metrics Worker. Build clones in .sources/ are disposable and Git-ignored. Never deploy a repository root or commit secrets to a public assets directory. Each hosted app has a path and separate repository. Browser storage and permissions share one origin, so only deploy trusted apps. Use a separate origin for untrusted code.

The build injects aggregate counters in hosted app HTML. Optional integrations/APP_ID.patch files can adapt a release to the site when integration is true. Relay's patch adds detailed counters, privacy and library navigation to the pinned release. When changing the pin, review this patch. A mismatch fails the build. For additional counters, update the fixed allowlist in src/worker.js and display labels in tools/dashboard.html. Avoid user data in metrics.

## Analytics and cost

The HTML routes set `Cache-Control: public, max-age=0, must-revalidate, no-transform` to [prevent automatic Cloudflare Web Analytics injection](https://developers.cloudflare.com/web-analytics/faq/). Keep `script-src 'self'` and the built-in aggregate counters. Include the same header on new app pages. Relay calls Google directly with JSON and the visitor's API key. Google rejects the obsolete `Api-Revision` header during browser preflight.

The database keeps UTC date, app slug and totals only. Counters track opens, time on visible pages, performance buckets, feature use, translation activity and error categories. Counter batches leave the browser when a page loads, becomes hidden, exits, or has pending counts after two minutes. DNT and GPC suppress reporting. Missing reports, multiple tabs, bots and reloads affect counts. A successful capture start means an audio source connected. First translation time includes initial silence. Do not interpret these counts as unique people or cohorts.

The API accepts only bounded positive integers against a fixed allowlist. It does not collect tracking IDs, IP addresses, referrers, full URLs, pasted text, clipboard contents, speech, keys or raw messages. Cloudflare sees normal network metadata and may process logs according to your account settings. Keep optional Cloudflare browser analytics and third-party tracking disabled if unnecessary. Relay sends selected audio and text to Google using each visitor's key. Review applicable privacy and consent requirements before launch.

This is a public counter endpoint. Origin checks reduce casual cross-site posting but cannot prevent forged requests. For abuse, add a Cloudflare rate-limit rule on /api/count. The dashboard reads up to 90 UTC days. D1 recovery backups and locally saved reports have separate lifetimes. To delete local reports remove .private/. The daily scheduled cleanup runs at 03:10 UTC.

Cloudflare Free currently includes unlimited static asset requests, 100,000 dynamic Worker requests per day, 100,000 D1 rows written per day, 5 million rows read per day and 5 GB of D1 storage, shared with your other workloads. Check the current [Workers](https://developers.cloudflare.com/workers/platform/pricing/) and [D1](https://developers.cloudflare.com/d1/platform/pricing/) limits. Static file serving is separate from the counter API. Gemini usage and domain registration are separate. No plan upgrade is scripted.

## Verification and maintenance

- npm test builds dist and runs counter validation, aggregation, expiration and path checks.
- npm run example creates .private/example.html with synthetic data.
- npm run dev runs local Cloudflare emulation. The optional tests/launcher.py, tests/cytocount.py, tests/figsmith.py, tests/figsmith-library.py and tests/browser.py use Python Playwright and /usr/bin/chromium with the emulator running after generating the example.
- To roll back, use the Cloudflare Worker deployments screen or redeploy a previous known-good project. Removing a Worker does not delete the D1 database.
- Relay’s Windows launcher stays in its own repository. The website uses the browser edition.

Made by Ehsan Razaghi. Apache License 2.0. See LICENSE and NOTICE.
