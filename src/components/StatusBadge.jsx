import React from 'react';
import { View, Text } from 'react-native';

export default function StatusBadge({ status }) {
  const bg =
    status === 'inside' ? '#133d26' :
    status === 'outside' ? '#402128' :
    '#2b2b2b';

  const color =
    status === 'inside' ? '#5cff8d' :
    status === 'outside' ? '#ff7680' :
    '#ddd';

  return (
    <View style={{
      alignSelf: 'flex-start',
      backgroundColor: bg,
      borderColor: color,
      borderWidth: 1,
      borderRadius: 999,
      paddingVertical: 6,
      paddingHorizontal: 12,
    }}>
      <Text style={{ color, fontWeight: '700', letterSpacing: 0.5 }}>
        {status.toUpperCase()}
      </Text>
    </View>
  );
}
