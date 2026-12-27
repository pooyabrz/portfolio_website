# Living Portfolio 2.0 implementation notes

## Baseline and preservation

The starting workspace already included Manrope, the portrait layout in studio.css, the early command shortcut, experience anchors, and unsaved changes to package files and regression tests. The baseline type check and static build passed. All eight original scenarios passed on desktop and emulated mobile Chrome against that export. The default Playwright dev server could not bind a socket inside the sandbox.

The original routes are Home, Work, About, Lab and Contact. All ten case studies retain their URLs under /work/ for demandcast, leakscope, nimbryva, family-messenger, doculens, aquasentinel, tom-jerry-rl, youtube-summarizer, brain-teaser-minigames and space-invader. The PDF, portrait and /classic/fa.html remain unchanged. The original Ctrl/Cmd+K, theme shortcuts, bottom navigation, filters and copy action remain available.

## Build and validation

Use Node 22, Python 3 and an installed Playwright Chromium browser for the export tests. For system Chrome set PLAYWRIGHT_CHANNEL=chrome. The regular npm test command continues to use the development server.

```sh
npm ci
npm run lint:types
node --experimental-strip-types scripts/test-snapshot.mjs
npm run build
node scripts/check-export.mjs
npm test -- --config playwright.static.config.ts
NEXT_PUBLIC_BASE_PATH=/portfolio_website npm run build
NEXT_PUBLIC_BASE_PATH=/portfolio_website node scripts/check-export.mjs
```

The second build targets GitHub Pages. Rebuild without a base path for a root preview. The checker verifies absolute local URLs in generated HTML, asset existence and the base path. It does not verify external destinations. The deployment workflow refreshes public metadata and runs the export checker before uploading the artifact.

## Maintenance and rollback

- Edit profile.ts and projects.ts under src/content for biography, research statuses and project claims. Keep any manuscript status aligned with the source CV. Project workflow diagrams in Evidence.tsx are illustrative. Review the labels for the matching art type when adding a project.
- Add Lab entries in src/content/experiments.ts and numerical implementations in src/lib/experiments.ts. Supply bounded fields, reproducible fixtures, accessible results and tests in tests/numerical.spec.ts. The original neural model is in src/lib/network.ts. The simulations generate small finite frame arrays locally, so changing inputs cancels playback and replaces all frames.
- Run `node --experimental-strip-types scripts/snapshot.mjs` with Node 22 to refresh src/content/repos.json. The request reads public repositories only. A failed response preserves the last checked-in snapshot. Use an empty JSON array to omit metrics. The dashboard counts primary languages of matched project repositories. Contribution history is linked externally.
- Edit src/lib/features.ts and rebuild to disable the sculpture, pointer tilt, shared artwork transitions, animated backgrounds or cursor effects. Motion Off stops decorative animations. Reset all preferences restores system motion, theme and default view. Preferences use pb-living, pb-theme and pb-accent in local storage. Search, terminal input and experiment data remain in memory.
- The classic archive and source CV can be served independently. For a complete rollback redeploy the previously validated static artifact. No data migration is necessary.

## Coverage and remaining work

| PRD area | Implemented | Remaining scope or trade-off |
| --- | --- | --- |
| BASE, IA, DS | Additive CSS, static pages, accents and theme, mode-specific shortcuts, recruiter motion policy | Views emphasize links, without changing section order. Feature switches cover the main decorations only. |
| MOT, HERO | Stagger, reveal, tilt, masking through clipped surfaces, scroll progress, native shared transitions, clay objects and a pointer-rotated neural model projected into SVG | CSS and SVG avoid a WebGL dependency. The technology icon orbit and advanced morph effects are absent. |
| BG, CUR | Optional lazy Canvas renderer with bounded work, hidden-tab suspension, reduced mobile density, trail and spotlight | Auto uses the original surface. Clay and flow use simple drawn shapes and curves. No shader metaballs or cursor replacement. |
| WORK, CASE | Search, filters, motion, quick looks, matched repository counts, selectable workflow stages and existing technical notes | Stage descriptions reuse the supplied project records. Illustrations share animation treatments. No unverified code, benchmarks or project milestones added. |
| SK, TL, ABOUT, RES | Skills by cluster with keyboard selection, rotation and zoom, project links, timeline filters, counters, research and teaching records | Mobile uses a list. No drag rotation, dedicated concept map or separate scroll-driven biography. |
| GH | Public snapshots, primary language counts, stars, forks, push dates and links | Contribution heatmap and event history require separate data. Counts are point-in-time snapshots. |
| LAB 01–20 | Searchable catalog, all 15 routes, fixtures, numerical results, step playback on iterative models and reset | Educational subsets. Fixed neural topology, single-example training, one gridworld, two quadratic objectives, direct 64-sample DFT, synthetic embeddings, weighted graphs by edge list and generated image tiles. No large jobs, uploaded images or worker pool. |
| NAV, CONTACT | Existing command palette, overlay, keyboard controls, route progress, contact actions and clipboard fallback | Native page and shared transitions depend on browser support. |
| FUN | Local keyword search with source links, allowlisted terminal, optional gravity, retro code, maze and viewing modes | No hosted assistant, external inference or user analytics. |
| NFR, QA | Type check, root and subpath production builds, static asset checks, regression and numerical tests, Chromium screenshots and automated scans | Real device, assistive technology, cross-engine, field Core Web Vitals and owner acceptance checks are outstanding. |

## Next production build comparison

First-load JS estimates from Next 15.5.29, in kB, under matching root-path builds. These are route estimates and do not measure real-user load times.

| Route | Baseline | Enhanced |
| --- | ---: | ---: |
| Home | 112 | 118 |
| Work | 116 | 122 |
| Case study | 106 | 115 |
| About | 112 | 120 |
| Contact | 108 | 109 |
| Lab | 109 | 111 |
| Lab detail | — | 118 |
| Research | — | 106 |
| GitHub | — | 106 |
| Explore | — | 120 |
| Shared chunks | 103 | 103 |

## Validation record

- Node 22.24.0, Next 15.5.29. TypeScript passed. Both production builds produced 38 static entries. The internal URL checker passed for 34 HTML index files at the root and at /portfolio_website/. The remaining entries include metadata and special Next routes.
- The snapshot test uses a temporary working directory and mocked fetch responses. Verified successful refresh, private-entry exclusion and preservation of cached data on malformed, empty, offline and HTTP 429 responses.
- Playwright targets the production export via a localhost Python server, using Chrome desktop and iPhone 13 viewport and touch emulation. The two projects repeat the numerical fixtures. They cover default network output, backpropagation, weighted routes, unreachable goals, Q-learning, optimizer steps, attention normalization and masking, clustering, signal frequency, vector ranking, mastery bounds, recommendation, scheduling, sorting, shortest paths, allocations and pixels.
- Baseline homepage captures used 320, 390, 768, 1024, 1280 and 1440 pixels. The expanded screenshot pass uses 320 and 1440 in light mode plus 375 in dark mode with reduced motion. Captures and traces were kept outside the source tree or in ignored test output.
- All 54 checks passed with the production Playwright config. The suite includes 16 original desktop/mobile regression runs. New cases cover preferences, timeline and skill filters, public sources, tool inputs, Lab playback, 320px screens, shared navigation, wall edits, menu focus, presets, the 404 puzzle, hero activation and content without JavaScript.

## Change inventory

Existing files extended in the implementation

- .github/workflows/deploy.yml and README.md
- src/app/about/page.tsx, src/app/lab/page.tsx, src/app/layout.tsx, src/app/not-found.tsx, src/app/page.tsx, src/app/sitemap.ts and src/app/work/[slug]/page.tsx
- src/components/CommandPalette.tsx, Header.tsx, HeroName.tsx, NeuralPlayground.tsx, ProjectArt.tsx, ProjectCard.tsx, ProjectFilter.tsx and ThemeControls.tsx

New files

- LIVING.md, playwright.static.config.ts, scripts/check-export.mjs, scripts/snapshot.mjs and scripts/test-snapshot.mjs
- src/app/explore/page.tsx, src/app/github/page.tsx, src/app/lab/[slug]/page.tsx, src/app/living.css and src/app/research/page.tsx
- src/components/Ambient.tsx, Evidence.tsx, Experiment.tsx, LabDirectory.tsx, Living.tsx, MissingPath.tsx, ProjectLink.tsx, Sculpture.tsx and Tools.tsx
- src/content/experiments.ts, src/content/repos.json, src/lib/experiments.ts, src/lib/features.ts, src/lib/network.ts and src/lib/repos.ts
- tests/living.spec.ts and tests/numerical.spec.ts

The initial changes in package.json, package-lock.json, src/app/studio.css and tests/portfolio.spec.ts remain untouched. No additional runtime packages were installed.

## Browser audit

Axe-core 4.14.1 reported zero serious or critical findings at 1440 pixels in light mode with reduced motion on Home, Research, Lab, Pathfinding, GitHub, About, Work, LeakScope, Contact and Explore. This sampled the initial page states. Dialogs, all accent combinations and assistive technologies need separate coverage.

The mobile pass prioritizes the portrait, disables speculative navigation prefetching from the header and primary hero actions, limits constant motion, and uses automatic content visibility on selected sections. The timeline stays rendered to preserve access to its headings before scrolling.

### Homepage Lighthouse performance

Lighthouse 13.9.1, local production export, headless Chrome, default simulated mobile throttling or desktop preset. Three runs per condition. Values in the last four columns are medians. The desktop sample precedes the final mobile-only CSS adjustment. The gzip experiment used a temporary localhost server on the same files.

| Serving mode | Scores | Median score | LCP | TBT | CLS |
| --- | --- | ---: | ---: | ---: | ---: |
| Desktop, uncompressed | 100, 100, 99 | 100 | 0.7 s | 60 ms | 0.022 |
| Mobile, uncompressed | 84, 84, 83 | 84 | 3.4 s | 290 ms | 0.013 |
| Mobile, gzip | 78, 91, 82 | 82 | 2.4 s | 620 ms | 0.013 |

The mobile median missed the proposed 90-point gate. The earlier uncompressed mobile sample scored 77, 83 and 82. Compression improved median LCP in this sample, while blocking time varied substantially. Lighthouse flagged a slower-than-expected host CPU on the first final uncompressed mobile run. Retest on deployment hardware and profile hydration, style recalculation and main-thread work before sign-off. These lab results do not establish field performance or WCAG compliance. No deployment was performed.
