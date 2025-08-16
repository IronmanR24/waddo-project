import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { Linking } from "react-native";
import Home from "./Home";
// import WaddaSignup from "./WaddaSignup";
// import Profile from "./user/Profile";
// import Feed from "./Feed";
// import Likes from "./Likes";
// import Post from "./Post";
// import WaddaPublicProfile from "./user/WaddaPublicProfile";
// import LandingSignup from "./LandingSignup";
// import UserSignup from "./UserSignup";
// import LandingSignup from "./LandingSignup";
// import HelpAndSupport from "./HelpAndSupport";

export default function Index() {
  const [isIntroSeen, setIsIntroSeen] = useState<boolean | null>(null);
  const router = useRouter();

  // useEffect(() => {
  //   const checkIntroStatus = async () => {
  //     try {
  //       const value = await AsyncStorage.getItem("@hasSeenIntro");
  //       console.log("has seen intro", value);
  //       if (value === "true") {
  //         setIsIntroSeen(value === "true");
  //       }
  //     } catch (error) {
  //       console.error("Error checking intro status:", error);
  //     }
  //   };

  //   checkIntroStatus();
  // }, []);

  // useEffect(() => {
  //   if (isIntroSeen !== null) {
  //     router.replace(isIntroSeen ? "/Home" : "/Intro");
  //   }
  // }, [isIntroSeen, router]);

  useEffect(() => {
    const handleDeepLink = (event: { url: string }) => {
      const url = event.url;
      if (url) {
        const match = url.match(
          /(?:myapp:\/\/|https:\/\/waddo\.lk\/)post\/(.*)/
        );
        if (match) {
          const postID = match[1];
          router.push("/Post"); // Navigate to the post details page
        }
      }
    };

    // Listen for deep links
    Linking.addEventListener("url", handleDeepLink);

    // Check if the app was opened via a deep link
    Linking.getInitialURL().then((url) => {
      if (url) handleDeepLink({ url });
    });

    return () => {
      Linking.removeAllListeners("url");
    };
  }, [router]);

  return <Home />;
  // return <HelpAndSupport />;
  // return <Likes />;
  // return <WaddaPublicProfile />;
  // return <Profile />;
  // return <LandingSignup />;
  // return <WaddaSignup />;
  // return <Post />;
}
