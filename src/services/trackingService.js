/**
 * Pickup Tracking Service Layer (Backend-Ready)
 *
 * Switch between local simulated demo data and live backend GPS via:
 *   VITE_TRACKING_MODE=local   (default — simulated demo data)
 *   VITE_TRACKING_MODE=api     (real backend REST + optional WebSocket)
 *
 * Expected backend response format (both modes return this exact shape):
 * {
 *   collectionId: string,
 *   userId: string | null,
 *   stage: 'scheduled' | 'assigned' | 'dispatched' | 'en_route' | 'arriving_soon' | 'completed',
 *   scheduledWindow: string,
 *   completedAt: string | null,
 *   destination: { address: string, lat: number, lng: number },
 *   vehicle: { id: string, plateNumber: string, type: string } | null,
 *   driver: { name: string, avatarUrl: string | null, phone: string } | null,
 *   location: { lat: number, lng: number, heading: number, updatedAt: string } | null,
 *   route: Array<[number, number]>,
 *   distanceKm: number | null,
 *   etaMinutes: number | null,
 *   isSimulated: boolean,
 * }
 */

import { API_ROUTES, TRACKING_WS_URL, apiRequest } from './api.js';
import { getStreetByName } from '../data/streetsData.js';

export const TRACKING_MODE =
  (import.meta.env.VITE_TRACKING_MODE || 'local').toLowerCase() === 'api'
    ? 'api'
    : 'local';

export const TRACKING_STAGES = [
  { key: 'scheduled', label: 'Collection Scheduled', detail: 'Pickup slot confirmed. Vehicle not yet assigned.' },
  { key: 'assigned', label: 'Vehicle Assigned', detail: 'A collection truck and driver have been assigned.' },
  { key: 'dispatched', label: 'Vehicle Dispatched', detail: 'Crew has departed the Port Harcourt depot.' },
  { key: 'en_route', label: 'On the Way', detail: 'Vehicle is travelling along the route towards your address.' },
  { key: 'arriving_soon', label: 'Arriving Soon', detail: 'Vehicle is approaching your street.' },
  { key: 'completed', label: 'Collection Completed', detail: 'Waste has been collected and cleared.' },
];

const SAMPLE_CREWS = {
  'aba-road': {
    collectionId: 'PK-409',
    vehicle: { id: 'PK-14', plateNumber: 'PHC-482-AA', type: 'Compactor Truck' },
    driver: { name: 'Emeka Nwosu', avatarUrl: null, phone: '0803 412 8890' },
    route: [
      [4.8288, 7.0395],
      [4.8254, 7.0332],
      [4.8226, 7.0268],
      [4.8199, 7.0211],
      [4.8178, 7.0169],
      [4.8156, 7.0135],
    ],
  },
  'peter-odili': {
    collectionId: 'PK-412',
    vehicle: { id: 'PK-09', plateNumber: 'PHC-219-BA', type: 'Side-Loader Truck' },
    driver: { name: 'Tunde Balogun', avatarUrl: null, phone: '0803 551 2044' },
    route: [
      [4.8145, 7.0392],
      [4.8112, 7.0418],
      [4.8076, 7.0446],
      [4.8035, 7.0472],
      [4.8006, 7.0486],
      [4.7985, 7.0498],
    ],
  },
  'woji-road': {
    collectionId: 'PK-418',
    vehicle: { id: 'PK-21', plateNumber: 'PHC-774-CA', type: 'Compactor Truck' },
    driver: { name: 'Ngozi Eze', avatarUrl: null, phone: '0803 609 7741' },
    route: [
      [4.8165, 7.0422],
      [4.8194, 7.0461],
      [4.8222, 7.0498],
      [4.8248, 7.0535],
      [4.8266, 7.0562],
      [4.8282, 7.0585],
    ],
  },
};

function toRad(deg) {
  return (deg * Math.PI) / 180;
}

export function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function getLocalCrewForStreet(streetObj) {
  if (SAMPLE_CREWS[streetObj.id]) return SAMPLE_CREWS[streetObj.id];
  // Build a clean deterministic approach route toward the selected street
  return {
    collectionId: 'PK-420',
    vehicle: { id: 'PK-11', plateNumber: 'PHC-305-DA', type: 'Compactor Truck' },
    driver: { name: 'Ibrahim Musa', avatarUrl: null, phone: '0803 778 3319' },
    route: [
      [streetObj.lat + 0.012, streetObj.lng + 0.018],
      [streetObj.lat + 0.009, streetObj.lng + 0.013],
      [streetObj.lat + 0.006, streetObj.lng + 0.009],
      [streetObj.lat + 0.003, streetObj.lng + 0.004],
      [streetObj.lat, streetObj.lng],
    ],
  };
}

/**
 * Interpolates a position along a predefined route for local simulation.
 * progress: 0 (start) → 1 (destination)
 */
export function buildSimulatedSnapshot(streetName, progress = 0, forcedStage = null) {
  const streetObj = getStreetByName(streetName);
  const crew = getLocalCrewForStreet(streetObj);
  const route = crew.route;
  const clamped = Math.max(0, Math.min(1, progress));

  const maxIdx = route.length - 1;
  const scaled = clamped * maxIdx;
  const idx = Math.min(Math.floor(scaled), maxIdx - 1);
  const t = scaled - idx;

  const [lat1, lng1] = route[idx];
  const [lat2, lng2] = route[idx + 1] || route[idx];

  const lat = lat1 + (lat2 - lat1) * t;
  const lng = lng1 + (lng2 - lng1) * t;

  const distKm = Number(haversineKm(lat, lng, streetObj.lat, streetObj.lng).toFixed(2));
  const etaMinutes = distKm <= 0.05 ? 0 : Math.max(1, Math.round(distKm * 5.5));

  let stage = forcedStage;
  if (!stage) {
    if (clamped >= 1) stage = 'completed';
    else if (clamped >= 0.72) stage = 'arriving_soon';
    else if (clamped >= 0.15) stage = 'en_route';
    else if (clamped > 0) stage = 'dispatched';
    else stage = 'scheduled';
  }

  const hasVehicle = stage !== 'scheduled';
  const showLocation = stage !== 'scheduled' && stage !== 'assigned';

  return {
    collectionId: crew.collectionId,
    userId: 'demo-user',
    stage,
    scheduledWindow: streetObj.window,
    completedAt: stage === 'completed' ? new Date().toISOString() : null,
    destination: {
      address: `${streetObj.name} (${streetObj.area})`,
      lat: streetObj.lat,
      lng: streetObj.lng,
    },
    vehicle: hasVehicle ? crew.vehicle : null,
    driver: hasVehicle ? crew.driver : null,
    location: showLocation
      ? {
          lat: stage === 'completed' ? streetObj.lat : lat,
          lng: stage === 'completed' ? streetObj.lng : lng,
          heading: 0,
          updatedAt: new Date().toISOString(),
        }
      : null,
    route: showLocation ? route : [],
    distanceKm: showLocation ? (stage === 'completed' ? 0 : distKm) : null,
    etaMinutes: showLocation ? (stage === 'completed' ? 0 : etaMinutes) : null,
    isSimulated: true,
  };
}

/**
 * Fetches tracking snapshot from the configured backend API (when VITE_TRACKING_MODE=api).
 */
export async function fetchApiTracking(streetName) {
  const streetObj = getStreetByName(streetName);
  const url = `${API_ROUTES.getActiveTracking}?street=${encodeURIComponent(streetObj.id)}`;
  const data = await apiRequest(url);
  return { ...data, isSimulated: false };
}

export { TRACKING_WS_URL };
