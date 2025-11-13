import { useEffect, useRef, useState } from 'react';
import { Alert, Vibration, PermissionsAndroid, Platform } from 'react-native';
import Geolocation from 'react-native-geolocation-service';
import Toast from 'react-native-toast-message';
import { openSettings, RESULTS, check, request } from 'react-native-permissions';

import { ensureLocationPermissions } from '../services/permissions';
import { haversine, FENCE_CENTER, FENCE_RADIUS_M } from '../utils/geo';
import { Logger } from '../services/logging';
import { sendExitNotification } from '../services/notify';

const TAG = 'useGeofence';

const TRANSITION_DEBOUNCE_MS = 3000;
const MIN_ACCEPTABLE_ACCURACY_M = 15;

const geoOptions = {
  enableHighAccuracy: true,
  distanceFilter: 0,
  interval: 4000,
  fastestInterval: 2000,
  showsBackgroundLocationIndicator: true,
};

export function useGeofence() {
  const watchId = useRef(null);
  const [authorized, setAuthorized] = useState(false);
  const [status, setStatus] = useState('unknown'); // 'inside'|'outside'|'unknown'
  const [last, setLast] = useState(null);          // {lat, lon, acc, ts, distance}
  const [exitAlertVisible, setExitAlertVisible] = useState(false);

  const prevStatus = useRef('unknown');
  const lastTransitionAt = useRef(0);
  const vibrateTimer = useRef(null);

  useEffect(() => {
    (async () => {
      const ok = await ensureLocationPermissions();
      setAuthorized(ok);
      Logger.info(TAG, 'Permissions:', ok ? 'GRANTED' : 'DENIED');
      if (!ok) {
        Alert.alert(
          'Location permission required',
          'Please grant location access to use geofencing.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Open Settings', onPress: () => openSettings() },
          ]
        );
      }
      // Android 13+ notifications permission (best effort)
      if (Platform.OS === 'android' && Platform.Version >= 33) {
        try {
          const res = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
          Logger.info(TAG, 'POST_NOTIFICATIONS:', res);
        } catch {}
      }
    })();
    return () => stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startVibrationLoop = () => {
    stopVibrationLoop();
    // continuous pulse every 800ms until stopped
    const vibrateOnce = () => Vibration.vibrate(600);
    vibrateOnce();
    vibrateTimer.current = setInterval(vibrateOnce, 800);
  };

  const stopVibrationLoop = () => {
    if (vibrateTimer.current) {
      clearInterval(vibrateTimer.current);
      vibrateTimer.current = null;
    }
    Vibration.cancel();
  };

  const onExitFence = () => {
    Logger.info(TAG, 'EXIT fence → notify + vibrate');
    sendExitNotification();
    setExitAlertVisible(true);
    startVibrationLoop();
  };

  const acknowledgeExit = () => {
    stopVibrationLoop();
    setExitAlertVisible(false);
  };

  const start = () => {
    if (!authorized) {
      Toast.show({ type: 'error', text1: 'Not authorized', text2: 'Enable location permissions' });
      return;
    }
    if (watchId.current != null) return;

    Logger.info(TAG, 'Starting watchPosition', geoOptions);

    watchId.current = Geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        const ts = pos.timestamp ?? Date.now();

        if (accuracy != null && accuracy > MIN_ACCEPTABLE_ACCURACY_M) {
          Logger.debug(TAG, 'Skipping low-accuracy fix', { accuracy });
          return;
        }

        const d = haversine(latitude, longitude, FENCE_CENTER.lat, FENCE_CENTER.lon);
        const current = d <= FENCE_RADIUS_M ? 'inside' : 'outside';
        setLast({ lat: latitude, lon: longitude, acc: accuracy ?? undefined, ts, distance: d });

        const now = Date.now();
        if (current !== prevStatus.current) {
          const elapsed = now - lastTransitionAt.current;
          if (elapsed >= TRANSITION_DEBOUNCE_MS) {
            prevStatus.current = current;
            lastTransitionAt.current = now;
            setStatus(current);

            const msg = `→ ${current.toUpperCase()} | d=${d.toFixed(2)}m • acc≈${accuracy ?? 'n/a'}m`;
            Logger.info(TAG, 'Transition', msg);
            Toast.show({
              type: current === 'inside' ? 'success' : 'info',
              text1: `Fence ${current}`,
              text2: `Distance=${d.toFixed(2)} m • Acc≈${accuracy ?? 'n/a'} m`,
            });

            if (current === 'outside') onExitFence();
            if (current === 'inside' && exitAlertVisible) {
              // If user walked back inside while vibrating, stop it (optional)
              acknowledgeExit();
            }
          } else {
            Logger.debug(TAG, 'Debounced transition', { current, elapsed });
          }
        } else {
          setStatus(current);
          Logger.debug(TAG, 'Steady', current, `d=${d.toFixed(2)}m`);
        }
      },
      (err) => {
        Logger.error(TAG, 'watchPosition error', err);
        Toast.show({ type: 'error', text1: 'Location error', text2: err?.message ?? 'Unknown' });
      },
      geoOptions
    );
  };

  const stop = () => {
    if (watchId.current != null) {
      Logger.info(TAG, 'Stopping watchPosition');
      Geolocation.clearWatch(watchId.current);
      watchId.current = null;
      Toast.show({ type: 'info', text1: 'Tracking stopped' });
    }
    acknowledgeExit(); // ensure vibration stops if tracking stops
  };

  return {
    status,
    last,
    start,
    stop,
    center: FENCE_CENTER,
    radius: FENCE_RADIUS_M,
    exitAlertVisible,
    acknowledgeExit,
  };
}
