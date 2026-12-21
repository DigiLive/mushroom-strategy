# End-to-End Testing Setup

Set up a local Home Assistant test environment with Docker and run end-to-end (E2E) tests using Playwright and the Home
Assistant WebSocket API.

!!! important

    Tests mutate the dashboard configuration over WebSocket and share browser session state.<br>
    Keep `workers: 1` in `playwright.config.ts` to avoid race conditions between test cases.

## Prerequisites

- Docker and Docker Compose to run `ha-test` on `http://localhost:8123`.
- NPM packages installed in the repository root (`npm install`).
- A build in the `./dist` directory (`npm run build` or `npm run build:dev`).

## Home Assistant Test Environment

Start `ha-test` from `docker-compose.yml`<br>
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

### 1. Install Chromium

```bash
npx playwright install chromium
```

### 2. Create `.env.test`

Create file `.env.test` in the repository root (already gitignored):

```env
HA_BASE_URL=http://localhost:8123
HA_DASHBOARD_PATH=dashboard-mushroom
HA_TOKEN=your_admin_long_lived_access_token
```

### 3. Provision Home Assistant Test Data

Run the provisioning script from the repository root:

```bash
npm run e2e:provision
```

This removes unexpected registry entries when explicitly confirmed, then creates or updates the required test data in
Home Assistant before the E2E tests run.

## Writing & Running Tests

Rather than hand-writing dozens of assertions for every card and view, each test case compares the generated
LovelaceConfig against a declarative JSON snapshot for a specific set of options.

This comparison catches unintended changes in a single check, while letting you review exact diffs in source control and
update baselines intentionally when behavior changes.

### 1. Update Option Cases

- Add new cases to the appropriate case file in `tests/e2e/cases/`.
- Register new case groups in `tests/e2e/cases/option.cases.ts` by importing and adding them to `OPTION_CASES`.
- Do **NOT** update existing cases unless you are fixing a bug or improving the test. Add new cases to the end of the
  appropriate array.

#### Example

`tests/e2e/cases/option.cases.ts`

```ts
import type { StrategyOptionCase } from '../types/test-cases';
import { GENERIC_CASES } from './generic.cases';
import { NEW_CASES } from './new.cases';

/**
 * Aggregated list of all `custom:mushroom-strategy` option test cases across case modules.
 */
export const OPTION_CASES: StrategyOptionCase[] = [
  ...GENERIC_CASES,
  ...NEW_CASES,
];
```

`tests/e2e/cases/new.cases.ts`

```ts
import type { StrategyOptionCase } from '../types/test-cases';

/**
 * E2E test cases for domain options of the dashboard strategy.
 */
export const NEW_CASES: StrategyOptionCase[] = [
  {
    name: 'Diagnostic Entities: Unhidden',
    viewPath: 'lights',
    options: {
      domains: {
        _: {
          hide_diagnostic_entities: false
        }
      }
    },
    snapshot: 'diagnostic-entities-unhidden'
  },
  {
    name: 'Configuration Entities: Unhidden',
    viewPath: 'lights',
    options: {
      domains: {
        _: {
          hide_config_entities: false
        }
      }
    },
    snapshot: 'configuration-entities-unhidden'
  },
];
```

### 2. Rebuild and Verify Strategy Changes

When strategy source code changes, rebuild the strategy and verify that the generated dashboard configuration behaves as
expected **before** updating snapshots.

Example:

```bash
npm run build
npx playwright test
```

Use `npm run build:dev` instead when you want a development build.

### 3. Create or Update Snapshots

!!! important

    Never use snapshot updates to bypass a failing test!  
    Before creating or updating a snapshot, inspect the generated dashboard configuration and verify that it matches the
    expected behavior.

Make sure to run Playwright with `--update-snapshots` or `npm run e2e:update-snapshots` after adding or updating test 
cases to generate new snapshots.

```bash
# Create or update snapshots for a specific test by title
npx playwright test -g "Generic: Show positions" --update-snapshots
```

```bash
# Create or update snapshots for all tests
npm run e2e:update-snapshots
```

### 4. Example Run Commands

```bash
npx playwright test # Runs the full configured test suite
npx playwright test -g "Generic: Show positions" --update-snapshots
npx playwright test tests/e2e/specs/strategy-options.spec.ts # Runs only that single spec file.
npx playwright test -g "View Options: Custom title and icon" # Filters tests by title, running only matching cases.
npx playwright test --ui # Opens Playwright's interactive UI runner.
npx playwright show-report # Opens the generated HTML test report in your browser.
```

## Existing Test Suite Structure

- `playwright.config.ts` — Playwright configuration, including browser settings, worker count and test setup.
- `tests/e2e/auth.setup.ts` — Sets up authenticated browser sessions for Home Assistant.
- `tests/e2e/provision.ts` — Provisions and cleans up the Home Assistant test environment.
- `tests/e2e/.auth/` — Stores browser authentication state.
- `tests/e2e/cases/` — Test case definitions grouped by strategy option, including the `OPTION_CASES` aggregation.
- `tests/e2e/fixtures/` — Fixed test data for Home Assistant registries.
- `tests/e2e/specs/` — Playwright test specifications. The strategy options spec saves test options, checks generated
  dashboard configurations against snapshots, and runs additional assertions.
- `tests/e2e/helpers/` — Shared helpers for Home Assistant communication, dashboard generation, normalization,
  assertions and serialization.
- `tests/e2e/helpers/provisioning/` — Helpers for creating, updating, reporting and removing Home Assistant test data.
- `tests/e2e/types/` — Shared TypeScript types for the E2E test environment.
- `tests/e2e/snapshots/` — Expected JSON snapshots used for dashboard configuration comparisons.
