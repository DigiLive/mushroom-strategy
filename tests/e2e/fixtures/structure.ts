import type {
  AreaRegistryEntry,
  EntityRegistryEntry,
  FloorRegistryEntry,
} from '@digilive/home-assistant-frontend-types';

/**
 * Standard icon override used by E2E tests.
 */
export const TEST_ICON = 'mdi:flask';

/**
 * Standard color override used by E2E tests.
 */
export const TEST_COLOR = 'pink';

/**
 * Fixed floor definitions for the E2E test environment.
 */
export const testFloors = [
  { floor_id: 'basement', name: 'Basement', icon: 'mdi:home-floor-b', level: -1 },
  { floor_id: 'ground_floor', name: 'Ground Floor', icon: 'mdi:home-floor-g', level: 0 },
  { floor_id: 'first_floor', name: 'First Floor', icon: 'mdi:home-floor-1', level: 1 },
  { floor_id: 'attic', name: 'Attic', icon: 'mdi:home-floor-a', level: 2 },
] satisfies Pick<FloorRegistryEntry, 'floor_id' | 'name' | 'icon' | 'level'>[];

/**
 * Fixed area definitions and floor assignments for the E2E test environment.
 */
export const testAreas = [
  { area_id: 'basement', name: 'Basement', floor_id: 'basement', icon: 'mdi:home-floor-b' },
  { area_id: 'garage', name: 'Garage', floor_id: 'basement', icon: 'mdi:garage' },
  { area_id: 'frontyard', name: 'Frontyard', floor_id: 'ground_floor', icon: 'mdi:grass' },
  { area_id: 'hall', name: 'Hall', floor_id: 'ground_floor', icon: 'mdi:door' },
  { area_id: 'living_room', name: 'Living Room', floor_id: 'ground_floor', icon: 'mdi:sofa' },
  { area_id: 'kitchen', name: 'Kitchen', floor_id: 'ground_floor', icon: 'mdi:countertop' },
  { area_id: 'backyard', name: 'Backyard', floor_id: 'ground_floor', icon: 'mdi:flower' },
  { area_id: 'landing', name: 'Landing', floor_id: 'first_floor', icon: 'mdi:stairs' },
  { area_id: 'master_bedroom', name: 'Master Bedroom', floor_id: 'first_floor', icon: 'mdi:bed' },
  { area_id: 'office', name: 'Office', floor_id: 'first_floor', icon: 'mdi:chair-rolling' },
  { area_id: 'attic_landing', name: 'Attic Landing', floor_id: 'attic', icon: 'mdi:stairs' },
  { area_id: 'utility_room', name: 'Utility Room', floor_id: 'attic', icon: 'mdi:tools' },
] satisfies Pick<AreaRegistryEntry, 'area_id' | 'name' | 'floor_id' | 'icon'>[];

/**
 * Fixed automation definitions for the E2E test environment.
 */
export const testAutomations = [
  {
    entity_id: 'automation.backyard_lights',
    platform: 'automation',
    unique_id: '1795875898923',
    name: 'Backyard Lights',
    icon: null,
    area_id: 'backyard',
  },
] satisfies Pick<EntityRegistryEntry, 'entity_id' | 'platform' | 'unique_id' | 'name' | 'icon' | 'area_id'>[];

/**
 * Fixed scene definitions for the E2E test environment.
 */
export const testScenes = [
  {
    entity_id: 'scene.cozy_lighting',
    platform: 'homeassistant',
    unique_id: '1795875808009',
    name: 'Cozy Lighting',
    icon: null,
    area_id: 'living_room',
  },
] satisfies Pick<EntityRegistryEntry, 'entity_id' | 'platform' | 'unique_id' | 'name' | 'icon' | 'area_id'>[];
