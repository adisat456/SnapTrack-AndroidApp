// src/components/IpSetupModal.jsx
import React, { useState, useEffect } from 'react';
import { Modal, View, Text, TextInput, TouchableOpacity } from 'react-native';
import { saveIP, getSavedIP } from '../api/config';

export default function IpSetupModal({ visible, onClose }) {
  const [ip, setIp] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const saved = await getSavedIP();
        if (saved) setIp(saved);
      } catch (e) {
        // ignore
      }
    })();
  }, [visible]);

  const handleSave = async () => {
    const trimmed = (ip || '').trim();
    if (!trimmed) return;
    // basic sanity: allow hostname or IPv4
    await saveIP(trimmed);
    if (typeof onClose === 'function') onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={{
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.6)',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24
      }}>
        <View style={{
          width: '100%',
          backgroundColor: '#1f2937',
          borderRadius: 16,
          padding: 20,
          borderColor: '#374151',
          borderWidth: 1
        }}>
          <Text style={{ color: '#fff', fontSize: 18, fontWeight: '700', marginBottom: 12 }}>
            Enter Server IP with Port
          </Text>
          <TextInput
            value={ip}
            onChangeText={setIp}
            placeholder="e.g. 192.168.1.50:3001"
            placeholderTextColor="#888"
            keyboardType="default"
            autoCapitalize="none"
            style={{
              borderWidth: 1,
              borderColor: '#555',
              borderRadius: 10,
              color: '#fff',
              paddingHorizontal: 12,
              paddingVertical: 8,
              marginBottom: 16,
            }}
          />
          <TouchableOpacity
            onPress={handleSave}
            style={{
              backgroundColor: '#22c55e',
              padding: 12,
              borderRadius: 10,
              alignItems: 'center',
            }}
          >
            <Text style={{ color: '#06281e', fontWeight: '700' }}>Save</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}
