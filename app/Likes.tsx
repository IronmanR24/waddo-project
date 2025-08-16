import { FIREBASE_STORE } from "@/FirebaseConfig";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { collection, doc, getDoc, getDocs } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  BackHandler,
  FlatList,
  Image,
  ImageBackground,
  Linking,
  Platform,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import * as IntentLauncher from "expo-intent-launcher";

export default function Likes() {
  const router = useRouter();
  const [userDetails, setUserDetails] = useState<any>({});
  // const [waddaData, setWaddaData] = useState<any>({});
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [district, setDistrict] = useState<any[]>();
  const [categories, setCategories] = useState<any[]>();
  const [favouriteWaddas, setFavouriteWaddas] = useState<any[]>([]);

  const db = FIREBASE_STORE;

  useEffect(() => {
    Linking.openURL("myapp://post/aCVQujr91m7ZrEnHUCyq");
  }, []);

  const getAppConfigs = async () => {
    setIsLoading(true);
    let district: any[] = [];
    let categories: any[] = [];
    try {
      const districtRef = doc(db, "appConfigs", "district");
      const districtSnap = await getDoc(districtRef);
      const categoriesRef = doc(db, "appConfigs", "skillCategory");
      const categoriesSnap = await getDoc(categoriesRef);

      if (districtSnap.exists()) {
        const data = districtSnap.data();
        Object.entries(data).map(([lable, value]) => {
          let districtData = {
            label: lable,
            value: value,
          };
          district.push(districtData);
        });
        setDistrict(district);
        // setIsLoading(false);
      } else {
        console.log("No such district document!");
        // setIsLoading(false);
      }

      if (categoriesSnap.exists()) {
        const data = categoriesSnap.data();
        Object.entries(data).map(([lable, value]) => {
          let categoriesData = {
            label: lable,
            value: value,
          };
          categories.push(categoriesData);
        });
        setCategories(categories);
        // setIsLoading(false);
      } else {
        console.log("No such categories document!");
        setIsLoading(false);
      }
    } catch (error) {
      console.error("Error fetching document:", error);
      setIsLoading(false);
    } finally {
      setIsLoading(false);
    }
  };

  const getUserDetails = async () => {
    setIsLoading(true);
    const session = await AsyncStorage.getItem("loggedInUser");
    try {
      if (session) {
        setIsLoggedIn(true);
        const uid = JSON.parse(session) || "";
        // console.log("session", session);
        const waddaRef = doc(db, "wadda", uid);
        const userRef = doc(db, "users", uid);

        const waddaSnap = await getDoc(waddaRef);
        const userSnap = await getDoc(userRef);

        if (waddaSnap.exists()) {
          const waddaData = waddaSnap.data();

          // Fetch sub-collections (favourites)
          const likesCollection = collection(userRef, "likes");
          const likesSnapshot = await getDocs(likesCollection);
          const likes = likesSnapshot.docs.map((doc) => doc.data());

          // Remove duplicates from likes by waddaID
          const uniqueLikes = Array.from(
            new Set(likes.map((like) => like.waddaID))
          ).map((waddaID) => likes.find((like) => like.waddaID === waddaID));

          // Loop through unique favourites and fetch the corresponding Wadda data based on waddaID
          const waddaDetails = await Promise.all(
            uniqueLikes.map(async (like: any) => {
              const waddaID = like.waddaID;
              const waddaDetailsRef = doc(db, "wadda", waddaID);
              const waddaDetailsSnap = await getDoc(waddaDetailsRef);
              return waddaDetailsSnap.exists() ? waddaDetailsSnap.data() : null;
            })
          );

          // Filter out any null results
          const filteredWaddaDetails = waddaDetails.filter(
            (wadda) => wadda !== null
          );

          setFavouriteWaddas(filteredWaddaDetails);
          setUserDetails(waddaData);
          // setIsLoading(false);
          //   handleEditableValues(waddaData);
          console.log("waddaData", waddaData);
        } else if (userSnap.exists()) {
          const userData = userSnap.data();
          console.log("userData", userData);

          // Fetch sub-collections (favourites)
          const likesCollection = collection(userRef, "likes");
          const likesSnapshot = await getDocs(likesCollection);
          const likes = likesSnapshot.docs.map((doc) => doc.data());

          // Remove duplicates from likes by waddaID
          const uniqueLikes = Array.from(
            new Set(likes.map((like) => like.waddaID))
          ).map((waddaID) => likes.find((like) => like.waddaID === waddaID));

          // Loop through unique favourites and fetch the corresponding Wadda data based on waddaID
          const waddaDetails = await Promise.all(
            uniqueLikes.map(async (like: any) => {
              const waddaID = like.waddaID;
              const waddaDetailsRef = doc(db, "wadda", waddaID);
              const waddaDetailsSnap = await getDoc(waddaDetailsRef);
              return waddaDetailsSnap.exists() ? waddaDetailsSnap.data() : null;
            })
          );

          const userDetails = await Promise.all(
            uniqueLikes.map(async (like: any) => {
              const waddaID = like.waddaID;
              const waddaDetailsRef = doc(db, "users", waddaID);
              const waddaDetailsSnap = await getDoc(waddaDetailsRef);
              return waddaDetailsSnap.exists() ? waddaDetailsSnap.data() : null;
            })
          );

          // Filter out any null results
          const filteredWaddaDetails = waddaDetails.filter(
            (wadda) => wadda !== null
          );
          const filteredUserDetails = userDetails.filter(
            (wadda) => wadda !== null
          );

          setFavouriteWaddas([...filteredWaddaDetails, ...filteredUserDetails]);
          setUserDetails(userData);
          // setIsLoading(false);
        } else {
          setIsLoggedIn(false);
          // setIsLoading(false);
          console.log("data does not exists");
        }

        // console.log("docSnap", docSnap.data());
      } else {
        setIsLoading(false);
      }
    } catch (error) {
      console.error("Error retreiving user data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const openPhoneHandler = (mobileNumber: string) => {
    // Sanitize the phone number (remove spaces, dashes, etc.)
    const sanitizedNumber = mobileNumber.replace(/[^0-9]/g, "");
    const url = `tel:${sanitizedNumber}`;

    if (Platform.OS === "android") {
      // Use Android's Intent system for better compatibility
      try {
        const intentUri = `tel:${sanitizedNumber}`;
        IntentLauncher.startActivityAsync("android.intent.action.DIAL", {
          data: intentUri,
        });
      } catch (error) {
        console.error("Error launching dialer: ", error);
        Alert.alert("Error", "Unable to open dialer on this device.");
      }
    } else {
      // Fallback to default Linking for iOS
      Linking.canOpenURL(url)
        .then((supported) => {
          if (!supported) {
            Alert.alert("Error", "Dialer is not available on this device");
          } else {
            return Linking.openURL(url);
          }
        })
        .catch((err) => {
          console.error("Error opening dialer: ", err);
          Alert.alert("Error", "Could not open dialer");
        });
    }
  };

  const openWhatsAppHandler = (mobileNumber: string, textMessage?: string) => {
    // Sanitize the phone number (remove spaces, dashes, etc.)
    const sanitizedNumber = mobileNumber.replace(/[^0-9]/g, "");
    let url = `whatsapp://send?phone=${sanitizedNumber}`;

    // If a message is provided, append it to the URL
    if (textMessage) {
      url += `&text=${encodeURIComponent(textMessage)}`;
    }

    if (Platform.OS === "android") {
      // Handle Android-specific behavior using Intent
      try {
        const intentUri = `https://wa.me/${sanitizedNumber}?text=${encodeURIComponent(
          textMessage || ""
        )}`;
        IntentLauncher.startActivityAsync("android.intent.action.VIEW", {
          data: intentUri,
        });
      } catch (error) {
        console.error("Error launching WhatsApp on Android: ", error);
        Alert.alert("Error", "Unable to open WhatsApp on this device.");
      }
    } else {
      // Handle iOS and fallback using Linking
      Linking.canOpenURL(url)
        .then((supported) => {
          if (!supported) {
            Alert.alert(
              "Error",
              "WhatsApp is not installed or the number is invalid"
            );
          } else {
            return Linking.openURL(url);
          }
        })
        .catch((err) => {
          console.error("Error opening WhatsApp: ", err);
          Alert.alert("Error", "Could not open WhatsApp.");
        });
    }
  };
  const renderFavourites = ({ item }: any) => (
    <View className="mt-2 rounded-lg h-15 bg-[#F9F9F9] flex-row items-center p-2 bg-[#ECF3FF]">
      <View className="rounded-[50px] mr-3 h-12 w-12 overflow-hidden items-center">
        <Image
          source={
            item?.profilePic
              ? { uri: item?.profilePic }
              : require("../assets/images/profile-pic-vector.png")
          } // Replace with your actual image path
          className="h-full w-full object-cover" // Ensure the image covers the container
        />
      </View>
      <View>
        <Text className="text-base capitalize font-bold">{item.fullName}</Text>
        {item?.skills && (
          <Text className="text-xs text-primary capitalize font-bold">
            {item.skills
              .map((skill: any) => {
                return categories?.find(
                  (category: any) => category.value === skill.skills
                )?.label;
              })
              .filter(Boolean) // Filter out undefined values in case no matching category is found
              .join(" / ")}
          </Text>
        )}
      </View>
      <View className="ml-auto space-x-1 flex-row">
        <TouchableOpacity
          onPress={() => openWhatsAppHandler(item.mobileNumber)}
        >
          <Image source={require("../assets/images/whatsapp-icon.png")} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => openPhoneHandler(item.mobileNumber)}>
          <Image source={require("../assets/images/phone-icon.png")} />
        </TouchableOpacity>
      </View>
    </View>
  );

  useEffect(() => {
    getAppConfigs();
    getUserDetails();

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
      <View className="p-4 flex-1">
        {isLoading ? (
          <View className="justify-center flex-1">
            <ActivityIndicator size={"large"} color={"#FF9900"} />
          </View>
        ) : (
          <View className="flex-1">
            <Text className="text-primary uppercase text-xl font-bold">
              Liked Profiles
            </Text>
            {isLoggedIn ? (
              favouriteWaddas.length > 0 ? (
                <FlatList
                  data={favouriteWaddas}
                  renderItem={renderFavourites}
                  keyExtractor={(item) => item.userID}
                  // className="h-[55%]"
                />
              ) : (
                <View className="items-center justify-center flex flex-1">
                  <Text className="uppercase font-bold">
                    You dont have any likes
                  </Text>
                </View>
              )
            ) : (
              <View className="justify-center items-center flex-1">
                <Text className="font-bold text-sm">
                  Please Login to view liked profiles
                </Text>
              </View>
            )}
          </View>
        )}
      </View>
    </ImageBackground>
  );
}
