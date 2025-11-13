import { Platform } from 'react-native';
import { PERMISSIONS, RESULTS, requestMultiple } from 'react-native-permissions';

export async function ensureLocationPermissions() {
  const reqs = Platform.select({
    ios: [PERMISSIONS.IOS.LOCATION_WHEN_IN_USE],
    android: [
      PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION,
      PERMISSIONS.ANDROID.ACCESS_COARSE_LOCATION,
    ],
  });
  const res = await requestMultiple(reqs);
  const values = Object.values(res);
  return values.every(v => v === RESULTS.GRANTED || v === RESULTS.LIMITED);
}
