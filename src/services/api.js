/**
 * Pickup API Routes & Service Layer (Frontend Placeholder)
 *
 * Replace `API_BASE_URL` and each route path below once the backend
 * developer shares the live endpoints. No component logic was modified.
 */

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

export const TRACKING_WS_URL = import.meta.env.VITE_TRACKING_WS_URL || '';

export const API_ROUTES = {
  // Auth
  signup: `${API_BASE_URL}/auth/signup`,
  login: `${API_BASE_URL}/auth/login`,
  forgotPassword: `${API_BASE_URL}/auth/forgot-password`,

  // User Profile
  getProfile: `${API_BASE_URL}/profile`,
  updateProfile: `${API_BASE_URL}/profile`,
  uploadAvatar: `${API_BASE_URL}/profile/avatar`,

  // Reminders & Notifications
  getReminders: `${API_BASE_URL}/reminders`,
  updateReminders: `${API_BASE_URL}/reminders`,
  sendTestReminder: `${API_BASE_URL}/reminders/test`,

  // Pickups & Operations
  getStreets: `${API_BASE_URL}/streets`,
  getHistory: `${API_BASE_URL}/pickups/history`,
  requestCatchup: `${API_BASE_URL}/pickups/catchup`,
  reportMissed: `${API_BASE_URL}/pickups/report-missed`,
  activatePass: `${API_BASE_URL}/passes/activate`,

  // Real-time Vehicle Tracking
  getActiveTracking: `${API_BASE_URL}/tracking/active`,
  getCollectionLocation: (collectionId) =>
    `${API_BASE_URL}/tracking/${encodeURIComponent(collectionId)}/location`,
};

/**
 * Helper for JSON requests once backend routes are ready.
 */
export async function apiRequest(url, options = {}) {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `Request failed (${response.status})`);
  }

  return response.json();
}
