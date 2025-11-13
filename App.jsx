// App.jsx
import * as React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import MainScreen from './src/screens/MainScreen';
import { Button } from 'react-native';
import { SafeAreaView } from 'react-native';


const Stack = createNativeStackNavigator();

export default function App() {
  return (
   <SafeAreaView style={{ flex: 1, backgroundColor: '#0b0b0b' }}>
      <MainScreen />
    </SafeAreaView>
  );
}
