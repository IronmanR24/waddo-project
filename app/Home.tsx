import { FIREBASE_STORE } from "@/FirebaseConfig";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import { collection, doc, getDoc, getDocs } from "firebase/firestore";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  BackHandler,
  Image,
  ImageBackground,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { Checkbox } from "react-native-ui-lib";
import Feather from "react-native-vector-icons/Feather";
// import { StatusBar } from "expo-status-bar";

type CategoryImages = {
  [key: string]: any; // You can specify the type instead of `any` if you know what it is
};

export default function Home() {
  const [showProfile, setShowProfile] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isWadda, setIsWadda] = useState(false);
  const [userData, setUSerData] = useState<any>();
  const [district, setDistrict] = useState<any[]>();
  const [categories, setCategories] = useState<any[]>();
  const [topCategories, setTopCategories] = useState<any[]>();
  const [waddas, setWaddas] = useState<any[]>();
  const [totalWaddas, setTotalWaddas] = useState<any[]>();
  const [refreshing, setRefreshing] = useState(false);
  const [isActiveFilter, setIsActiveFilter] = useState(false);
  const [isAvailableFilter, setIsAvailableFilter] = useState(false);
  const [filteredDatas, setIsFilteredDatas] = useState<any[]>();
  const [showCategories, setShowCategories] = useState(false);
  const [districtProvice, setDistrictProvice] = useState(null);
  const [isModalVisible, setModalVisible] = useState(false);
  const [waddaProfileDetails, setWaddaProfileDetails] = useState<any>({});
  const [isNotifications] = useState(false);
  const showCategoriesRef = useRef(showCategories);

  const router = useRouter();
  const db = FIREBASE_STORE;

  const handleFeed = () => {
    router.push("/Feed");
  };

  const categoryImages: CategoryImages = {
    "Arts and Crafts": require("../assets/images/Arts and Crafts.jpeg"), // Update with your actual image paths
    "Automotive Services": require("../assets/images/Automotive Services.jpeg"), // Update with your actual image paths
    "Beauty and Personal Care": require("../assets/images/Beauty and Personal Care.jpeg"), // Update with your actual image paths
    "Child and Elderly Care": require("../assets/images/Child and Elderly Care.jpeg"), // Update with your actual image paths
    "Education and Tutoring": require("../assets/images/Education and Tutoring.jpeg"), // Update with your actual image paths
    "Legal and Financial Services": require("../assets/images/Legal and Financial Services.jpeg"), // Update with your actual image paths
    "Event Services": require("../assets/images/Event Services.jpeg"), // Update with your actual image paths
    "Food and Beverage": require("../assets/images/Food and Beverage.jpeg"), // Update with your actual image paths
    "Gardening and Landscaping": require("../assets/images/Gardening and Landscaping.jpeg"), // Update with your actual image paths
    "Health and Medical Services": require("../assets/images/Health and Medical Services.jpeg"), // Update with your actual image paths
    "Home Improvement and Repair": require("../assets/images/Home Improvement and Repair.jpeg"), // Update with your actual image paths
    "IT and Technology": require("../assets/images/IT and Technology.jpeg"), // Update with your actual image paths
    "Miscellaneous Professional Services": require("../assets/images/Miscellaneous Professional Services.jpeg"), // Update with your actual image paths
    "Pet Services": require("../assets/images/Pet Services.jpg"), // Update with your actual image paths
    "Transport and Delivery Services": require("../assets/images/Transport and Delivery Services.jpeg"), // Update with your actual image paths
    "Trade and Sell": require("../assets/images/Trade and Sell.jpg"), // Update with your actual image paths
  };

  const handleProfile = () => {
    router.push("/user/Profile");
  };

  const handleProfileEdit = () => {
    if (isWadda) {
      router.push({
        params: { editWaddaProfiile: 1 },
        pathname: "/WaddaSignup",
      });
    } else {
      router.push({ params: { editUserProfile: 1 }, pathname: "/UserSignup" });
    }
  };

  // const handleLogout = async () => {
  //   try {
  //     await AsyncStorage.clear();
  //     console.log("AsyncStorage cleared successfully.");
  //     getUser();
  //   } catch (error) {
  //     console.error("Failed to clear AsyncStorage:", error);
  //   }
  // };

  const handleLogout = async () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to log out?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "OK",
          onPress: async () => {
            try {
              const preservedKey = "@hasSeenIntro";
              const preservedValue = await AsyncStorage.getItem(preservedKey);

              // Clear AsyncStorage
              await AsyncStorage.clear();

              // Restore the preserved key
              if (preservedValue !== null) {
                await AsyncStorage.setItem(preservedKey, preservedValue);
              }

              console.log(
                "Logged out successfully. AsyncStorage cleared except for:",
                preservedKey
              );
              getUser(); // Update the user state
            } catch (error) {
              console.error("Failed to clear AsyncStorage:", error);
            }
          },
        },
      ],
      { cancelable: true }
    );
  };

  // const getLocation = async () => {
  //   try {
  //     // Ask for permission
  //     let { status } = await Location.requestForegroundPermissionsAsync();
  //     if (status !== "granted") {
  //       Alert.alert(
  //         "Permission Denied",
  //         "Location access is needed to show your current location."
  //       );
  //       return null; // Return null if permission is denied
  //     }

  //     setIsLoading(true);

  //     // Get current location
  //     let currentLocation = await Location.getCurrentPositionAsync({});
  //     const { latitude, longitude } = currentLocation.coords;

  //     // Fetch province using Nominatim API (OpenStreetMap)
  //     const response = await fetch(
  //       `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`,
  //       {
  //         headers: {
  //           "User-Agent": "Waddo omarghouse112@gmail.com", // Replace with your details
  //         },
  //       }
  //     );

  //     console.log("API Response", response.status, await response.text());
  //     console.log("API Response ok", !response.ok);
  //     if (!response.ok) {
  //       throw new Error("Failed to fetch location data from the API.");
  //     }

  //     const data = await response.json();

  //     // Extract district from the reverse geocoding data
  //     let districtInfo = data.address.county || data.address.state_district;
  //     if (districtInfo) {
  //       districtInfo = districtInfo.split(" ")[0]; // Get only the first word (Colombo)
  //     }

  //     // Check if `district` is defined before using it
  //     if (!district) {
  //       throw new Error("District data is undefined.");
  //     }

  //     // Find user district
  //     const userDistrict = district.find(
  //       (d) => d.label === districtInfo
  //     )?.value;

  //     setIsLoading(false); // Ensure loading state is reset
  //     setDistrictProvice(userDistrict);
  //   } catch (error) {
  //     setIsLoading(false);
  //     Alert.alert("Error", "Unable to fetch location.");
  //     console.error("Location error", error);
  //     return null; // Return null in case of error
  //   }
  // };

  const getLocation = async () => {
    try {
      // Ask for permission
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permission Denied",
          "Location access is needed to show your current location."
        );
        return null; // Return null if permission is denied
      }

      setIsLoading(true);

      // Get current location
      let currentLocation = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = currentLocation.coords;

      // Fetch province using Nominatim API (OpenStreetMap)
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`,
        {
          headers: {
            "User-Agent": "Waddo omarghouse112@gmail.com", // Replace with your details
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch location data from the API.");
      }

      // Read the response body only once
      const data = await response.json();
      // console.log("API Response Data:", data);

      // Extract district from the reverse geocoding data
      let districtInfo = data.address.county || data.address.state_district;
      if (districtInfo) {
        districtInfo = districtInfo.split(" ")[0]; // Get only the first word (e.g., "Colombo")
      }

      // Check if `district` is defined before using it
      if (!district) {
        throw new Error("District data is undefined.");
      }
      // Find user district
      const userDistrict = district.find(
        (d) => d.label === districtInfo
      )?.value;

      setIsLoading(false); // Ensure loading state is reset
      setDistrictProvice(userDistrict);
    } catch (error) {
      setIsLoading(false);
      // Alert.alert("Error", "Unable to fetch location."); // relook at this
      // console.error("Location error", error);
      return null; // Return null in case of error
    }
  };

  // const getLocation = async () => {
  //   try {
  //     // Ask for permission
  //     let { status } = await Location.requestForegroundPermissionsAsync();
  //     if (status !== "granted") {
  //       Alert.alert(
  //         "Permission Denied",
  //         "Location access is needed to show your current location."
  //       );
  //       return null; // Return null if permission is denied
  //     }

  //     setIsLoading(true);

  //     // Get current location
  //     let currentLocation = await Location.getCurrentPositionAsync({});
  //     const { latitude, longitude } = currentLocation.coords;

  //     // Fetch province using Nominatim API (OpenStreetMap)
  //     const response = await fetch(
  //       `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`
  //     );
  //     const data = await response.json();

  //     // Extract district from the reverse geocoding data
  //     let districtInfo = data.address.county || data.address.state_district;
  //     if (districtInfo) {
  //       districtInfo = districtInfo.split(" ")[0]; // Get only the first word (Colombo)
  //     }

  //     // Find user district
  //     const userDistrict = district?.find(
  //       (d) => d.label === districtInfo
  //     )?.value;

  //     setIsLoading(false); // Ensure loading state is reset
  //     setDistrictProvice(userDistrict);
  //     // return userDistrict; // Return the district value
  //   } catch (error) {
  //     setIsLoading(false);
  //     Alert.alert("Error", "Unable to fetch location.");
  //     console.error("location error", error);
  //     return null; // Return null in case of error
  //   }
  // };

  const getUser = async () => {
    setIsLoading(true);
    const session = await AsyncStorage.getItem("loggedInUser");
    // console.log("session", session);

    try {
      if (session) {
        const uid = JSON.parse(session) || "";
        const waddaRef = doc(db, "wadda", uid);
        const userRef = doc(db, "users", uid);

        // Get the wadda document
        const waddaSnap = await getDoc(waddaRef);

        // Get the user document
        const userSnap = await getDoc(userRef);

        setIsLoggedIn(true);

        if (waddaSnap.exists()) {
          // If wadda is signed in
          const waddaData = waddaSnap.data();
          const { isActive, isWadda } = waddaData;

          // console.log("waddaData", waddaData);
          setUSerData(waddaData);
          setIsWadda(isWadda);
        } else if (userSnap.exists()) {
          // If user is signed in
          const userData = userSnap.data();
          setUSerData(userData);
          // console.log("User is signed in", userData);
        } else {
          console.log("User or Wadda data does not exist");
        }
      } else {
        setIsLoggedIn(false);
        setUSerData([]);
        console.log("No session found, user is not logged in");
      }
    } catch (error) {
      console.error("Error retrieving user data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const getAppConfigs = async () => {
    setIsLoading(true);
    let district: any[] = [];
    let categories: any[] = [];
    const firstThreeCategories = [0, 1, 2];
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
        setIsLoading(false);
      } else {
        console.log("No such district document!");
        setIsLoading(false);
      }

      if (categoriesSnap.exists()) {
        const data = categoriesSnap.data();
        const categories = Object.entries(data)
          .map(([label, value]) => ({
            label,
            value,
          }))
          .sort((a, b) => a.label.localeCompare(b.label));
        setCategories(categories);
        const toCategories = categories.filter((category) =>
          firstThreeCategories.includes(category.value)
        );
        setTopCategories(toCategories);
        setIsLoading(false);
      } else {
        console.log("No such categories document!");
        setIsLoading(false);
      }
    } catch (error) {
      console.error("Error fetching document:", error);
      setIsLoading(false);
    }
    setIsLoading(false);
  };

  // const getWaddas = async () => {
  //   try {
  //     const waddaSapShot = await getDocs(collection(db, "wadda"));
  //     const items = waddaSapShot.docs.map((doc) => ({
  //       id: doc.id,
  //       ...doc.data(),
  //     }));

  //     setWaddas(items);

  //     const filteredByDistrict = items?.filter(
  //       (item) => item.values?.district === 22 //selectedDistrict
  //     );

  //     // Sort by distance (ascending)
  //     filteredByDistrict?.sort((a, b) => a.values?.distance - b.values?.distance);

  //     console.log("filteredByDistrict 11", filteredByDistrict);
  //     // console.log("items", items);
  //   } catch (error) {
  //     console.log("error", error);
  //   }
  // };

  const toggleModal = (details: any) => {
    setModalVisible(!isModalVisible);
    setWaddaProfileDetails(details);
  };

  const getWaddas = async () => {
    setIsLoading(true);
    try {
      // Fetch documents from the 'wadda' collection
      const waddaSapShot = await getDocs(collection(db, "wadda"));
      const items = waddaSapShot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as any;

      const filteredByDistrict = items.filter(
        (item: any) =>
          item?.district &&
          item.district.toString() === (districtProvice || "22")
      );

      // Get items that are not in the filtered list
      const unfilteredItems = items.filter(
        (item: any) =>
          !(
            item?.district &&
            item.district.toString() === (districtProvice || "22")
          )
      );

      // Combine filtered items with unfiltered items
      const combinedItems = [...filteredByDistrict, ...unfilteredItems];

      // Set the combined items in state
      setWaddas(combinedItems);
      setTotalWaddas(combinedItems);
      setIsFilteredDatas(combinedItems);
    } catch (error) {
      console.error("Error fetching Waddas:", error);
      setIsLoading(false);
    } finally {
      setIsLoading(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    getWaddas().then(() => {
      setRefreshing(false);
    });
  };

  const hanldeActiveChange = () => {
    setIsActiveFilter(!isActiveFilter);
    if (!isActiveFilter) {
      const filteredData = waddas?.filter((items) => items.isActive);
      setWaddas(filteredData);
    } else {
      setWaddas(filteredDatas);
    }
  };

  const hanldeAvailableChange = () => {
    setIsAvailableFilter(!isAvailableFilter);
    if (!isAvailableFilter) {
      const filteredData = waddas?.filter((items) => items.isActive);
      setWaddas(filteredData);
    } else {
      setWaddas(filteredDatas);
    }
  };

  const handleCategoryPress = () => {
    setShowCategories(!showCategories);
  };

  const handleCategorySearch = (value?: string) => {
    const filteredData = totalWaddas?.filter((item) =>
      item.skills?.some((skill: any) => skill.category === value)
    );
    setWaddas(filteredData);
    setShowCategories(false);
  };

  const handleWaddaSearch = (event: any) => {
    const { text } = event.nativeEvent;
    if (text === "") {
      setWaddas(filteredDatas);
    } else {
      const filteredData = waddas?.filter(
        (wadda) =>
          wadda?.fullName &&
          wadda?.fullName.toLowerCase().includes(text.toLowerCase())
      );
      setWaddas(filteredData);
    }
  };

  const openWaddaPublicProfile = (waddaID: any) => {
    router.push({
      params: { id: waddaID, from: "home" },
      pathname: "/user/WaddaPublicProfile",
    });
  };

  const handleLikesPage = () => {
    router.push("/Likes");
  };
  const handleNotificationPage = () => {
    router.push("/Notifications");
  };

  // useEffect(() => {
  //   showCategoriesRef.current = showCategories;
  // }, [showCategories]);

  // useEffect(() => {
  //   getLocation();
  // }, []);

  useEffect(() => {
    // Fetch necessary data on mount
    getUser();
    getLocation();
    getAppConfigs();
    getWaddas();

    // Function to handle back button press
    // const handleBackButton = () => {
    //   if (showCategories) {
    //     setShowCategories(false); // Close categories if they are shown
    //     return true; // Prevent exiting the app
    //   } else {
    //     // Alert dialog for exiting the app
    //     Alert.alert("Exit", "Do you really want to exit?", [
    //       {
    //         text: "Cancel",
    //         onPress: () => null,
    //         style: "cancel",
    //       },
    //       {
    //         text: "OK",
    //         onPress: () => BackHandler.exitApp(),
    //       },
    //     ]);
    //     return true; // Prevent default back navigation
    //   }
    // };

    // // Add back button event listener
    // BackHandler.addEventListener("hardwareBackPress", handleBackButton);

    // // Cleanup listener on component unmount
    // return () => {
    //   BackHandler.removeEventListener("hardwareBackPress", handleBackButton);
    // };
  }, []); // Add `showCategories` as a dependency

  useEffect(() => {
    // Function to handle back button press
    const handleBackButton = () => {
      if (showCategories) {
        setShowCategories(false); // Close categories if they are shown
        return true; // Prevent exiting the app
      } else {
        // Alert dialog for exiting the app
        Alert.alert("Exit", "Do you really want to exit?", [
          {
            text: "Cancel",
            onPress: () => null,
            style: "cancel",
          },
          {
            text: "OK",
            onPress: () => BackHandler.exitApp(),
          },
        ]);
        return true; // Prevent default back navigation
      }
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      handleBackButton
    );

    return () => {
      backHandler.remove();
    };
  }, [showCategories]);

  return (
    // <KeyboardAvoidingView
    //   style={{ flex: 1 }}
    //   behavior={Platform.OS === "ios" ? "padding" : "height"} // Adjust behavior for iOS or Android
    // >
    //   <TouchableWithoutFeedback
    //     onPress={() => {
    //       setShowProfile(false);
    //       Keyboard.dismiss();
    //     }}
    //   >
    //     {/* <View className="flex-1"> */}
    //     <ImageBackground
    //       source={require("../assets/images/background.png")}
    //       style={{ flex: 1 }}
    //     >
    //       <View className="p-2">
    //         <View className="flex-row justify-between items-center p-2">
    //           <View>
    //             <TouchableOpacity onPress={() => setShowProfile(!showProfile)}>
    //               <Image
    //                 source={require("../assets/images/open-profile.png")}
    //                 className="h-8 w-8"
    //               />
    //             </TouchableOpacity>
    //           </View>
    //           <View className="flex-row">
    //             <TouchableOpacity onPress={handleLikesPage}>
    //               <Image
    //                 source={require("../assets/images/liked-icon.png")}
    //                 className="h-7 w-7 absolute top-6 right-1"
    //               />
    //             </TouchableOpacity>
    //             <TouchableOpacity onPress={handleNotificationPage}>
    //               {isNotifications ? (
    //                 <Image
    //                   // source={require("../assets/images/notification-icon.png")}
    //                   source={require("../assets/images/notification-icon.png")}
    //                   className="h-7 w-7 absolute top-12"
    //                 />
    //               ) : (
    //                 <Image
    //                   // source={require("../assets/images/notification-icon.png")}
    //                   source={require("../assets/images/no-notifications.png")}
    //                   className="h-7 w-7 absolute top-12"
    //                 />
    //               )}
    //             </TouchableOpacity>
    //             <View className="p-1">
    //               <TouchableOpacity onPress={handleProfile}>
    //                 <Image
    //                   source={
    //                     userData?.profilePic
    //                       ? { uri: userData?.profilePic }
    //                       : require("../assets/images/profile-pic-vector.png")
    //                   }
    //                   className="h-12 w-12 rounded-3xl"
    //                 />
    //               </TouchableOpacity>
    //             </View>
    //           </View>
    //         </View>
    //         <View className="p-2">
    //           <Text className="capitalize font-bold text-lg">
    //             Explore Waddo
    //           </Text>
    //           <View className="flex-row items-center bg-[#EAEAEA] rounded-2xl px-3 mt-4">
    //             <TextInput
    //               className="flex-1 text-[#0E3E3E] text-xs py-2"
    //               // placeholder="ENTER KEYWORD OR JOB TYPE"
    //               placeholder="SEARCH FOR WADDA"
    //               placeholderTextColor="#0E3E3E"
    //               onSubmitEditing={handleWaddaSearch}
    //             />
    //             <Feather name="search" size={20} color="#0E3E3E" />
    //           </View>
    //         </View>
    //         {isLoading ? (
    //           <View className="h-[70%] items-center justify-center">
    //             <ActivityIndicator size={"large"} color={"#FF9900"} />
    //           </View>
    //         ) : (
    //           <>
    //             <View className="p-2">
    //               <View className="flex flex-row space-x-4 justify-between items-center">
    //                 <View className="p-1 flex-row items-center space-x-1">
    //                   <Text className="uppercase font-bold text-xs">
    //                     Available now
    //                   </Text>
    //                   <Checkbox
    //                     value={isAvailableFilter}
    //                     onValueChange={hanldeAvailableChange}
    //                     color="#B2B2B2" // Ash color for the checkbox
    //                     size={25}
    //                   />
    //                 </View>
    //                 <View className="p-1 flex-row items-center space-x-1">
    //                   <Text className="uppercase font-bold text-xs">
    //                     Is Active
    //                   </Text>
    //                   <Checkbox
    //                     value={isActiveFilter}
    //                     onValueChange={hanldeActiveChange}
    //                     color="#B2B2B2" // Ash color for the checkbox
    //                     size={25}
    //                   />
    //                 </View>
    //                 <View className="flex-row items-center space-x-1">
    //                   <TouchableOpacity
    //                     className={`${
    //                       showCategories ? "bg-primary" : "bg-orange-300"
    //                     } p-1 rounded-[4px] w-[100px] items-center`}
    //                     onPress={handleCategoryPress}
    //                   >
    //                     <Text className="text-white uppercase font-bold">
    //                       categories
    //                     </Text>
    //                   </TouchableOpacity>
    //                 </View>
    //               </View>
    //               <View className="mt-4">
    //                 <Text className="uppercase font-bold text-lg">
    //                   {`${showCategories ? "" : "Top"} Categories`}
    //                 </Text>
    //               </View>
    //               <View className="flex-row justify-between items-center mt-4">
    //                 {!showCategories &&
    //                   topCategories &&
    //                   topCategories.map(
    //                     (category: { label: string; value: number }) => (
    //                       <TouchableOpacity
    //                         key={category.value} // Ensure this value is unique
    //                         className="rounded-lg p-1 flex-1 mx-1 items-center shadow-lg shadow-gray-400 bg-white"
    //                         onPress={() => handleCategorySearch(category.label)}
    //                       >
    //                         <Image
    //                           source={categoryImages[category.label]} // Access the image using the label
    //                           className="h-[100px] w-[100px] mx-auto rounded-lg"
    //                         />
    //                         <Text className="uppercase font-bold mt-2">
    //                           {category.label}
    //                         </Text>
    //                       </TouchableOpacity>
    //                     )
    //                   )}
    //               </View>
    //             </View>
    //             {showCategories ? (
    //               <ScrollView
    //                 className="h-[58%]"
    //                 contentContainerStyle={{
    //                   flexDirection: "row",
    //                   flexWrap: "wrap",
    //                   justifyContent: "space-between",
    //                   alignItems: "center",
    //                   marginTop: 16,
    //                   // borderWidth: 1,
    //                 }}
    //               >
    //                 {categories &&
    //                   categories.map(
    //                     (
    //                       category: { label: string; value: number },
    //                       index: number
    //                     ) => (
    //                       <TouchableOpacity
    //                         key={index} // Ensure this value is unique
    //                         className="rounded-lg p-1 w-[30%] mx-1 my-1 items-center shadow-lg shadow-gray-400 bg-white"
    //                         onPress={() => handleCategorySearch(category.label)}
    //                       >
    //                         <Image
    //                           source={categoryImages[category.label]} // Access the image using the label
    //                           className="h-[100px] w-[100px] mx-auto rounded-lg"
    //                         />
    //                         <Text className="uppercase font-bold mt-2 text-xs">
    //                           {category.label}
    //                         </Text>
    //                       </TouchableOpacity>
    //                     )
    //                   )}
    //               </ScrollView>
    //             ) : (
    //               <ScrollView
    //                 className="h-[40%]"
    //                 refreshControl={
    //                   <RefreshControl
    //                     refreshing={refreshing}
    //                     onRefresh={onRefresh}
    //                     colors={["#FF9900"]}
    //                   />
    //                 }
    //               >
    //                 {/* Added flex-1 here for proper height */}
    //                 <View className="p-2">
    //                   {waddas && waddas?.length > 0 ? (
    //                     waddas.map((wadda, index) => (
    //                       <TouchableOpacity
    //                         key={index}
    //                         className="flex-row justify-between p-1 items-center shadow-lg shadow-gray-400 bg-white rounded-lg mb-2"
    //                         onPress={() => openWaddaPublicProfile(wadda.userID)}
    //                       >
    //                         <TouchableOpacity
    //                           onPress={() => toggleModal(wadda)}
    //                         >
    //                           <Image
    //                             source={
    //                               wadda?.profilePic
    //                                 ? { uri: wadda?.profilePic }
    //                                 : require("../assets/images/profile-pic-vector.png")
    //                             }
    //                             className="h-[100px] w-[100px] rounded-lg"
    //                           />
    //                         </TouchableOpacity>

    //                         <View className="space-y-1 justify-end items-center p-1">
    //                           <Text className="uppercase font-bold text-sm">
    //                             {wadda.fullName}
    //                           </Text>
    //                           <View className="flex-row space-x-1">
    //                             <Image
    //                               className="w-5 h-5"
    //                               source={require("../assets/images/location.png")}
    //                             />
    //                             <Text className="capitalize text-secondary text-xs">
    //                               {
    //                                 district?.find(
    //                                   (d) => d.value === wadda.district
    //                                 )?.label
    //                               }
    //                             </Text>
    //                           </View>
    //                           <Text
    //                             className={`uppercase ${
    //                               wadda.isActive
    //                                 ? "text-[#11D400]"
    //                                 : "text-red-500"
    //                             } text-xs`}
    //                           >
    //                             {wadda.isActive ? "Available" : "Un available"}
    //                           </Text>
    //                           <Text className="uppercase text-xs text-primary">
    //                             {(wadda?.skills &&
    //                               wadda?.skills[0].distance + " Km away") ||
    //                               ""}
    //                           </Text>
    //                         </View>
    //                       </TouchableOpacity>
    //                     ))
    //                   ) : (
    //                     <View className="items-center justify-center p-4">
    //                       <Text className="uppercase font-bold">
    //                         Oops no data found
    //                       </Text>
    //                     </View>
    //                   )}
    //                 </View>
    //               </ScrollView>
    //             )}
    //           </>
    //         )}{" "}
    //         DONE!!!!!!!
    //         <Modal
    //           visible={isModalVisible}
    //           transparent={true}
    //           animationType="fade"
    //           onRequestClose={toggleModal}
    //         >
    //           <View style={styles.modalBackground}>
    //             <TouchableOpacity
    //               style={styles.modalOverlay}
    //               onPress={toggleModal}
    //             />
    //             <View style={styles.modalContent}>
    //               <Image
    //                 source={
    //                   waddaProfileDetails?.profilePic
    //                     ? { uri: waddaProfileDetails?.profilePic }
    //                     : require("../assets/images/profile-pic-vector.png")
    //                 }
    //                 style={styles.modalImage}
    //               />
    //             </View>
    //           </View>
    //         </Modal>
    //       </View>

    //       {showProfile && (
    //         <View className="rounded-lg bg-white border border-gray-400 absolute left-3 top-16">
    //           <View className="border-b border-secondary flex-row p-2">
    //             <Image
    //               source={
    //                 userData?.profilePic
    //                   ? { uri: userData?.profilePic }
    //                   : require("../assets/images/profile-pic-vector.png")
    //               }
    //               className="h-12 w-12 rounded-lg"
    //             />
    //             <View className="ml-2">
    //               <Text className="capitalize text-sm font-bold">
    //                 {userData?.fullName || ""}
    //               </Text>
    //               <Text className="capitalize text-sm text-secondary">
    //                 {userData?.email || ""}
    //               </Text>
    //             </View>
    //           </View>
    //           <View className="p-2 border-b border-secondary">
    //             {isLoggedIn && (
    //               <View className="flex-row p-1">
    //                 <TouchableOpacity
    //                   className="flex-row space-x-4 justify-center items-center"
    //                   onPress={handleProfileEdit}
    //                 >
    //                   <Image
    //                     source={require("../assets/images/edit-profile.png")}
    //                     className="w-6 h-6"
    //                   />
    //                   <Text className="capitalize ">Edit profile</Text>
    //                 </TouchableOpacity>
    //               </View>
    //             )}
    //             {/* <View className="flex-row p-1">
    //               <TouchableOpacity className="flex-row space-x-4 justify-center items-center">
    //                 <Image
    //                   source={require("../assets/images/settings.png")}
    //                   className="w-6 h-6"
    //                 />
    //                 <Text className="capitalize ">Settings</Text>
    //               </TouchableOpacity>
    //             </View> */}
    //             <View className="flex-row p-1">
    //               <TouchableOpacity
    //                 className="flex-row space-x-4 justify-center items-center"
    //                 onPress={() => router.push("/HelpAndSupport")}
    //               >
    //                 <Image
    //                   source={require("../assets/images/help.png")}
    //                   className="w-6 h-6"
    //                 />
    //                 <Text className="capitalize ">Help & support</Text>
    //               </TouchableOpacity>
    //             </View>
    //             {!isWadda && (
    //               <View className="flex-row p-1">
    //                 <TouchableOpacity
    //                   className="flex-row space-x-4 justify-center items-center"
    //                   onPress={() => router.push("/WaddaSignup")}
    //                 >
    //                   <Image
    //                     source={require("../assets/images/be-a-wadda.png")}
    //                     className="w-6 h-6"
    //                   />
    //                   <Text className="capitalize text-primary font-bold">
    //                     Be a wadda
    //                   </Text>
    //                 </TouchableOpacity>
    //               </View>
    //             )}
    //           </View>
    //           <View className="p-2">
    //             <View className="flex-row p-1">
    //               <TouchableOpacity
    //                 className="flex-row space-x-4 justify-center items-center"
    //                 onPress={handleLogout}
    //               >
    //                 <Image
    //                   source={require("../assets/images/logout.png")}
    //                   className="w-6 h-6"
    //                 />
    //                 <Text className="capitalize">logout</Text>
    //               </TouchableOpacity>
    //             </View>
    //           </View>
    //         </View>
    //       )}

    //       <View style={styles.container}>
    //         <View
    //           style={{
    //             position: "absolute",
    //             bottom: 20,
    //             justifyContent: "center",
    //             alignItems: "center",
    //             width: "100%",
    //           }}
    //         >
    //           <View style={styles.navigationTab}>
    //             <TouchableOpacity onPress={handleFeed}>
    //               <Image
    //                 source={require("../assets/images/feed.png")}
    //                 style={styles.navigationFeed}
    //               />
    //             </TouchableOpacity>

    //             <TouchableOpacity>
    //               <Image
    //                 source={require("../assets/images/waddo-logo.png")}
    //                 style={styles.navigationLogo}
    //               />
    //             </TouchableOpacity>

    //             <TouchableOpacity onPress={handleProfile}>
    //               <Image
    //                 source={require("../assets/images/profile-icon.png")}
    //                 style={styles.navigationProfile}
    //               />
    //             </TouchableOpacity>
    //           </View>
    //         </View>
    //       </View>
    //     </ImageBackground>
    //     {/* </View> */}
    //   </TouchableWithoutFeedback>
    // </KeyboardAvoidingView>

    <KeyboardAvoidingView
      style={styles.flexOne}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <TouchableWithoutFeedback
        onPress={() => {
          setShowProfile(false);
          Keyboard.dismiss();
        }}
      >
        <ImageBackground
          source={require("../assets/images/background.png")}
          style={styles.flexOne}
        >
          <View style={styles.p2}>
            {/* Header */}
            <View style={styles.headerRow}>
              <TouchableOpacity onPress={() => setShowProfile(!showProfile)}>
                <Image
                  source={require("../assets/images/open-profile.png")}
                  style={styles.iconMd}
                />
              </TouchableOpacity>

              <View style={styles.row}>
                <TouchableOpacity onPress={handleLikesPage}>
                  <Image
                    source={require("../assets/images/liked-icon.png")}
                    style={[styles.iconSm, styles.likeIcon]}
                  />
                </TouchableOpacity>
                <TouchableOpacity onPress={handleNotificationPage}>
                  <Image
                    source={
                      isNotifications
                        ? require("../assets/images/notification-icon.png")
                        : require("../assets/images/no-notifications.png")
                    }
                    style={[styles.iconSm, styles.notificationIcon]}
                  />
                </TouchableOpacity>
                <View style={styles.p1}>
                  <TouchableOpacity onPress={handleProfile}>
                    <Image
                      source={
                        userData?.profilePic
                          ? { uri: userData?.profilePic }
                          : require("../assets/images/profile-pic-vector.png")
                      }
                      style={styles.avatarLg}
                    />
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            {/* Search Bar */}
            <View style={styles.p2}>
              <Text style={styles.title}>Explore Waddo</Text>
              <View style={styles.searchContainer}>
                <TextInput
                  style={styles.searchInput}
                  placeholder="SEARCH FOR WADDA"
                  placeholderTextColor="#0E3E3E"
                  onSubmitEditing={handleWaddaSearch}
                />
                <Feather name="search" size={20} color="#0E3E3E" />
              </View>
            </View>

            {/* Loader */}
            {isLoading ? (
              <View style={styles.loader}>
                <ActivityIndicator size={"large"} color={"#FF9900"} />
              </View>
            ) : (
              <>
                <View style={{ padding: 8 }}>
                  <View
                    style={{
                      flexDirection: "row",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <View
                      style={{
                        padding: 4,
                        flexDirection: "row",
                        alignItems: "center",
                      }}
                    >
                      <Text
                        style={{
                          textTransform: "uppercase",
                          fontWeight: "bold",
                          fontSize: 11,
                        }}
                      >
                        Available now
                      </Text>
                      <Checkbox
                        value={isAvailableFilter}
                        onValueChange={hanldeAvailableChange}
                        color="#B2B2B2"
                        size={22}
                      />
                    </View>

                    <View
                      style={{
                        padding: 4,
                        flexDirection: "row",
                        alignItems: "center",
                      }}
                    >
                      <Text
                        style={{
                          textTransform: "uppercase",
                          fontWeight: "bold",
                          fontSize: 11,
                        }}
                      >
                        Is Active
                      </Text>
                      <Checkbox
                        value={isActiveFilter}
                        onValueChange={hanldeActiveChange}
                        color="#B2B2B2"
                        size={22}
                      />
                    </View>

                    <View
                      style={{ flexDirection: "row", alignItems: "center" }}
                    >
                      <TouchableOpacity
                        style={{
                          backgroundColor: showCategories
                            ? "#FF9900"
                            : "#FDBA74", // bg-primary or bg-orange-300
                          padding: 4,
                          borderRadius: 4,
                          width: 100,
                          alignItems: "center",
                        }}
                        onPress={handleCategoryPress}
                      >
                        <Text
                          style={{
                            color: "white",
                            textTransform: "uppercase",
                            fontWeight: "bold",
                          }}
                        >
                          categories
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>

                  <View style={{ marginTop: 16 }}>
                    <Text
                      style={{
                        textTransform: "uppercase",
                        fontWeight: "bold",
                        fontSize: 18,
                      }}
                    >
                      {`${showCategories ? "" : "Top"} Categories`}
                    </Text>
                  </View>

                  <View
                    style={{
                      flexDirection: "row",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginTop: 16,
                    }}
                  >
                    {!showCategories &&
                      topCategories &&
                      topCategories.map(
                        (category: { label: string; value: number }) => (
                          <TouchableOpacity
                            key={category.value}
                            style={{
                              borderRadius: 8,
                              padding: 4,
                              flex: 1,
                              marginHorizontal: 4,
                              alignItems: "center",
                              backgroundColor: "white",
                              elevation: 4, // shadow substitute for Android
                              alignContent: "center",
                            }}
                            onPress={() => handleCategorySearch(category.label)}
                          >
                            <Image
                              source={categoryImages[category.label]}
                              style={{
                                height: 100,
                                width: 100,
                                borderRadius: 8,
                              }}
                            />
                            <Text
                              style={{
                                textTransform: "uppercase",
                                fontWeight: "bold",
                                marginTop: 8,
                                fontSize: 10,
                              }}
                            >
                              {category.label}
                            </Text>
                          </TouchableOpacity>
                        )
                      )}
                  </View>
                </View>

                {showCategories ? (
                  <ScrollView
                    style={{ height: "58%" }}
                    contentContainerStyle={{
                      flexDirection: "row",
                      flexWrap: "wrap",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginTop: 16,
                    }}
                  >
                    {categories &&
                      categories.map(
                        (
                          category: { label: string; value: number },
                          index: number
                        ) => (
                          <TouchableOpacity
                            key={index}
                            style={{
                              borderRadius: 8,
                              padding: 4,
                              width: "30%",
                              marginHorizontal: 4,
                              marginVertical: 4,
                              alignItems: "center",
                              backgroundColor: "white",
                              elevation: 4,
                            }}
                            onPress={() => handleCategorySearch(category.label)}
                          >
                            <Image
                              source={categoryImages[category.label]}
                              style={{
                                height: 100,
                                width: 100,
                                borderRadius: 8,
                              }}
                            />
                            <Text
                              style={{
                                textTransform: "uppercase",
                                fontWeight: "bold",
                                marginTop: 8,
                                fontSize: 10,
                              }}
                            >
                              {category.label}
                            </Text>
                          </TouchableOpacity>
                        )
                      )}
                  </ScrollView>
                ) : (
                  <ScrollView
                    style={{ height: "40%" }}
                    refreshControl={
                      <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        colors={["#FF9900"]}
                      />
                    }
                  >
                    <View style={{ padding: 8 }}>
                      {waddas && waddas?.length > 0 ? (
                        waddas.map((wadda, index) => (
                          <TouchableOpacity
                            key={index}
                            style={{
                              flexDirection: "row",
                              justifyContent: "space-between",
                              padding: 4,
                              alignItems: "center",
                              backgroundColor: "white",
                              borderRadius: 8,
                              marginBottom: 8,
                              elevation: 4,
                            }}
                            onPress={() => openWaddaPublicProfile(wadda.userID)}
                          >
                            <TouchableOpacity
                              onPress={() => toggleModal(wadda)}
                            >
                              <Image
                                source={
                                  wadda?.profilePic
                                    ? { uri: wadda?.profilePic }
                                    : require("../assets/images/profile-pic-vector.png")
                                }
                                style={{
                                  height: 100,
                                  width: 100,
                                  borderRadius: 8,
                                }}
                              />
                            </TouchableOpacity>

                            <View
                              style={{
                                justifyContent: "flex-end",
                                alignItems: "center",
                                padding: 4,
                              }}
                            >
                              <Text
                                style={{
                                  textTransform: "uppercase",
                                  fontWeight: "bold",
                                  fontSize: 14,
                                }}
                              >
                                {wadda.fullName}
                              </Text>

                              <View
                                style={{
                                  flexDirection: "row",
                                  alignItems: "center",
                                }}
                              >
                                <Image
                                  source={require("../assets/images/location.png")}
                                  style={{
                                    width: 20,
                                    height: 20,
                                    marginRight: 4,
                                  }}
                                />
                                <Text
                                  style={{
                                    textTransform: "capitalize",
                                    color: "#6B7280",
                                    fontSize: 12,
                                  }}
                                >
                                  {
                                    district?.find(
                                      (d) => d.value === wadda.district
                                    )?.label
                                  }
                                </Text>
                              </View>

                              <Text
                                style={{
                                  textTransform: "uppercase",
                                  color: wadda.isActive ? "#11D400" : "#EF4444",
                                  fontSize: 12,
                                }}
                              >
                                {wadda.isActive ? "Available" : "Un available"}
                              </Text>

                              <Text
                                style={{
                                  textTransform: "uppercase",
                                  fontSize: 12,
                                  color: "#FF9900",
                                }}
                              >
                                {(wadda?.skills &&
                                  wadda?.skills[0].distance + " Km away") ||
                                  ""}
                              </Text>
                            </View>
                          </TouchableOpacity>
                        ))
                      ) : (
                        <View
                          style={{
                            alignItems: "center",
                            justifyContent: "center",
                            padding: 16,
                          }}
                        >
                          <Text
                            style={{
                              textTransform: "uppercase",
                              fontWeight: "bold",
                            }}
                          >
                            Oops no data found
                          </Text>
                        </View>
                      )}
                    </View>
                  </ScrollView>
                )}
              </>
            )}
            <Modal
              visible={isModalVisible}
              transparent={true}
              animationType="fade"
              onRequestClose={toggleModal}
              // style={{
              //   position: "absolute",
              //   top: 0,
              // }}
            >
              <View style={styles.modalBackground}>
                <TouchableOpacity
                  style={styles.modalOverlay}
                  onPress={toggleModal}
                />
                <View style={styles.modalContent}>
                  <Image
                    source={
                      waddaProfileDetails?.profilePic
                        ? { uri: waddaProfileDetails?.profilePic }
                        : require("../assets/images/profile-pic-vector.png")
                    }
                    style={styles.modalImage}
                  />
                </View>
              </View>
            </Modal>
          </View>
          {showProfile && (
            <View
              style={{
                borderRadius: 8,
                backgroundColor: "white",
                borderWidth: 1,
                borderColor: "#9CA3AF", // gray-400
                position: "absolute",
                left: 12,
                top: 64,
              }}
            >
              <View
                style={{
                  borderBottomWidth: 1,
                  borderBottomColor: "#FF9900", // secondary
                  flexDirection: "row",
                  padding: 8,
                }}
              >
                <Image
                  source={
                    userData?.profilePic
                      ? { uri: userData?.profilePic }
                      : require("../assets/images/profile-pic-vector.png")
                  }
                  style={{ height: 48, width: 48, borderRadius: 8 }}
                />
                <View style={{ marginLeft: 8 }}>
                  <Text
                    style={{
                      textTransform: "capitalize",
                      fontSize: 14,
                      fontWeight: "bold",
                    }}
                  >
                    {userData?.fullName || ""}
                  </Text>
                  <Text
                    style={{
                      textTransform: "capitalize",
                      fontSize: 14,
                      color: "#6B7280",
                    }}
                  >
                    {userData?.email || ""}
                  </Text>
                </View>
              </View>

              <View
                style={{
                  padding: 8,
                  borderBottomWidth: 1,
                  borderBottomColor: "#FF9900",
                }}
              >
                {isLoggedIn && (
                  <View style={{ flexDirection: "row", padding: 4 }}>
                    <TouchableOpacity
                      style={{
                        flexDirection: "row",
                        justifyContent: "center",
                        alignItems: "center",
                      }}
                      onPress={handleProfileEdit}
                    >
                      <Image
                        source={require("../assets/images/edit-profile.png")}
                        style={{
                          width: 24,
                          height: 24,
                          marginRight: 16,
                        }}
                      />
                      <Text style={{ textTransform: "capitalize" }}>
                        Edit profile
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}

                <View style={{ flexDirection: "row", padding: 4 }}>
                  <TouchableOpacity
                    style={{
                      flexDirection: "row",
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                    onPress={() => router.push("/HelpAndSupport")}
                  >
                    <Image
                      source={require("../assets/images/help.png")}
                      style={{
                        width: 24,
                        height: 24,
                        marginRight: 16,
                      }}
                    />
                    <Text style={{ textTransform: "capitalize" }}>
                      Help & support
                    </Text>
                  </TouchableOpacity>
                </View>

                {!isWadda && (
                  <View style={{ flexDirection: "row", padding: 4 }}>
                    <TouchableOpacity
                      style={{
                        flexDirection: "row",
                        justifyContent: "center",
                        alignItems: "center",
                      }}
                      onPress={() => router.push("/WaddaSignup")}
                    >
                      <Image
                        source={require("../assets/images/be-a-wadda.png")}
                        style={{
                          width: 24,
                          height: 24,
                          marginRight: 16,
                        }}
                      />
                      <Text
                        style={{
                          textTransform: "capitalize",
                          color: "#FF9900", // primary
                          fontWeight: "bold",
                        }}
                      >
                        Be a wadda
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>

              <View style={{ padding: 8 }}>
                <View style={{ flexDirection: "row", padding: 4 }}>
                  <TouchableOpacity
                    style={{
                      flexDirection: "row",
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                    onPress={handleLogout}
                  >
                    <Image
                      source={require("../assets/images/logout.png")}
                      style={{
                        width: 24,
                        height: 24,
                        marginRight: 16,
                      }}
                    />
                    <Text style={{ textTransform: "capitalize" }}>logout</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}
          <View style={styles.container}>
            <View
              style={{
                position: "absolute",
                bottom: 20,
                justifyContent: "center",
                alignItems: "center",
                width: "100%",
              }}
            >
              <View style={styles.navigationTab}>
                <TouchableOpacity onPress={handleFeed}>
                  <Image
                    source={require("../assets/images/feed.png")}
                    style={styles.navigationFeed}
                  />
                </TouchableOpacity>

                <TouchableOpacity>
                  <Image
                    source={require("../assets/images/waddo-logo.png")}
                    style={styles.navigationLogo}
                  />
                </TouchableOpacity>

                <TouchableOpacity onPress={handleProfile}>
                  <Image
                    source={require("../assets/images/profile-icon.png")}
                    style={styles.navigationProfile}
                  />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </ImageBackground>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

// const styles = StyleSheet.create({
// container: {
//   flex: 1,
// },
// navigationTab: {
//   flexDirection: "row",
//   justifyContent: "space-between",
//   backgroundColor: "#FFFFFF",
//   borderRadius: 25,
//   width: "80%",
//   height: 32,
//   alignItems: "center",
//   padding: 5,
//   shadowColor: "#000",
//   shadowOffset: { width: 0, height: 2 },
//   shadowOpacity: 0.2,
//   shadowRadius: 2,
//   elevation: 2,
// },
// navigationFeed: {
//   height: 28,
//   width: 28,
// },
// navigationProfile: {
//   height: 20,
//   width: 20,
//   marginRight: 2,
// },
// navigationLogo: {
//   height: 160,
//   width: 160,
// },

// modalBackground: {
//   flex: 1,
//   backgroundColor: "rgba(0,0,0,0.5)",
//   justifyContent: "center",
//   alignItems: "center",
// },
// modalOverlay: {
//   position: "absolute",
//   top: 0,
//   left: 0,
//   right: 0,
//   bottom: 0,
// },
// modalContent: {
//   backgroundColor: "white",
//   borderRadius: 10,
//   padding: 10,
// },
// modalImage: {
//   width: 300,
//   height: 300,
//   borderRadius: 10,
// },
// });

const styles = StyleSheet.create({
  flexOne: { flex: 1 },
  p1: { padding: 4 },
  p2: { padding: 8 },
  row: { flexDirection: "row" },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 8,
  },
  iconMd: { height: 32, width: 32 }, // h-8 w-8
  iconSm: { height: 28, width: 28 }, // h-7 w-7
  likeIcon: { position: "absolute", top: 24, right: 4 },
  notificationIcon: { position: "absolute", top: 48 },
  avatarLg: { height: 48, width: 48, borderRadius: 24 },
  title: {
    textTransform: "capitalize",
    fontWeight: "bold",
    fontSize: 18, // text-lg
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EAEAEA",
    borderRadius: 16,
    paddingHorizontal: 12,
    marginTop: 16,
  },
  searchInput: {
    flex: 1,
    color: "#0E3E3E",
    fontSize: 12,
    paddingVertical: 8,
  },
  loader: {
    height: "70%",
    justifyContent: "center",
    alignItems: "center",
  },
  modalBackground: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  modalContent: {
    backgroundColor: "white",
    borderRadius: 10,
    padding: 10,
  },
  modalImage: {
    width: 300,
    height: 300,
    borderRadius: 10,
  },
  container: {
    flex: 1,
  },
  navigationTab: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
    borderRadius: 25,
    width: "80%",
    height: 32,
    alignItems: "center",
    padding: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  navigationFeed: {
    height: 28,
    width: 28,
  },
  navigationProfile: {
    height: 20,
    width: 20,
    marginRight: 2,
  },
  navigationLogo: {
    height: 160,
    width: 160,
  },
});
