import { FIREBASE_STORE } from "@/FirebaseConfig";
import { formatToCurrency } from "@/helpers/Helpers";
import * as IntentLauncher from "expo-intent-launcher";
import { useLocalSearchParams, useRouter } from "expo-router";
import { doc, getDoc } from "firebase/firestore";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  BackHandler,
  Image,
  Linking,
  Platform,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Carousel } from "react-native-ui-lib";
// import * as Sharing from "expo-sharing";
// import * as Linking from "expo-linking";

interface FavoriteItem {
  id: string;
  name: string;
  role: string;
}

export default function WaddaPublicProfile() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [userDetails, setUserDetails] = useState<any>({});
  // const [waddaData, setWaddaData] = useState<any>({});
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isActive, setIsActive] = useState<boolean>(false);
  const [districts, setDistricts] = useState<any[]>();
  const [categories, setCategories] = useState<any[]>();
  const [waddaSkillCard, setWaddaSkillCard] = useState<any[] | undefined>();
  const [activeLoader, setActiveLoader] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState(0);
  const carouselRef = useRef(null);

  const db = FIREBASE_STORE;
  const { id, from } = params;

  const dummyData: FavoriteItem[] = [
    { id: "1", name: "Henry William", role: "Handy Man" },
    { id: "2", name: "Jane Doe", role: "Electrician" },
    { id: "3", name: "John Smith", role: "Plumber" },
    { id: "4", name: "Emily Johnson", role: "Carpenter" },
    { id: "5", name: "Michael Brown", role: "Painter" },
  ];

  const data = [
    { id: 1, skill: "Electrition", rate: 1200, location: "colombo" },
    { id: 2, skill: "Electrition", rate: 1200, location: "colombo" },
    { id: 3, skill: "Electrition", rate: 1200, location: "colombo" },
  ];

  const handleNext = () => {
    if (currentPage < data.length - 1) {
      // carouselRef.current?.goToPage(currentPage + 1, true);
    }
  };

  const handlePrevious = () => {
    if (currentPage > 0) {
      // carouselRef.current?.goToPage(currentPage - 1, true);
    }
  };

  const onPageChanged = (newPage: number) => {
    setCurrentPage(newPage);
  };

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
        setDistricts(district);
        setIsLoading(false);
      } else {
        console.log("No such district document!");
        setIsLoading(false);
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
        setIsLoading(false);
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

  const getWaddaDetails = async () => {
    setIsLoading(true);
    const session = id.toString();
    try {
      if (session) {
        const uid = session || "";
        const waddaRef = doc(db, "wadda", uid);
        const waddaSnap = await getDoc(waddaRef);

        const userRef = doc(db, "users", uid);
        const userSnap = await getDoc(userRef);

        if (waddaSnap.exists()) {
          const waddaData = waddaSnap.data();

          setUserDetails(waddaData);
          setIsLoading(false);
          handleEditableValues(waddaData);
          handleSkillView(waddaData);
        } else if (userSnap.exists()) {
          const userData = userSnap.data();

          setUserDetails(userData);
          setIsLoading(false);
        } else {
          console.log("data does not exists");
        }
      } else {
        setIsLoading(false);
      }
    } catch (error) {
      console.error("Error retreiving user data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditableValues = (value: any) => {
    const { isActive } = value;
    setIsActive(isActive);
  };

  const handleSkillView = (values: any) => {
    const { skills, district } = values;
    const updatedSkillCards = skills.map((item: any, index: any) => {
      return {
        id: index,
        skill: item.category,
        rate: item.budget,
        location: district,
        service: item.service,
      };
    });
    setWaddaSkillCard(updatedSkillCards);
  };

  // const openPhoneHandler = (mobileNumber: any) => {
  //   const url = `tel:${mobileNumber}`;
  //   Linking.canOpenURL(url)
  //     .then((supported) => {
  //       if (!supported) {
  //         Alert.alert("Error", "Dialer is not available on this device");
  //       } else {
  //         return Linking.openURL(url);
  //       }
  //     })
  //     .catch((err) => console.error("Error opening dialer: ", err));
  // };

  const openPhoneHandler = (mobileNumber: string) => {
    // Sanitize the phone number (remove spaces, dashes, etc.)
    const sanitizedNumber = mobileNumber.replace(/[^0-9]/g, "");
    const url = `tel:${sanitizedNumber}`;

    // Show confirmation alert with the phone number
    Alert.alert(
      "Confirm Call",
      `Do you want to call this number: ${sanitizedNumber}?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Call",
          onPress: () => {
            if (Platform.OS === "android") {
              // Use Android's Intent system for better compatibility
              try {
                const intentUri = `tel:${sanitizedNumber}`;
                IntentLauncher.startActivityAsync(
                  "android.intent.action.DIAL",
                  {
                    data: intentUri,
                  }
                );
              } catch (error) {
                console.error("Error launching dialer: ", error);
                Alert.alert("Error", "Unable to open dialer on this device.");
              }
            } else {
              // Fallback to default Linking for iOS
              Linking.canOpenURL(url)
                .then((supported) => {
                  if (!supported) {
                    Alert.alert(
                      "Error",
                      "Dialer is not available on this device"
                    );
                  } else {
                    return Linking.openURL(url);
                  }
                })
                .catch((err) => {
                  console.error("Error opening dialer: ", err);
                  Alert.alert("Error", "Could not open dialer");
                });
            }
          },
        },
      ]
    );
  };

  // const openWhatsAppHandler = (mobileNumber: any) => {
  //   let url = `whatsapp://send?phone=${mobileNumber}`;

  //   // If a message is provided, append it to the URL
  //   // if (textMessage) {
  //   //   url += `&text=${encodeURIComponent(textMessage)}`;
  //   // }

  //   Linking.canOpenURL(url)
  //     .then((supported) => {
  //       if (!supported) {
  //         Alert.alert(
  //           "Error",
  //           "WhatsApp is not installed or the number is invalid"
  //         );
  //       } else {
  //         return Linking.openURL(url);
  //       }
  //     })
  //     .catch((err) => console.error("Error opening WhatsApp: ", err));
  // };

  const openMessagingApp = (mobileNumber: string, message: string = "") => {
    // Sanitize the phone number (remove spaces, dashes, etc.)
    const sanitizedNumber = mobileNumber.replace(/[^0-9]/g, "");

    // Construct the URL
    let url;
    if (Platform.OS === "ios") {
      // iOS uses `sms:` scheme
      url = `sms:${sanitizedNumber}${
        message ? `&body=${encodeURIComponent(message)}` : ""
      }`;
    } else {
      // Android uses `sms:` scheme too, but body uses `?body=`
      url = `sms:${sanitizedNumber}${
        message ? `?body=${encodeURIComponent(message)}` : ""
      }`;
    }

    // Open the URL
    Linking.canOpenURL(url)
      .then((supported) => {
        if (!supported) {
          Alert.alert(
            "Error",
            "Messaging app is not available on this device."
          );
        } else {
          return Linking.openURL(url);
        }
      })
      .catch((err) => {
        console.error("Error opening messaging app: ", err);
        Alert.alert("Error", "Could not open messaging app.");
      });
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

  const handlePostShare = (postID: any) => {
    const deepLink = `https://waddo.lk/post/${postID}`;
    Share.share({
      message: `Check out this Wadda on Waddo: ${deepLink}`,
      url: deepLink,
    });
  };

  // const sharePostHandler = async (postContent: string, postImageUrl?: string, postUrl?: string) => {
  //   try {
  //     const message = `${postContent}\n${postUrl ? postUrl : ''}`; // Construct the message with optional URL

  //     // If image is provided, we use the sharing dialog, otherwise fallback to URL sharing
  //     if (postImageUrl && Platform.OS === 'ios') {
  //       // Check if sharing is available (especially important for iOS)
  //       const isAvailable = await Sharing.isAvailableAsync();
  //       if (isAvailable) {
  //         await Sharing.shareAsync(postImageUrl, {
  //           dialogTitle: "Share this post",
  //           mimeType: "image/jpeg", // Assuming image URL is JPEG, adjust this based on your image format
  //         });
  //       } else {
  //         Alert.alert("Sharing is not available on this device.");
  //       }
  //     } else {
  //       // For Android or no image: Use Linking API to share via intent
  //       const shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(postUrl || "")}`;

  //       Linking.openURL(shareUrl).catch((err) => {
  //         console.error("Error sharing post:", err);
  //         Alert.alert("Error", "Unable to share the post.");
  //       });
  //     }
  //   } catch (error) {
  //     console.error("Error sharing post:", error);
  //     Alert.alert("Error", "An error occurred while sharing.");
  //   }
  // };

  useEffect(() => {
    getWaddaDetails();
    getAppConfigs();

    const handleBackButton = () => {
      // if (from === "home") {
      router.push(from === "home" ? "/Home" : "/Feed");
      // } else {
      //   router.push("/Feed");
      // }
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
    <View className="flex-1 bg-orange-100">
      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size={"large"} color={"#FF9900"} />
        </View>
      ) : (
        <>
          <Image
            source={
              userDetails?.profilePic
                ? { uri: userDetails?.profilePic }
                : require("../../assets/images/profile-pic-vector.png")
            }
            style={styles.profileImage}
          />
          <View
            style={{
              position: "absolute",
              bottom: 0,
              margin: "auto",
              left: 0,
              right: 0,
              borderTopLeftRadius: 30,
              borderTopRightRadius: 30,
              backgroundColor: "#ffff",
              height: "62%",
            }}
          >
            <View
              style={{
                display: "flex",
                flexDirection: "row",
                width: "100%",
                justifyContent: "center",
                alignContent: "center",
                alignItems: "center",
              }}
            >
              <Image
                source={require("../../assets/images/waddo-logo.png")}
                style={styles.waddoLogo}
              />
            </View>
            <View className="mt-10 flex-1 h-full">
              <View className="p-4">
                <View className="flex-row items-center justify-between space-x-4">
                  <View>
                    {userDetails?.isVerified && (
                      <Image
                        source={require("../../assets/images/certified.png")}
                        className="h-[40px] w-[85px]"
                      />
                    )}
                  </View>
                  <TouchableOpacity
                    onPress={() => handlePostShare(userDetails?.userID)}
                  >
                    <Image
                      source={require("../../assets/images/share.png")}
                      className="h-[30px] w-[30px]"
                    />
                  </TouchableOpacity>
                </View>
                <View className="mt-2 mb-2">
                  <View className="flex-row items-center space-x-2">
                    <Text className="uppercase font-bold text-2xl">
                      {userDetails?.fullName}
                    </Text>
                    {isActive && (
                      <View
                        className={`h-5 w-5 rounded-xl ${
                          isActive ? "bg-[#12FF1C]" : "bg-red-500"
                        }`}
                      ></View>
                    )}
                  </View>
                  <Text className="font-bold text-base text-primary uppercase">
                    {userDetails?.skills &&
                      userDetails?.skills
                        .map(
                          (items: any) =>
                            // categories?.find(
                            //   (category) => category.value === items?.category
                            // )?.label
                            items?.category
                        )
                        .join(" / ")}
                  </Text>
                </View>

                {userDetails?.description && (
                  <View className="p-1 mt-4">
                    <Text className="text-base font-bold ">Description</Text>
                    <Text className="mt-1 text-sm text-secondary flex-wrap h-[70px]">
                      {userDetails?.description}
                    </Text>
                  </View>
                )}

                {waddaSkillCard && (
                  <View className="mt-2">
                    <View className="flex-row items-center justify-center">
                      <TouchableOpacity
                        className={`${currentPage === 0 ? "opacity-50" : ""}`}
                        onPress={handlePrevious}
                        disabled={currentPage === 0}
                      >
                        <Image
                          source={require("../../assets/images/left-arrow.png")}
                          style={{ marginRight: 8 }}
                        />
                      </TouchableOpacity>

                      <Carousel
                        ref={carouselRef}
                        onChangePage={onPageChanged}
                        containerStyle={{
                          height: 80,
                          width: 300,
                        }}
                        loop={false}
                      >
                        {waddaSkillCard &&
                          waddaSkillCard?.map((item) => (
                            <View
                              key={item.id}
                              className="bg-gray-100 rounded-lg h-full flex-row justify-between p-1"
                            >
                              <View className="items-center justify-center p-1 w-[70%]">
                                <Text className="text-xs uppercase text-primary">
                                  {
                                    // categories?.find(
                                    //   (category) =>
                                    //     category.value === item.skill
                                    // )?.label
                                    item.service
                                  }
                                </Text>
                              </View>
                              <View className="items-center justify-center space-y-1 p-1">
                                <Text className="text-base font-bold text-[#8468EA]">
                                  {" "}
                                  LKR {formatToCurrency(item.rate)}
                                </Text>
                                <View className="flex-row">
                                  <Image
                                    source={require("../../assets/images/location.png")}
                                    style={{ marginRight: 3 }}
                                  />
                                  <Text className="capitalize text-[#888]">
                                    {
                                      districts?.find(
                                        (d) => d.value === item.location
                                      )?.label
                                    }
                                  </Text>
                                </View>
                              </View>
                            </View>
                          ))}
                      </Carousel>

                      <TouchableOpacity
                        className={`${
                          currentPage === data.length - 1 ? "opacity-50" : ""
                        }`}
                        onPress={handleNext}
                        disabled={currentPage === data.length - 1}
                      >
                        <Image
                          source={require("../../assets/images/right-arrow.png")}
                          style={{ marginLeft: 8 }}
                        />
                      </TouchableOpacity>
                    </View>
                  </View>
                )}
                {/* <View className="flex-row space-x-2 mt-1 items-center">
                  <Image
                    className="h-4 w-4"
                    source={require("../../assets/images/phone-handle.png")}
                  />
                  <Text className="font-bold text-sm text-secondary">
                    {userDetails?.mobileNumber}
                  </Text>
                </View> */}
              </View>

              {/* <View className="mt-10 w-[80%] p-1">
                <Text className="uppercase font-bold text-primary text-lg">
                  Favorite
                </Text>
                {dummyData.length > 0 ? (
                  <FlatList
                    data={dummyData}
                    renderItem={renderFavourites}
                    keyExtractor={(item) => item.id}
                    className="h-[55%]"
                  />
                ) : (
                  <View className="h-[55%] items-center justify-center">
                    <Text className="capitalize font-bold text-secondary">
                      You don't have any favourites saved
                    </Text>
                  </View>
                )}
              </View> */}
            </View>
            <View className="flex-row justify-center bottom-5 h-10 space-x-1 mt-8">
              <TouchableOpacity
                className="rounded-lg h-full items-center justify-center bg-primary w-[190px]"
                onPress={() => openPhoneHandler(userDetails.mobileNumber)}
              >
                <Text className="text-white uppercase">Call Now</Text>
              </TouchableOpacity>
              <TouchableOpacity
                className="rounded-lg h-full items-center justify-center"
                onPress={() => openMessagingApp(userDetails.mobileNumber)}
              >
                <Image
                  source={require("../../assets/images/MessageIcon.png")}
                  className="w-10 h-10"
                />
              </TouchableOpacity>
              <TouchableOpacity
                className="rounded-lg h-full items-center justify-center"
                onPress={() => openWhatsAppHandler(userDetails.mobileNumber)}
              >
                <Image
                  source={require("../../assets/images/whatsapp-icon.png")}
                  className="w-9 h-9"
                />
              </TouchableOpacity>
            </View>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },
  profileImage: {
    // width: 100,
    width: "100%",
    height: "42%",
    // height: 100,
    // borderRadius: 50,
  },
  waddoLogo: {
    width: 150,
    height: 150,
    position: "absolute",
  },
  description: {
    fontSize: 14,
    marginTop: 5,
    color: "#BEBEBE",
  },
});
