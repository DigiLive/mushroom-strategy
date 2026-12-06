# End-to-End Testing Setup

Set up a local Home Assistant test environment with Docker and run end-to-end (E2E) tests using Playwright and the Home
Assistant WebSocket API.

!!! important

    Tests mutate the dashboard configuration over WebSocket and share browser session state.<br>
    Keep `workers: 1` in `playwright.config.ts` to avoid race conditions between test cases.

## Prerequisites

- Docker and Docker Compose to run `ha-test` on `http://localhost:8123`.
- NPM packages installed in the repository root (`npm install`).
- A build in the `./dist` directory.

## Home Assistant Test Environment

Start `ha-test` from `docker.yml`<br>
(mounts `./dist` to `/config/www/community/mushroom-strategy` and the persistent Home Assistant configuration in
`../test-environment-config`):

```bash
docker compose -f docker-compose.yml up -d
```

Once Home Assistant is up on `http://localhost:8123`:

1. Complete onboarding, creating user `DigiLive` as Administrator.
2. Install Marketplace packages Mushroom and mini-graph-card.
3. Install the `demo` integration.
4. Create a Mushroom Dashboard (`dashboard-mushroom`).
5. Generate a Long-Lived Access Token for the `DigiLive` user.

## Playwright Test Environment

### 1. Install Dependencies and Chromium

```bash
npm install
npx playwright install chromium
```

### 2. Create `.env.test`

Create file `.env.test` in the repository root (already gitignored):

```env
HA_BASE_URL=http://localhost:8123
HA_DASHBOARD_PATH=dashboard-mushroom
HA_TOKEN=your_admin_long_lived_access_token
```

## Writing & Running Tests

Rather than hand-writing dozens of assertions for every card and view, each test case saves a declarative JSON snapshot
of the expected LovelaceConfig produced by mushroom-strategy for a given set of options.

Comparing the generated dashboard output against that stored snapshot catches unintended changes in a single check,
while letting you review exact diffs in source control and update baselines intentionally when behavior changes.

### 1. Update Option Cases

Add cases to `OPTION_CASES` in `../../tests/e2e/cases`

Do **NOT** update existing cases unless you are fixing a bug or improving the test. Add new cases to the end of the
array.

#### Example

tests/e2e/fixtures/option-cases.ts

```ts
import type { StrategyOptionCase } from '../types/test-cases';
import { GENERIC_CASES } from './generic-cases';
import { NEW_CASES } from './generic-cases';

/**
 * Aggregated list of all `custom:mushroom-strategy` option test cases across fixture modules.
 */
export const OPTION_CASES: StrategyOptionCase[] = [
  ...GENERIC_CASES,
  ...NEW_CASES,
];
```

tests/e2e/fixtures/new-cases.ts

```ts
import type { StrategyOptionCase } from '../types/test-cases';

/**
 * E2E test cases for top-level generic options of the dashboard strategy.
 */
export const NEW_CASES: StrategyOptionCase[] = [
  {
    name: 'Diagnostic Entities: Hidden',
    viewPath: 'home',
    options: {},
    snapshot: 'diagnostic-entities-hidden'
  },
  {
    name: 'Configuration Entities: Hidden',
    viewPath: 'home',
    options: {
      show_positions: true
    },
    snapshot: 'configuration-entities-hidden'
  }
];
```

### 2. Create or Update Snapshots

Make sure to run Playwright with `--update-snapshots` after adding or updating test cases to generate new snapshots.

```bash
# Create or update snapshots for a specific test by title
npx playwright test -g "Generic: Show positions" --update-snapshots
```

```bash
# Create or update snapshots for all tests
playwright test -g "Generic: Show positions" --update-snapshots
```

### 3. Rebuild After Strategy Changes

Rebuild the strategy when the source code changes and run Playwright:

Example:

```bash
# Run your project build script first, then:
playwright test
```

### 4. Example Run Commands

```bash
playwright test # Runs the full configured test suite
playwright test -g "Generic: Show positions" --update-snapshots
playwright test tests/e2e/specs/strategy-options.spec.ts # Runs only that single spec file.
playwright test -g "custom home view title" # Filters tests by title (--grep), running only test cases whose name matches.
playwright test --ui # Opens Playwright's interactive UI runner.
playwright show-report # Opens the generated HTML test report in your browser.
```

## Existing Test Suite Structure

- `playwright.config.ts` — Serial `chromium` run (`workers: 1`) dependent on `auth.setup.ts`.
- `tests/e2e/specs/strategy-options.spec.ts` — Spec runner importing `OPTION_CASES` and validating rendered snapshots.
- `tests/e2e/auth.setup.ts` — Authenticates tests against Home Assistant using `HA_TOKEN`.
- `../../tests/e2e/cases` — The `OPTION_CASES` test matrix.
- `tests/e2e/helpers/ha-ws.ts` — WebSocket client (`lovelace/config/save` and area/device/entity registry queries).
- `tests/e2e/helpers/generated-dashboard.ts` — Fetches the generated dashboard config.
- `tests/e2e/helpers/type-guards.ts` — Type guards for the test specific types.
- `tests/e2e/snapshots` — Generated snapshots for the test cases.
