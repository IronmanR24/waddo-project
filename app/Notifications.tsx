import { useRouter } from "expo-router";
import React, { useEffect } from "react";
import { BackHandler, ImageBackground, Text, View } from "react-native";

export default function Notifications() {
  const router = useRouter();

  useEffect(() => {
    const handleBackButton = () => {
      router.push("/Home");
      return true; // Prevent default behavior (e.g., navigating back in the navigation stack)
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      handleBackButton
    );

    return () => {
      backHandler.remove();
    };
  }, []);

  return (
    <ImageBackground
      source={require("../assets/images/background.png")}
      className="flex-1"
    >
      <View className="p-4 flex-1 justify-center items-center">
        <Text className="uppercase text-sm font-bold">
          You do not have any notifications
        </Text>
      </View>
    </ImageBackground>
  );
}
