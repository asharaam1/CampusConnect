// src/navigation/MainTabNavigator.tsx
import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import FeedScreen from '../screens/home/FeedScreen';
import DiscoverScreen from '../screens/home/DiscoverScreen';
import NotificationsScreen from '../screens/NotificationsScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import ComponentShowcaseScreen from '../screens/ComponentShowcaseScreen';
 
const Tab = createBottomTabNavigator();
 
export default function MainTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          const icons: Record<string, string> = {
            Feed:          focused ? 'home'           : 'home-outline',
            Discover:      focused ? 'compass'        : 'compass-outline',
            Notifications: focused ? 'notifications'  : 'notifications-outline',
            Showcase:      focused ? 'layers'         : 'layers-outline',
            Profile:       focused ? 'person'         : 'person-outline',
          };
          return <Ionicons name={icons[route.name] as any} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#1A56A0',
        tabBarInactiveTintColor: '#9CA3AF',
        tabBarStyle: { paddingBottom: 5, height: 60 },
      })}
    >
      <Tab.Screen name='Feed'          component={FeedScreen} />
      <Tab.Screen name='Discover'      component={DiscoverScreen} />
      <Tab.Screen name='Notifications' component={NotificationsScreen} />
      <Tab.Screen name='Showcase'      component={ComponentShowcaseScreen} />
      <Tab.Screen name='Profile'       component={ProfileScreen} />
    </Tab.Navigator>
  );
}
