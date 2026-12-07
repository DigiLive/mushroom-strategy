import type { CleanupResults, ProvisioningChanges, ProvisioningResults } from '../../types/provisioning';

/**
 * Prints the changes made during provisioning.
 *
 * @param label - The registry category.
 * @param changes - The changes for that category.
 */
export function printChanges(label: string, changes: ProvisioningChanges): void {
  console.log(`  ${label}:`);

  for (const operation of ['created', 'updated', 'removed'] as const) {
    const entries = changes[operation];

    if (entries.length === 0) {
      continue;
    }

    console.log(`    ${operation}:`);

    for (const entry of entries) {
      console.log(`      - ${entry}`);
    }
  }

  if (changes.created.length === 0 && changes.updated.length === 0 && changes.removed.length === 0) {
    console.log('    No changes.');
  }
}

/**
 * Prints the cleanup entries.
 *
 * @param removed - Cleanup results grouped by registry type.
 */
export function printCleanup(removed: CleanupResults): void {
  console.log('  Cleanup:');

  const categories = [
    ['Floors', removed.floors],
    ['Areas', removed.areas],
    ['Automations', removed.automations],
    ['Scenes', removed.scenes],
  ] as const;

  const hasRemovals = categories.some(([, entries]) => entries.length > 0);

  if (!hasRemovals) {
    console.log('    No changes.');
    return;
  }

  for (const [label, entries] of categories) {
    if (entries.length === 0) {
      continue;
    }

    console.log(`    ${label}:`);

    for (const entry of entries) {
      console.log(`      - ${entry}`);
    }
  }
}

/**
 * Prints the provisioning summary without combining registry categories.
 *
 * @param results - Provisioning results.
 * @param removed - Cleanup results.
 */
export function printSummary(results: ProvisioningResults, removed: CleanupResults): void {
  console.log('\nSummary:');

  const categories = [
    ['Floors', results.floors, removed.floors.length],
    ['Areas', results.areas, removed.areas.length],
    ['Automations', results.automations, removed.automations.length],
    ['Scenes', results.scenes, removed.scenes.length],
  ] as const;

  for (const [label, changes, cleanupCount] of categories) {
    console.log(`  ${label}:`);
    console.log(`    Created: ${changes.created.length}`);
    console.log(`    Updated: ${changes.updated.length}`);
    console.log(`    Removed: ${cleanupCount}`);
  }
}
