import { Stack } from "expo-router";
import React from "react";
import "./global.css"


export const linking = {
  prefixes: ["https://waddo.lk", "myapp://"],
  config: {
    screens: {
      Post: "Post",
    },
  },
};

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="Intro"
        options={{ headerShown: false, statusBarHidden: false }}
      />
      <Stack.Screen
        name="index"
        options={{
          headerShown: false,
          statusBarHidden: false,
          statusBarStyle: "light",
        }}
      />
      <Stack.Screen
        name="LandingSignup"
        options={{
          headerShown: false,
          statusBarHidden: false,
          statusBarStyle: "light",
        }}
      />
      <Stack.Screen
        name="Home"
        options={{
          headerShown: false,
          statusBarHidden: false,
          statusBarStyle: "light",
        }}
      />
      <Stack.Screen
        name="Feed"
        options={{
          headerShown: false,
          statusBarHidden: false,
          statusBarStyle: "light",
        }}
      />
      <Stack.Screen
        name="user/Profile"
        options={{
          headerShown: false,
          statusBarHidden: false,
          statusBarStyle: "light",
        }}
      />
      <Stack.Screen
        name="user/WaddaPublicProfile"
        options={{
          headerShown: false,
          statusBarHidden: false,
          statusBarStyle: "light",
        }}
      />
      <Stack.Screen
        name="UserSignup"
        options={{
          headerShown: false,
          statusBarHidden: false,
          statusBarStyle: "light",
        }}
      />
      <Stack.Screen
        name="WaddaSignup"
        options={{
          headerShown: false,
          statusBarHidden: false,
          statusBarStyle: "light",
        }}
      />
      <Stack.Screen
        name="Post"
        options={{
          headerShown: false,
          statusBarHidden: false,
          statusBarStyle: "light",
        }}
      />
      <Stack.Screen
        name="Likes"
        options={{
          headerShown: false,
          statusBarHidden: false,
          statusBarStyle: "light",
        }}
      />
      <Stack.Screen
        name="Notifications"
        options={{
          headerShown: false,
          statusBarHidden: false,
          statusBarStyle: "light",
        }}
      />
      <Stack.Screen
        name="HelpAndSupport"
        options={{
          headerShown: false,
          statusBarHidden: false,
          statusBarStyle: "light",
        }}
      />
    </Stack>
  );
}
