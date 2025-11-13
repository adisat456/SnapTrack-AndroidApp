// src/notifications/scheduler.js
import notifee, {TimestampTrigger, TriggerType, AndroidImportance} from '@notifee/react-native';

/**
 * Schedule a notification at `date` (JS Date instance).
 * Returns the notification id (string).
 */
export async function scheduleLocal(id, date, title, message, channelId) {
  const notifId = String(id ?? Date.now());

  // Ensure channel exists
  try {
    await notifee.createChannel({
      id: channelId,
      name: 'Attendance Out-Time',
      importance: AndroidImportance.HIGH,
      vibration: true,
      sound: 'default',
    });
  } catch (e) {
    console.warn('createChannel error', e);
  }

  // Create a timestamp trigger (fires at given absolute time)
  const timestampTrigger = {
    type: TriggerType.TIMESTAMP,
    timestamp: date.getTime(),
    // optional: repeatFrequency, alarmManager, etc.
  };

  try {
    await notifee.createTriggerNotification(
      {
        id: notifId,
        title: title ?? 'Time to Punch Out',
        body: message ?? 'Out-time reached',
        android: {
          channelId,
          smallIcon: 'ic_launcher', // ensure you have an icon named ic_launcher or adjust
          pressAction: {
            id: 'default', // used to detect presses
          },
        },
      },
      timestampTrigger
    );
    console.log('Scheduled notifee trigger', notifId, 'at', date.toISOString());
    return notifId;
  } catch (err) {
    console.error('scheduleLocal error', err);
    throw err;
  }
}

/** Cancel a scheduled (trigger) notification by id */
export async function cancelLocal(id) {
  if (!id) return;
  try {
    // Cancel trigger if exists
    await notifee.cancelTriggerNotification(String(id));
    // Also cancel any displayed notification with same id
    await notifee.cancelNotification(String(id));
    console.log('Cancelled notifee notification', id);
  } catch (e) {
    console.warn('cancelLocal error', e);
  }
}
