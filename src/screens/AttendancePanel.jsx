import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  Button,
  TouchableOpacity,
  Modal,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Toast from 'react-native-toast-message';

import { getPunch } from '../api/punchApi';
import { scheduleLocal, cancelLocal } from '../notifications/scheduler';
import { startVibrationLoop, stopVibration } from '../utils/vibe';
import { initNotifications } from '../services/notify';

const STORAGE_KEY = '@ihrms:punch';
const CHANNEL_ID = 'attendance-outtime';

const fmt = (iso) =>
  new Date(iso).toLocaleString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    day: '2-digit',
    month: 'short',
  });
const msUntil = (iso) => new Date(iso).getTime() - Date.now();
const pad2 = (n) => String(n).padStart(2, '0');
const hms = (ms) => {
  const t = Math.max(0, Math.floor(ms / 1000));
  const hh = pad2(Math.floor(t / 3600));
  const mm = pad2(Math.floor((t % 3600) / 60));
  const ss = pad2(t % 60);
  return `${hh}:${mm}:${ss}`;
};

export default function AttendancePanel({ showPrompt, setShowPrompt }) {
  const [punch, setPunch] = useState(null);
  const [countdown, setCountdown] = useState('—');
  const [loadingPunch, setLoadingPunch] = useState(false);
  const [expired, setExpired] = useState(false); // true when outTime reached or passed

  const timerRef = useRef(null);
  const notifIdRef = useRef(null);

  // Initialize notifications (ensures channels exist). Parent handles tap by calling initNotifications callback in GeofenceScreen
  useEffect(() => {
    initNotifications(); // safe to call repeatedly
    // restore stored punch
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const obj = JSON.parse(raw);
          setPunch(obj);
          resumeFromStored(obj);
        }
      } catch (e) {
        console.warn('Failed to load stored punch', e);
      }
    })();

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      stopVibration();
      if (notifIdRef.current) cancelLocal(notifIdRef.current);
    };
  }, []);

  const persistPunch = async (obj) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(obj));
    } catch (e) {
      console.warn('persistPunch failed', e);
    }
  };

  const clearStoredPunch = async () => {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
      setPunch(null);
      setCountdown('—');
      setExpired(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      if (notifIdRef.current) {
        await cancelLocal(notifIdRef.current);
        notifIdRef.current = null;
      }
      Toast.show({ type: 'info', text1: 'Cleared stored attendance' });
    } catch (e) {
      console.warn('clearStoredPunch failed', e);
    }
  };

  const fetchPunch = async () => {
    try {
      setLoadingPunch(true);
      const json = await getPunch();
      if (!json || !json.inTime || !json.outTime) {
        throw new Error('Invalid response from server');
      }

      // set the marked flag to false when we fetch new data
      json.marked = false;

      setPunch(json);
      setExpired(false); // reset expired when new data comes in
      await persistPunch(json);
      await setupCountdownAndNotification(json);
      Toast.show({ type: 'success', text1: 'Fetched attendance' });
    } catch (e) {
      console.error('fetchPunch error', e);
      Alert.alert('Error', e.message || 'Failed to fetch attendance');
    } finally {
      setLoadingPunch(false);
    }
  };

  const resumeFromStored = async (stored) => {
    const left = msUntil(stored.outTime);
    if (left <= 0) {
      setCountdown('00:00:00');
      setExpired(true);
      setShowPrompt(true);
      startVibrationLoop();
      return;
    }

    setExpired(false);

    if (!notifIdRef.current) {
      const id = String(Date.now());
      notifIdRef.current = id;
      try {
        await scheduleLocal(
          id,
          new Date(Date.now() + left),
          'Time to Punch Out',
          `Out-time reached: ${fmt(stored.outTime)}`,
          CHANNEL_ID
        );
      } catch (e) {
        console.warn('resume schedule error', e);
      }
    }

    startCountdown(stored.outTime);
  };

  const setupCountdownAndNotification = async (json) => {
    if (notifIdRef.current) {
      try { await cancelLocal(notifIdRef.current); } catch (_) {}
      notifIdRef.current = null;
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    const left = msUntil(json.outTime);
    if (left > 1500) {
      setExpired(false);
      const id = String(Date.now());
      notifIdRef.current = id;
      try {
        await scheduleLocal(
          id,
          new Date(Date.now() + left),
          'Time to Punch Out',
          `Out-time reached: ${fmt(json.outTime)}`,
          CHANNEL_ID
        );
      } catch (e) {
        console.warn('scheduleLocal failed', e);
      }
      startCountdown(json.outTime);
    } else {
      // already passed
      setCountdown('00:00:00');
      setExpired(true);
      setShowPrompt(true);
      startVibrationLoop();
    }
  };

  const startCountdown = (outIso) => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      const ms = msUntil(outIso);
      setCountdown(hms(ms));
      if (ms <= 0) {
        clearInterval(timerRef.current);
        timerRef.current = null;
        setCountdown('00:00:00');
        setExpired(true);
        setShowPrompt(true);
        startVibrationLoop();
      }
    }, 1000);
  };

  const markAttendance = async () => {
    stopVibration();
    setShowPrompt(false);

    if (punch) {
      const updated = { ...punch, marked: true };
      setPunch(updated);
      await persistPunch(updated);
    }

    if (notifIdRef.current) {
      await cancelLocal(notifIdRef.current);
      notifIdRef.current = null;
    }
    Toast.show({ type: 'success', text1: 'Marked attendance' });
  };

  const snooze = async (mins) => {
    stopVibration();
    setShowPrompt(false);

    if (notifIdRef.current) {
      try { await cancelLocal(notifIdRef.current); } catch (_) {}
      notifIdRef.current = null;
    }

    const id = String(Date.now());
    notifIdRef.current = id;
    const ms = Math.max(1, mins) * 60 * 1000;
    await scheduleLocal(id, new Date(Date.now() + ms), `Snoozed ${mins} min`, 'Tap to mark attendance', CHANNEL_ID);
    Toast.show({ type: 'info', text1: `Snoozed ${mins} minutes` });
  };

  return (
    <View style={{
      marginTop: 20,
      backgroundColor: '#0f1724',
      borderRadius: 12,
      padding: 12,
      borderColor: '#1f2937',
      borderWidth: 1,
    }}>
      <Text style={{ color: '#fff', fontSize: 18, fontWeight: '700' }}>Attendance</Text>
      <Text style={{ color: '#9aa0a6', marginTop: 6 }}>
        Fetch your in/out times from iHRMS and schedule an out-time alert.
      </Text>

      <View style={{ marginTop: 10, flexDirection: 'row', gap: 8 }}>
        <Button title={loadingPunch ? 'Syncing…' : 'Fetch Today'} onPress={fetchPunch} />
        <View style={{ width: 8 }} />
        <Button title="Clear Stored" onPress={clearStoredPunch} color="#ef4444" />
      </View>

      {punch ? (
        <View style={{ marginTop: 10 }}>
          <Text style={{ color: '#bbb' }}>In:  {fmt(punch.inTime)}</Text>
          <Text style={{ color: '#bbb' }}>Out: {fmt(punch.outTime)}</Text>
          <Text style={{ color: '#9fe7a4', fontSize: 16, marginTop: 6 }}>Countdown: {countdown}</Text>
          <Text style={{ color: '#888', fontSize: 12, marginTop: 6 }}>Last sync: {new Date(punch.scrapedAt).toLocaleString()}</Text>

          <View style={{ marginTop: 8, flexDirection: 'row', gap: 8 }}>
            {/* quick snooze shortcuts always available? we now hide them until expired */}
            
            {expired && (
              <>
                <TouchableOpacity onPress={() => snooze(5)} style={{ backgroundColor: '#334155', padding: 10, borderRadius: 8 }}>
                  <Text style={{ color: '#fff' }}>Snooze 5m</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => snooze(10)} style={{ backgroundColor: '#475569', padding: 10, borderRadius: 8 }}>
                  <Text style={{ color: '#fff' }}>Snooze 10m</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => snooze(15)} style={{ backgroundColor: '#64748b', padding: 10, borderRadius: 8 }}>
                  <Text style={{ color: '#fff' }}>Snooze 15m</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      ) : (
        <Text style={{ color: '#777', marginTop: 8 }}>No stored attendance. Press "Fetch Today" to retrieve.</Text>
      )}

      {/* Out-time prompt modal */}
      <Modal visible={showPrompt} transparent animationType="fade">
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center', padding: 24 }}>
          <View style={{ backgroundColor: '#1c1c1e', borderRadius: 16, padding: 20, width: '100%' }}>
            <Text style={{ color: '#fff', fontSize: 18, fontWeight: '700', marginBottom: 12 }}>Time to Punch Out</Text>
            <Text style={{ color: '#bbb', marginBottom: 16 }}>
              {expired ? 'Out-time reached. Please mark your attendance or snooze the reminder.' : 'Please mark your attendance.'}
            </Text>

            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity onPress={markAttendance} style={{ flex: 1, backgroundColor: '#22c55e', padding: 12, borderRadius: 10, alignItems: 'center' }}>
                <Text style={{ color: '#fff', fontWeight: '700' }}>Yes, Marked</Text>
              </TouchableOpacity>

              {/* show snooze only when expired */}
              {expired ? (
                <TouchableOpacity onPress={() => snooze(5)} style={{ flex: 1, backgroundColor: '#334155', padding: 12, borderRadius: 10, alignItems: 'center' }}>
                  <Text style={{ color: '#fff' }}>Snooze 5m</Text>
                </TouchableOpacity>
              ) : (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                  {/* silent placeholder to keep layout */}
                </View>
              )}
            </View>

            {/* additional snooze row when expired */}
            {expired && (
              <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
                <TouchableOpacity onPress={() => snooze(10)} style={{ flex: 1, backgroundColor: '#475569', padding: 12, borderRadius: 10, alignItems: 'center' }}>
                  <Text style={{ color: '#fff' }}>Snooze 10m</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => snooze(15)} style={{ flex: 1, backgroundColor: '#64748b', padding: 12, borderRadius: 10, alignItems: 'center' }}>
                  <Text style={{ color: '#fff' }}>Snooze 15m</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

