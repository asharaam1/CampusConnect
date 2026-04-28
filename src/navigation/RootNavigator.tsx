import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import { useAuth } from "../hooks/useAuth";
import AuthNavigator from "./AuthNavigator";
import MainTabNavigator from "./MainTabNavigator";
import CommentsScreen from "../screens/home/CommentsScreen";
import CreatePostScreen from "../screens/home/CreatePostScreen";
import SplashScreen from "../screens/SplashScreen";

const Stack = createStackNavigator();

export default function RootNavigator() {
  const { user, loading } = useAuth();

  if (loading) return <SplashScreen />;

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          <>
            <Stack.Screen name="Main" component={MainTabNavigator} />
            <Stack.Screen
              name="Comments"
              component={CommentsScreen}
              options={{ headerShown: true, title: "Comments", headerStyle: { backgroundColor: "#1A56A0" }, headerTintColor: "#fff" }}
            />
            <Stack.Screen
              name="CreatePost"
              component={CreatePostScreen}
              options={{ headerShown: true, title: "Create Post", headerStyle: { backgroundColor: "#1A56A0" }, headerTintColor: "#fff" }}
            />
          </>
        ) : (
          <Stack.Screen name="Auth" component={AuthNavigator} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
