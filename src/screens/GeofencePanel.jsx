// // src/screens/GeofencePanel.jsx
// import React from 'react';
// import { View, Text, Modal, Pressable } from 'react-native';
// import { useGeofence } from '../hooks/useGeofence';
// import StatusBadge from '../components/StatusBadge';
// import ControlBar from '../components/ControlBar';

// export default function GeofencePanel() {
//   const { status, last, start, stop, center, radius, exitAlertVisible, acknowledgeExit } = useGeofence();

//   return (
//     <>
//       <View style={{ gap: 12 }}>
//         <Text style={{ color: '#fff', fontSize: 22, fontWeight: '800' }}>
//           On-Device Geofencing
//         </Text>

//         <Text style={{ color: '#9aa0a6' }}>
//           Fence center: {center.lat.toFixed(5)}, {center.lon.toFixed(5)} • radius: {radius} m
//         </Text>

//         <StatusBadge status={status} />

//         <View style={{
//           marginTop: 8,
//           backgroundColor: '#161616',
//           borderRadius: 12,
//           padding: 12,
//           borderColor: '#2a2a2a',
//           borderWidth: 1
//         }}>
//           <Text style={{ color: '#9aa0a6', marginBottom: 6, fontWeight: '600' }}>
//             Last fix
//           </Text>
//           <Text style={{ color: '#d1d5db' }}>
//             {last ? `${last.lat.toFixed(5)}, ${last.lon.toFixed(5)}` : '—'}
//           </Text>
//           <Text style={{ color: '#9aa0a6', marginTop: 2 }}>
//             {last ? `acc≈${last.acc ?? '—'} m • ${new Date(last.ts).toLocaleTimeString()}` : ''}
//           </Text>
//           <Text style={{ color: '#9aa0a6', marginTop: 2 }}>
//             {last?.distance != null ? `distance: ${last.distance.toFixed(2)} m` : ''}
//           </Text>
//         </View>

//         <View style={{ marginTop: 8 }}>
//           <ControlBar onStart={start} onStop={stop} />
//         </View>

//         <Text style={{ color: '#71717a', marginTop: 12 }}>
//           Set Radius is {radius} meters.
//         </Text>
//       </View>

//       {/* Geofence exit modal */}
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
//               You moved outside the {radius} m radius. Tap OK to stop vibration.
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
//     </>
//   );
// }




// src/screens/GeofencePanel.jsx
import React, { useEffect } from 'react';
import { View, Text, Modal, Pressable } from 'react-native';
import { useGeofence } from '../hooks/useGeofence';
import StatusBadge from '../components/StatusBadge';
import ControlBar from '../components/ControlBar';

export default function GeofencePanel({ onExit }) {
  const { status, last, start, stop, center, radius, exitAlertVisible, acknowledgeExit } = useGeofence();

  // When the internal geofence exit modal becomes visible, notify parent to decide whether to show attendance prompt
  useEffect(() => {
    if (exitAlertVisible) {
      if (typeof onExit === 'function') {
        onExit();
      }
    }
  }, [exitAlertVisible, onExit]);

  return (
    <>
      <View style={{ gap: 12 }}>
        <Text style={{ color: '#fff', fontSize: 22, fontWeight: '800' }}>
          On-Device Geofencing
        </Text>

        <Text style={{ color: '#9aa0a6' }}>
          Fence center: {center.lat.toFixed(5)}, {center.lon.toFixed(5)} • radius: {radius} m
        </Text>

        <StatusBadge status={status} />

        <View style={{
          marginTop: 8,
          backgroundColor: '#161616',
          borderRadius: 12,
          padding: 12,
          borderColor: '#2a2a2a',
          borderWidth: 1
        }}>
          <Text style={{ color: '#9aa0a6', marginBottom: 6, fontWeight: '600' }}>
            Last fix
          </Text>
          <Text style={{ color: '#d1d5db' }}>
            {last ? `${last.lat.toFixed(5)}, ${last.lon.toFixed(5)}` : '—'}
          </Text>
          <Text style={{ color: '#9aa0a6', marginTop: 2 }}>
            {last ? `acc≈${last.acc ?? '—'} m • ${new Date(last.ts).toLocaleTimeString()}` : ''}
          </Text>
          <Text style={{ color: '#9aa0a6', marginTop: 2 }}>
            {last?.distance != null ? `distance: ${last.distance.toFixed(2)} m` : ''}
          </Text>
        </View>

        <View style={{ marginTop: 8 }}>
          <ControlBar onStart={start} onStop={stop} />
        </View>

        <Text style={{ color: '#71717a', marginTop: 12 }}>
          Set Radius is {radius} meters.
        </Text>
      </View>

      {/* Geofence exit modal (still shown, independent of attendance modal) */}
      <Modal transparent visible={exitAlertVisible} animationType="fade">
        <View style={{
          flex: 1,
          backgroundColor: 'rgba(0,0,0,0.6)',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 24,
        }}>
          <View style={{
            width: '100%',
            backgroundColor: '#1f2937',
            borderRadius: 16,
            padding: 20,
            borderColor: '#374151',
            borderWidth: 1,
          }}>
            <Text style={{ color: '#fff', fontSize: 18, fontWeight: '800' }}>
              Out of Fence
            </Text>
            <Text style={{ color: '#d1d5db', marginTop: 8 }}>
              You moved outside the {radius} m radius. Tap OK to stop vibration.
            </Text>
            <View style={{ marginTop: 16, alignSelf: 'flex-end' }}>
              <Pressable
                onPress={acknowledgeExit}
                style={{
                  backgroundColor: '#10b981',
                  paddingVertical: 10,
                  paddingHorizontal: 16,
                  borderRadius: 10
                }}
              >
                <Text style={{ color: '#06281e', fontWeight: '800' }}>OK</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}
