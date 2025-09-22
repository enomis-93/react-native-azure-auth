import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { useAuthStore } from './store/authStore';
import LoginScreen from './components/LoginScreen';
import HomeScreen from './components/HomeScreen';

const Stack = createStackNavigator();

export default function App() {
  const { user } = useAuthStore();

  // Log app startup
  useEffect(() => {
    console.log('🚀 Azure SSO App Started');
    console.log('📱 React Native Expo with expo-auth-session');
  }, []);

  // Log authentication state changes
  useEffect(() => {
    if (user) {
      console.log('✅ User is authenticated, showing Home Screen');
    } else {
      console.log('❌ User not authenticated, showing Login Screen');
    }
  }, [user]);

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          <Stack.Screen name="Home" component={HomeScreen} />
        ) : (
          <Stack.Screen name="Login" component={LoginScreen} />
        )}
      </Stack.Navigator>
      <StatusBar style="auto" />
    </NavigationContainer>
  );
}
