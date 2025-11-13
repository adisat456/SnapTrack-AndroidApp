// // src/screens/GeofenceScreen.jsx
// import React, { useEffect } from 'react';
// import { SafeAreaView, View, Text, Modal, Pressable } from 'react-native';
// import Toast from 'react-native-toast-message';

// import { useGeofence } from '../hooks/useGeofence';
// import StatusBadge from '../components/StatusBadge';
// import ControlBar from '../components/ControlBar';
// import { initNotifications } from '../services/notify';

// export default function GeofenceScreen() {
//   const { status, last, start, stop, center, radius, exitAlertVisible, acknowledgeExit } = useGeofence();

//   useEffect(() => {
//     initNotifications();
//   }, []);

//   return (
//     <>
//       <SafeAreaView style={{ flex: 1, padding: 16, backgroundColor: '#0b0b0b' }}>
//         <View style={{ gap: 12 }}>
//           <Text style={{ color: '#fff', fontSize: 22, fontWeight: '800' }}>
//             On-Device Geofencing
//           </Text>

//           <Text style={{ color: '#9aa0a6' }}>
//             Fence center: {center.lat.toFixed(5)}, {center.lon.toFixed(5)} • radius: {radius} m
//           </Text>

//           <StatusBadge status={status} />

//           <View style={{
//             marginTop: 8,
//             backgroundColor: '#161616',
//             borderRadius: 12,
//             padding: 12,
//             borderColor: '#2a2a2a',
//             borderWidth: 1
//           }}>
//             <Text style={{ color: '#9aa0a6', marginBottom: 6, fontWeight: '600' }}>
//               Last fix
//             </Text>
//             <Text style={{ color: '#d1d5db' }}>
//               {last ? `${last.lat.toFixed(5)}, ${last.lon.toFixed(5)}` : '—'}
//             </Text>
//             <Text style={{ color: '#9aa0a6', marginTop: 2 }}>
//               {last ? `acc≈${last.acc ?? '—'} m • ${new Date(last.ts).toLocaleTimeString()}` : ''}
//             </Text>
//             <Text style={{ color: '#9aa0a6', marginTop: 2 }}>
//               {last?.distance != null ? `distance: ${last.distance.toFixed(2)} m` : ''}
//             </Text>
//           </View>

//           <View style={{ marginTop: 8 }}>
//             <ControlBar onStart={start} onStop={stop} />
//           </View>

//           <Text style={{ color: '#71717a', marginTop: 12 }}>
//             Set Radius is {radius} meters.
//           </Text>
//         </View>
//       </SafeAreaView>
      
//       {/* Exit modal */}
//       <Modal transparent visible={exitAlertVisible} animationType="fade">
//         <View style={{
//           flex: 1,
//           backgroundColor: 'rgba(0,0,0,0.6)',
//           alignItems: 'center',
//           justifyContent: 'center',
//           padding: 24,
//         }}>
//           <View style={{
//             width: '100%',
//             backgroundColor: '#1f2937',
//             borderRadius: 16,
//             padding: 20,
//             borderColor: '#374151',
//             borderWidth: 1,
//           }}>
//             <Text style={{ color: '#fff', fontSize: 18, fontWeight: '800' }}>
//               Out of Fence
//             </Text>
//             <Text style={{ color: '#d1d5db', marginTop: 8 }}>
//               You moved outside the 5 m radius. Tap OK to stop vibration.
//             </Text>
//             <View style={{ marginTop: 16, alignSelf: 'flex-end' }}>
//               <Pressable
//                 onPress={acknowledgeExit}
//                 style={{
//                   backgroundColor: '#10b981',
//                   paddingVertical: 10,
//                   paddingHorizontal: 16,
//                   borderRadius: 10
//                 }}
//               >
//                 <Text style={{ color: '#06281e', fontWeight: '800' }}>OK</Text>
//               </Pressable>
//             </View>
//           </View>
//         </View>
//       </Modal>

//       <Toast />
//     </>
//   );
// }


// src/screens/GeofenceScreen.jsx
// import React, { useEffect } from 'react';
// import { SafeAreaView } from 'react-native';
// import Toast from 'react-native-toast-message';

// import GeofencePanel from './GeofencePanel';
// import AttendancePanel from './AttendancePanel';
// import { initNotifications } from '../services/notify';

// export default function GeofenceScreen() {
//   useEffect(() => {
//     // initialize channels & foreground tap handler once
//     initNotifications(); // optional callback handled in AttendancePanel if needed
//   }, []);

//   return (
//     <SafeAreaView style={{ flex: 1, padding: 16, backgroundColor: '#0b0b0b' }}>
//       <GeofencePanel />
//       <AttendancePanel />
//       <Toast />
//     </SafeAreaView>
//   );
// }
















// // src/screens/GeofenceScreen.jsx
// import React, { useEffect, useState } from 'react';
// import { SafeAreaView } from 'react-native';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import Toast from 'react-native-toast-message';

// import GeofencePanel from './GeofencePanel';
// import AttendancePanel from './AttendancePanel';

// import { initNotifications, sendExitNotification } from '../services/notify';
// import { startVibrationLoop } from '../utils/vibe';

// const STORAGE_KEY = '@ihrms:punch';

// export default function MainScreen() {
//   const [showPrompt, setShowPrompt] = useState(false);

//   useEffect(() => {
//     // Initialize notifications, wire notification taps to open attendance modal.
//     initNotifications(() => {
//       // onTap callback (foreground)
//       startVibrationLoop();
//       setShowPrompt(true);
//     });

//     // optional: background handler is registered in index.js per notifee docs

//     return () => {
//       // nothing to cleanup here (panels will cleanup their timers)
//     };
//   }, []);

//   /**
//    * Called by GeofencePanel when user exits the fence (exitAlertVisible true)
//    * This checks persisted attendance and only warns if attendance exists and is not marked.
//    */
//   const handleGeofenceExit = async () => {
//     try {
//       const raw = await AsyncStorage.getItem(STORAGE_KEY);
//       if (!raw) {
//         // No stored attendance — nothing to prompt
//         return;
//       }
//       const obj = JSON.parse(raw);
//       // If already marked => do nothing
//       if (obj.marked) {
//         return;
//       }

//       // Otherwise send immediate heads-up, vibrate and open the attendance prompt
//       await sendExitNotification();
//       startVibrationLoop();
//       setShowPrompt(true);
//       Toast.show({ type: 'info', text1: 'Please mark attendance', text2: 'You left the geofence and attendance is not marked.' });
//     } catch (e) {
//       console.warn('handleGeofenceExit error', e);
//     }
//   };

//   return (
//     <SafeAreaView style={{ flex: 1, padding: 16, backgroundColor: '#0b0b0b' }}>
//       {/* Geofence UI; will call onExit when a geofence exit occurs */}
//       <GeofencePanel onExit={handleGeofenceExit} />

//       {/* Attendance panel (same screen). Parent owns showPrompt state */}
//       <AttendancePanel showPrompt={showPrompt} setShowPrompt={setShowPrompt} />

//       <Toast />
//     </SafeAreaView>
//   );
// }





// src/screens/MainScreen.jsx
import React, { useEffect, useState } from 'react';
import { SafeAreaView, View, Button, Text } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Toast from 'react-native-toast-message';

import GeofencePanel from './GeofencePanel';
import AttendancePanel from './AttendancePanel';
import IpSetupModal from '../components/IpSetupModal';

import { initNotifications, sendExitNotification } from '../services/notify';
import { startVibrationLoop } from '../utils/vibe';
import { getSavedIP } from '../api/config';

const STORAGE_KEY = '@ihrms:punch';

export default function MainScreen() {
  const [showPrompt, setShowPrompt] = useState(false);
  const [ipModalVisible, setIpModalVisible] = useState(false);
  const [hasIP, setHasIP] = useState(false);
  const [savedIP, setSavedIP] = useState(null);

  useEffect(() => {
    // Initialize notifications, wire notification taps to open attendance modal.
    initNotifications(() => {
      // onTap callback (foreground)
      startVibrationLoop();
      setShowPrompt(true);
    });

    // Check for saved IP on mount
    (async () => {
      try {
        const ip = await getSavedIP();
        if (ip) {
          setSavedIP(ip);
          setHasIP(true);
        } else {
          // Prompt the user to enter server IP on first run
          setIpModalVisible(true);
        }
      } catch (e) {
        console.warn('Failed to read saved IP', e);
      }
    })();

    // optional: background handler is registered in index.js per notifee docs
    return () => {
      // panels will cleanup timers etc.
    };
  }, []);

  const onIpSaved = async () => {
    try {
      const ip = await getSavedIP();
      setSavedIP(ip);
      setHasIP(Boolean(ip));
      setIpModalVisible(false);
      Toast.show({ type: 'success', text1: 'Server IP and Port saved', text2: ip });
    } catch (e) {
      console.warn('onIpSaved error', e);
      setIpModalVisible(false);
    }
  };

  /**
   * Called by GeofencePanel when user exits the fence (exitAlertVisible true)
   * This checks persisted attendance and only warns if attendance exists and is not marked.
   */
  const handleGeofenceExit = async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (!raw) {
        // No stored attendance — nothing to prompt
        return;
      }
      const obj = JSON.parse(raw);
      // If already marked => do nothing
      if (obj.marked) {
        return;
      }

      // Otherwise send immediate heads-up, vibrate and open the attendance prompt
      await sendExitNotification();
      startVibrationLoop();
      setShowPrompt(true);
      Toast.show({ type: 'info', text1: 'Please mark attendance', text2: 'You left the geofence and attendance is not marked.' });
    } catch (e) {
      console.warn('handleGeofenceExit error', e);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, padding: 16, backgroundColor: '#0b0b0b' }}>
      {/* small header: show saved IP and a button to change it */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <Text style={{ color: '#ddd' }}>{savedIP ? `Server: ${savedIP}` : 'Server: not set'}</Text>
        <Button title="Set Server IP" color="#f97316" onPress={() => setIpModalVisible(true)} />
      </View>

      {/* Geofence UI; will call onExit when a geofence exit occurs */}
      <GeofencePanel onExit={handleGeofenceExit} />

      {/* Attendance panel (same screen). Parent owns showPrompt state.
          Only render attendance panel after IP is set to prevent fetch errors */}
      {hasIP ? (
        <AttendancePanel showPrompt={showPrompt} setShowPrompt={setShowPrompt} />
      ) : (
        <View style={{ marginTop: 14 }}>
          <Text style={{ color: '#888' }}>Enter server IP to enable attendance syncing.</Text>
        </View>
      )}

      <IpSetupModal visible={ipModalVisible} onClose={onIpSaved} />

      <Toast />
    </SafeAreaView>
  );
}
