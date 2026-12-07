import type { ProvisioningResults } from './types/provisioning';

import { loadTestEnv, resolveTestEnv } from './helpers/environment';
import { HomeAssistantWsClient } from './helpers/ha-ws';
import { provisionAreas } from './helpers/provisioning/areas';
import { provisionAutomations } from './helpers/provisioning/automations';
import { removeUnexpectedEntries } from './helpers/provisioning/cleanup';
import { provisionFloors } from './helpers/provisioning/floors';
import { printChanges, printCleanup, printSummary } from './helpers/provisioning/reporting';
import { provisionScenes } from './helpers/provisioning/scenes';

loadTestEnv();

/**
 * Provisions the Home Assistant test data.
 *
 * @returns A promise that resolves when provisioning completes.
 * @throws {Error} If provisioning or cleanup fails.
 */
async function main(): Promise<void> {
  const { haUrl, haToken } = resolveTestEnv();
  const client = new HomeAssistantWsClient(haUrl, haToken);

  try {
    await client.connect();

    console.log('Provisioning Home Assistant test data...\n');

    const removed = await removeUnexpectedEntries(client, haUrl, haToken);

    const results: ProvisioningResults = {
      floors: await provisionFloors(client),
      areas: await provisionAreas(client),
      automations: await provisionAutomations(client, haUrl, haToken),
      scenes: await provisionScenes(client, haUrl, haToken),
    };

    console.log('\nProvisioning changes:');
    printChanges('Floors', results.floors);
    printChanges('Areas', results.areas);
    printChanges('Automations', results.automations);
    printChanges('Scenes', results.scenes);

    printCleanup(removed);
    printSummary(results, removed);
  } finally {
    client.close();
  }
}

main().catch((error: unknown) => {
  console.error('Provisioning failed:', error);
  process.exitCode = 1;
});
