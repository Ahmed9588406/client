import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import VideoListScreen from './screens/VideoListScreen';
import VideoPlayerScreen from './screens/VideoPlayerScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <Stack.Navigator initialRouteName="VideoList">
      <Stack.Screen name="VideoList" component={VideoListScreen} options={{ title: 'Videos' }} />
      <Stack.Screen name="Player" component={VideoPlayerScreen} options={{ title: 'Player' }} />
    </Stack.Navigator>
  );
}
