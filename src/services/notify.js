// import notifee, { AndroidImportance } from '@notifee/react-native';

// export async function initNotifications() {
//   // Android channel
//   await notifee.createChannel({
//     id: 'geofence_alerts',
//     name: 'Geofence Alerts',
//     importance: AndroidImportance.HIGH,
//     sound: 'default',
//   });
// }

// export async function sendExitNotification() {
//   await notifee.displayNotification({
//     title: 'Out of Fence',
//     body: 'You moved outside the 15 m radius.',
//     android: {
//       channelId: 'geofence_alerts',
//       // Heads-up
//       pressAction: { id: 'default' },
//       smallIcon: 'ic_launcher', // default app icon
//     },
//   });
// }

import notifee, { AndroidImportance, EventType } from '@notifee/react-native';

// Define channel IDs
const GEOFENCE_CHANNEL = 'geofence_alerts';
const ATTENDANCE_CHANNEL = 'attendance-outtime';

/**
 * Initialize both notification channels and optionally attach tap handler.
 * Call once (e.g., in App.jsx or GeofenceScreen).
 *
 * @param {Function} onTap - optional callback when notification pressed
 */
export async function initNotifications(onTap) {
  try {
    // Create or update the Geofence channel
    await notifee.createChannel({
      id: GEOFENCE_CHANNEL,
      name: 'Geofence Alerts',
      importance: AndroidImportance.HIGH,
      sound: 'default',
      vibration: true,
    });

    // Create or update the Attendance channel
    await notifee.createChannel({
      id: ATTENDANCE_CHANNEL,
      name: 'Attendance Out-Time',
      importance: AndroidImportance.HIGH,
      sound: 'default',
      vibration: true,
    });

    console.log('[Notify] Channels initialized');

    // If a callback was provided, wire it to foreground notification taps
    if (onTap) {
      notifee.onForegroundEvent(({ type, detail }) => {
        if (type === EventType.PRESS || type === EventType.ACTION_PRESS) {
          console.log('[Notify] Foreground press detected', detail.notification?.id);
          onTap(detail);
        }
      });
    }
  } catch (err) {
    console.error('[Notify] initNotifications error', err);
  }
}

/**
 * Send an immediate heads-up notification for leaving geofence
 */
export async function sendExitNotification() {
  try {
    await notifee.displayNotification({
      title: 'Out of Fence',
      body: 'You moved outside the 15 m radius.',
      android: {
        channelId: GEOFENCE_CHANNEL,
        smallIcon: 'ic_launcher', // or your own icon in res
        pressAction: { id: 'default' },
        importance: AndroidImportance.HIGH,
      },
    });
  } catch (e) {
    console.error('[Notify] sendExitNotification error', e);
  }
}

/**
 * Send an immediate notification (used for debugging or instant alerts)
 */
export async function sendImmediate(title, message, channelId = ATTENDANCE_CHANNEL) {
  try {
    await notifee.displayNotification({
      title,
      body: message,
      android: {
        channelId,
        smallIcon: 'ic_launcher',
        pressAction: { id: 'default' },
        importance: AndroidImportance.HIGH,
      },
    });
  } catch (e) {
    console.error('[Notify] sendImmediate error', e);
  }
}
