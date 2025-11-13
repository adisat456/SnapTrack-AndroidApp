// src/utils/vibe.js
import { Vibration } from 'react-native';
let vibrating = false;

export function startVibrationLoop() {
  if (vibrating) return;
  vibrating = true;
  Vibration.vibrate([0, 1000, 500], true); // 1s on / 0.5s off
}

export function stopVibration() {
  vibrating = false;
  Vibration.cancel();
}
