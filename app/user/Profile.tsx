import { FIREBASE_STORE } from "@/FirebaseConfig";
import { formatToCurrency } from "@/helpers/Helpers";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as IntentLauncher from "expo-intent-launcher";
import { useRouter } from "expo-router";
import { getAuth, sendEmailVerification } from "firebase/auth";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  updateDoc,
} from "firebase/firestore";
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
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Switch } from "react-native-ui-lib";

interface FavoriteItem {
  id: string;
  name: string;
  role: string;
}

export default function Profile() {
  const router = useRouter();
  const [userDetails, setUserDetails] = useState<any>({});
  // const [waddaData, setWaddaData] = useState<any>({});
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isActive, setIsActive] = useState<boolean>(false);
  const [district, setDistrict] = useState<any[]>();
  const [categories, setCategories] = useState<any>({});
  const [activeLoader, setActiveLoader] = useState<boolean>(false);
  const [favouriteWaddas, setFavouriteWaddas] = useState<any[]>([]);

  const db = FIREBASE_STORE;

  const dummyData: FavoriteItem[] = [
    { id: "1", name: "Henry William", role: "Handy Man" },
    { id: "2", name: "Jane Doe", role: "Electrician" },
    { id: "3", name: "John Smith", role: "Plumber" },
    { id: "4", name: "Emily Johnson", role: "Carpenter" },
    { id: "5", name: "Michael Brown", role: "Painter" },
  ];

  const handleLoginPress = () => {
    router.push({ params: { id: 1 }, pathname: "/LandingSignup" });
  };

  const handleUserProfileEdit = () => {
    router.push({ params: { editUserProfile: 1 }, pathname: "/UserSignup" });
  };

  const handleWaddaProfileEdit = () => {
    router.push({ params: { editWaddaProfiile: 1 }, pathname: "/WaddaSignup" });
  };

  const getAppConfigs = async () => {
    setIsLoading(true);
    let district: any[] = [];
    let categories: any[] = [];
    try {
      const districtRef = doc(db, "appConfigs", "district");
      const districtSnap = await getDoc(districtRef);
      const categoriesRef = doc(db, "appConfigs", "SkillListAndCategory");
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
        // const data = categoriesSnap.data();
        // Object.entries(data).map(([lable, value]) => {
        //   let categoriesData = {
        //     label: lable,
        //     value: value,
        //   };
        //   categories.push(categoriesData);
        // });
        // setCategories(categories);
        const data = categoriesSnap.data();
        setCategories(data);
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
        const uid = JSON.parse(session) || "";
        // console.log("session", session);
        const waddaRef = doc(db, "wadda", uid);
        const userRef = doc(db, "users", uid);

        const waddaSnap = await getDoc(waddaRef);
        const userSnap = await getDoc(userRef);

        if (waddaSnap.exists()) {
          const waddaData = waddaSnap.data();

          setUserDetails(waddaData);
          setIsLoggedIn(true);
          // setIsLoading(false);
          handleEditableValues(waddaData);
          console.log("waddaData", waddaData);
        } else if (userSnap.exists()) {
          const userData = userSnap.data();
          console.log("userData", userData);

          // Fetch sub-collections (favourites)
          const favouritesCollection = collection(userRef, "favourites");
          const favouritesSnapshot = await getDocs(favouritesCollection);
          const favourites = favouritesSnapshot.docs.map((doc) => doc.data());

          // Loop through favourites and fetch the corresponding Wadda data based on waddaID
          const waddaDetails = await Promise.all(
            favourites.map(async (favourite) => {
              const waddaID = favourite.waddaID;
              const waddaDetailsRef = doc(db, "wadda", waddaID);
              const waddaDetailsSnap = await getDoc(waddaDetailsRef);
              return waddaDetailsSnap.exists() ? waddaDetailsSnap.data() : null;
            })
          );

          const userDetails = await Promise.all(
            favourites.map(async (like: any) => {
              const waddaID = like.waddaID;
              const waddaDetailsRef = doc(db, "users", waddaID);
              const waddaDetailsSnap = await getDoc(waddaDetailsRef);
              return waddaDetailsSnap.exists() ? waddaDetailsSnap.data() : null;
            })
          );

          const filteredWaddaDetails = waddaDetails.filter(
            (wadda) => wadda !== null
          );
          const filteredUserDetails = userDetails.filter(
            (wadda) => wadda !== null
          );

          setFavouriteWaddas([...filteredWaddaDetails, ...filteredUserDetails]);
          setUserDetails(userData);
          setIsLoggedIn(true);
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

  const handleEditableValues = (value: any) => {
    const { isActive } = value;
    setIsActive(isActive);
  };

  const handleWaddaActiveState = async (values: any) => {
    // console.log("active wadda button pressed");
    setActiveLoader(true);
    let userID;
    let userName;

    try {
      // Step 1: Retrieve session data from AsyncStorage
      const editSession = await AsyncStorage.getItem("loggedInUser");

      if (editSession) {
        const uid = JSON.parse(editSession);
        const waddaRef = doc(db, "wadda", uid);
        const waddaSnap = await getDoc(waddaRef);

        if (waddaSnap.exists()) {
          const userData = waddaSnap.data();
          const { email, mobileNumber, fullName, dateOfBirth, values } =
            userData;
          userID = uid;
          userName = fullName;

          console.log("user Existes", values);

          try {
            const userDoc = doc(db, "wadda", userID);
            const auth = getAuth();
            const currentUser = auth.currentUser;
            console.log("currentUser", currentUser);

            if (!currentUser) {
              throw new Error("No authenticated user found.");
            }

            // Check if the user's email is verified
            await currentUser.reload();
            if (!currentUser.emailVerified) {
              // Send verification email if not verified
              await sendEmailVerification(currentUser);
              // setShowAlert(true);
              Alert.alert(
                "Email Verification Required!",
                "Please Verify Email before proceeding!!!"
              );
              setActiveLoader(false);
              return; // Exit the function until the email is verified
            } else {
              await updateDoc(userDoc, { isActive: !isActive });
              console.log("User data updated successfully in Firestore.");
              setIsActive(!isActive);
            }
            Alert.alert("Success", "Successfully Updated active Status.");
          } catch (error) {
            console.error("Error updating user data:", error);
            Alert.alert(
              "Error",
              "Failed to update account details. Please try again."
            );
            setActiveLoader(false);
            // setIsActive(false);
          }
        }
      }

      setActiveLoader(false);
    } catch (error) {
      console.error("Error retrieving user data:", error);
      setActiveLoader(false);
      return;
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
              : require("../../assets/images/profile-pic-vector.png")
          } // Replace with your actual image path
          className="h-full w-full object-cover" // Ensure the image covers the container
        />
      </View>
      <View>
        <Text className="text-base capitalize font-bold">{item.fullName}</Text>
        {item.skills && (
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
          <Image source={require("../../assets/images/whatsapp-icon.png")} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => openPhoneHandler(item.mobileNumber)}>
          <Image source={require("../../assets/images/phone-icon.png")} />
        </TouchableOpacity>
      </View>
    </View>
  );

  useEffect(() => {
    getUserDetails();
    getAppConfigs();

    const handleBackButton = () => {
      router.push("/Home");
      return true; // Prevent default back navigation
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
      {/* <AlertBox /> */}
      {/* <Text>{userDetails}</Text> */}
      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size={"large"} color={"#FF9900"} />
        </View>
      ) : isLoggedIn ? (
        <>
          <Image
            source={
              userDetails?.profilePic
                ? { uri: userDetails?.profilePic }
                : require("../../assets/images/profile-pic-vector.png")
            } // Replace with your actual image path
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
              height: "66%",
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
                source={require("../../assets/images/waddo-logo.png")} // Replace with your verified icon path
                style={styles.waddoLogo}
              />
            </View>
            {userDetails?.isUser ? (
              <View className="mt-10 items-center flex-1 h-full">
                <View className="p-1 items-center">
                  <Text className="uppercase font-bold text-2xl">
                    {userDetails?.fullName}
                  </Text>
                  <Text className="font-bold text-base text-primary">
                    {userDetails?.email}
                  </Text>
                  <View className="flex-row space-x-2 mt-1 items-center">
                    <Image
                      className="h-4 w-4"
                      source={require("../../assets/images/phone-handle.png")}
                    />
                    <Text className="font-bold text-sm text-secondary">
                      {userDetails?.mobileNumber}
                    </Text>
                  </View>
                </View>

                <View className="mt-10 w-[90%] p-1">
                  <Text className="uppercase font-bold text-primary text-lg">
                    Favorite
                  </Text>
                  {favouriteWaddas.length > 0 ? (
                    <FlatList
                      data={favouriteWaddas}
                      renderItem={renderFavourites}
                      keyExtractor={(item) => item.userID}
                      className="h-[55%]"
                    />
                  ) : (
                    <View className="h-[55%] items-center justify-center ">
                      <Text className="capitalize font-bold text-secondary">
                        You dont have any favourites saved
                      </Text>
                    </View>
                  )}
                </View>
                <View className="absolute bottom-8 w-[45%] h-9">
                  <TouchableOpacity
                    className="rounded-lg h-full items-center justify-center bg-primary"
                    onPress={handleUserProfileEdit}
                  >
                    <Text className="text-white uppercase">edit profile</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              userDetails?.isWadda && (
                <View className="flex-1 p-4">
                  <View className="mt-6">
                    <View className="flex-row justify-between">
                      <Text className="text-2xl font-bold uppercase">
                        {userDetails?.fullName}
                      </Text>
                      <View className="justify-center items-center">
                        {activeLoader ? (
                          <View>
                            <ActivityIndicator
                              size={"small"}
                              color={"#FF9900"}
                            />
                          </View>
                        ) : (
                          <Switch
                            value={isActive}
                            onColor={"#12FF1C"}
                            offColor={"#F0F0F0"}
                            width={45}
                            height={20}
                            thumbSize={15}
                            className="ml-2"
                            onValueChange={handleWaddaActiveState}
                          />
                        )}
                      </View>
                    </View>
                    <View>
                      <Text className="text-lg text-primary uppercase font-medium">
                        {userDetails?.skills
                          .map(
                            (items: any) =>
                              // categories?.find(
                              //   (category) => category.value === items?.category
                              // )?.label
                              items?.category
                          )
                          .join(" / ")}
                      </Text>
                      <View className="flex-row items-center space-x-4">
                        <Image
                          source={require("../../assets/images/certified.png")}
                          className="h-[40px] w-[85px] mt-2"
                        />
                        <Image
                          source={require("../../assets/images/share.png")}
                          className="h-[30px] w-[30px] mt-2"
                        />
                      </View>
                    </View>

                    <View className="mt-[20px]">
                      <View className="justify-end flex-column">
                        <Text className="text-right text-base font-bold text-[#8468EA]">
                          LKR{" "}
                          {userDetails?.skills
                            .map((budget: any) =>
                              formatToCurrency(budget.budget)
                            )
                            .join(" - ")}
                        </Text>
                        <View className="flex-row items-center justify-end">
                          <Image
                            source={require("../../assets/images/location.png")}
                            style={{ marginRight: 5 }} // Optional spacing between the image and text
                          />
                          <Text className="text-right capitalize text-[#888]">
                            {
                              district?.find(
                                (district) =>
                                  district.value === userDetails?.district
                              )?.label
                            }
                          </Text>
                        </View>
                      </View>
                    </View>
                    <View className="mt-5 h-[100px]">
                      <Text className="text-lg capitalize font-bold">
                        description
                      </Text>
                      <Text className="mt-1 text-sm text-[#888]">
                        {userDetails?.description}
                      </Text>
                    </View>

                    <View className="p-4">
                      <View className="justify-center flex-row flex-wrap">
                        {userDetails?.skills.map((items: any) => {
                          const categoryLabel = items?.service;
                          return categoryLabel ? (
                            <View
                              key={items?.service}
                              className="border border-[#BEBEBE] p-1 items-center h-8 justify-center rounded-lg mr-1"
                            >
                              <Text className="text-[#BEBEBE] capitalize">
                                {items?.service}
                              </Text>
                            </View>
                          ) : null; // Handle the case where categoryLabel is undefined
                        })}
                      </View>
                    </View>
                  </View>
                  <View className="h-10 justify-center items-center absolute bottom-3 left-0 right-0">
                    <TouchableOpacity
                      className="rounded-lg h-full items-center justify-center bg-primary w-[45%]"
                      onPress={handleWaddaProfileEdit}
                    >
                      <Text className="text-white uppercase">edit profile</Text>
                    </TouchableOpacity>
                  </View>
                </View>
                // <View className="flex-1">
                //   <View style={styles.profileInfo}>
                //     <Text style={styles.name}>
                //       {userDetails.values?.fullName}
                //     </Text>
                //     <Text style={styles.profession}>HANDY MAN / PAINTER</Text>
                //   </View>

                //   <View
                //     style={{
                //       display: "flex",
                //       flexDirection: "row",
                //       paddingLeft: 10,
                //       alignItems: "center",
                //     }}
                //   >
                //     <Image
                //       source={require("../../assets/images/certified.png")} // Replace with your location icon path
                //       style={styles.certifiedLogo}
                //     />
                //     <Image
                //       source={require("../../assets/images/share.png")} // Replace with your location icon path
                //       style={styles.shareLogo}
                //     />
                //   </View>

                //   <View style={styles.rateContainer}>
                //     <Text style={styles.rate}>
                //       LKR {formatToCurrency(userDetails.values?.budget)}
                //     </Text>
                //   </View>
                //   <View style={styles.rateContainer}>
                //     <Image
                //       source={require("../../assets/images/location.png")} // Replace with your location icon path
                //       style={styles.locationIcon}
                //     />
                //     <Text style={styles.location}>
                //       {userDetails.values?.district}
                //     </Text>
                //   </View>

                //   <View style={styles.descriptionContainer}>
                //     <Text style={styles.descriptionHeader}>Description</Text>
                //     <Text style={styles.description}>
                //       {userDetails.values?.description}
                //     </Text>
                //   </View>

                //   <View style={styles.skillsContainer}>
                //     <TouchableOpacity style={styles.skillButton}>
                //       <Text style={styles.skillButtonText}>Carpentry</Text>
                //     </TouchableOpacity>
                //     <TouchableOpacity style={styles.skillButton}>
                //       <Text style={styles.skillButtonText}>Painting</Text>
                //     </TouchableOpacity>
                //     <TouchableOpacity style={styles.skillButton}>
                //       <Text style={styles.skillButtonText}>
                //         Electrical Work
                //       </Text>
                //     </TouchableOpacity>
                //     <TouchableOpacity style={styles.skillButton}>
                //       <Text style={styles.skillButtonText}>Furniture</Text>
                //     </TouchableOpacity>
                //   </View>

                //   <View className="absolute bottom-8 w-[45%] h-9 border">
                //     <TouchableOpacity
                //       className="rounded-lg h-full items-center justify-center bg-primary"
                //       onPress={handleUserProfileEdit}
                //     >
                //       <Text className="text-white uppercase">edit profile</Text>
                //     </TouchableOpacity>
                //   </View>
                // </View>
              )
            )}
          </View>
        </>
      ) : (
        <ImageBackground
          source={require("../../assets/images/background.png")}
          className="flex-1"
        >
          <View className="flex-1 justify-center items-center">
            <TouchableOpacity
              className="w-[50%] rounded-lg bg-primary p-1 h-9 items-center justify-center"
              onPress={handleLoginPress}
            >
              <Text>Login</Text>
            </TouchableOpacity>
          </View>
        </ImageBackground>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },
  header: {
    // flexDirection: "row",
    // alignItems: "center",
    // justifyContent: "space-between",
    padding: 4,
    borderWidth: 1,
    width: "100%",
    height: "50%",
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
  profileInfo: {
    // alignItems: "center",
    marginTop: 30,
  },
  name: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 5,
  },
  profession: {
    fontSize: 16,
    color: "#FF9900",
  },
  rateContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "flex-end",
    marginTop: 3,
    padding: 4,
  },
  certifiedLogo: {
    height: 40,
    width: 85,
  },
  shareLogo: {
    height: 30,
    width: 30,
    marginLeft: 10,
  },
  rate: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#8468EA",
  },
  locationIcon: {
    width: 20,
    height: 20,
  },
  location: {
    fontSize: 16,
    color: "#888",
  },
  descriptionContainer: {
    // padding: 20,
    marginTop: 20,
  },
  descriptionHeader: {
    fontWeight: "600",
  },
  description: {
    fontSize: 14,
    marginTop: 5,
    color: "#BEBEBE",
  },
  skillsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-around",
    padding: 10,
  },
  skillButton: {
    padding: 9,
    borderWidth: 1,
    borderColor: "#BEBEBE",
    borderRadius: 5,
    margin: 5,
  },
  skillButtonText: {
    fontSize: 12,
    color: "#BEBEBE",
  },
  editProfileButton: {
    backgroundColor: "#FF9900",
    padding: 10,
    borderRadius: 10,
    margin: 20,
    width: "50%",
    alignSelf: "center",
  },
  editProfileButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
  },
});
