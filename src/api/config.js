// src/api/config.js
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@api:ip';

/**
 * Get the saved IP address from storage.
 */
export async function getSavedIP() {
  return AsyncStorage.getItem(STORAGE_KEY);
}

/**
 * Save an IP address to storage.
 */
export async function saveIP(ip) {
  if (!ip) return;
  await AsyncStorage.setItem(STORAGE_KEY, ip);
}

/**
 * Build the full API URL given a path.
 */
// export async function buildApiUrl(path = '') {
//   let ip = await getSavedIP();
//   if (!ip) {
//     throw new Error('No server IP set. Please set it first.');
//   }
//   // Ensure path starts with /
//   const normalized = path.startsWith('/') ? path : '/' + path;
//   return `http://${ip}:3001${normalized}`;
// }

export async function buildApiUrl(path = '') {
  // This value should now be in the format 'IP:PORT' 
  // (e.g., '10.208.23.147:3001')
  let ipAndPort = await getSavedIP();
  if (!ipAndPort) {
    throw new Error('No server IP & Port set. Please set it first.');
  }

  // Ensure path starts with /
  const normalized = path.startsWith('/') ? path : '/' + path;

  // Clean up the saved value
  const cleanAddress = ipAndPort
    .replace(/^https?:\/\//, '') // Remove http:// or https://
    .replace(/\/$/, '');          // Remove trailing slash

  // Return the full URL without the hardcoded port
  return `http://${cleanAddress}${normalized}`;
}
