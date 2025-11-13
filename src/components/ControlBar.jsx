import React from 'react';
import { View, Button } from 'react-native';

export default function ControlBar({ onStart, onStop }) {
  return (
    <View style={{ flexDirection: 'row', gap: 12 }}>
      <Button title="Start" onPress={onStart} />
      <Button title="Stop" onPress={onStop} />
    </View>
  );
}
