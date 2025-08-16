import { FIREBASE_STORE } from "@/FirebaseConfig";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import {
  addDoc,
  collection,
  collectionGroup,
  doc,
  getDoc,
  getDocs,
} from "firebase/firestore";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  BackHandler,
  Image,
  ImageBackground,
  RefreshControl,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Toast } from "react-native-ui-lib";

export default function Feed() {
  const [isWadda, setIsWadda] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState(false);
  const [posts, setPosts] = useState<any[]>([]);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [showToast, setShowToast] = useState(false);
  const [isFavouriteLoading, setIsFavouriteLoading] = useState<any>({});
  const [favourites, setFavourties] = useState<any[]>();
  const [likes, setLikes] = useState<any[]>();
  const [toastMessage, setToastMessage] = useState<string>("");
  const [showSearch, setShowSearch] = useState(false);
  const [filteredData, setFilteredData] = useState<any[]>([]);
  const [favourtieWaddaProfile, setFavourtieWaddaProfile] = useState<any[]>([]);

  const router = useRouter();
  const db = FIREBASE_STORE;

  const getPosts = async () => {
    // setIsLoading(true);
    try {
      const postsSnapshot = await getDocs(collectionGroup(db, "posts"));
      const allPosts = postsSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setPosts(allPosts); // Update state with fetched posts
      setFilteredData(allPosts);
      // setIsLoading(false);
    } catch (error) {
      console.error("Error fetching posts:", error);
      // setIsLoading(false);
    }
  };

  const handleProfile = () => {
    router.push("/user/Profile");
  };

  const handlePost = () => {
    router.push("/Post");
  };

  const handleHome = () => {
    router.push("/Home");
  };

  const handleFavourite = async (post: any) => {
    if (isLoggedIn) {
      setIsFavouriteLoading((prev: any) => ({ ...prev, [post.userID]: true }));
      const session = await AsyncStorage.getItem("loggedInUser");
      try {
        if (session) {
          // Parse session to get the uid
          const uid = JSON.parse(session) || "";

          // Check if the uid belongs to a user or a wadda
          const userDocRef = doc(db, "users", uid);
          const waddaDocRef = doc(db, "wadda", uid);

          const userDocSnapshot = await getDoc(userDocRef);
          const waddaDocSnapshot = await getDoc(waddaDocRef);

          // If the uid exists in the 'users' collection
          if (userDocSnapshot.exists()) {
            // Save Post Details in the 'favourites' sub-collection for the user
            await addDoc(collection(userDocRef, "favourites"), {
              waddaID: post.userID,
              postID: post.id,
              createdAt: new Date(),
            });

            console.log("Favourites saved to Firestore for user");
            // setIsFavouriteLoading(false);
            favourites?.push({
              waddaID: post.userID,
              postID: post.id,
              createdAt: new Date(),
            });
            setShowToast(!showToast);
            setToastMessage("Added to Favourites");
          }
          // If the uid exists in the 'wadda' collection
          else if (waddaDocSnapshot.exists()) {
            await addDoc(collection(waddaDocRef, "favourites"), {
              waddaID: post.userID,
              postID: post.id,
              createdAt: new Date(),
            });

            console.log("Favourites saved to Firestore for wadda");
            favourites?.push({
              waddaID: post.userID,
              postID: post.id,
              createdAt: new Date(),
            });
            // setIsFavouriteLoading(false);
            setShowToast(!showToast);
            setToastMessage("Added to Favourites");
          }
          // If the uid exists in neither collection
          else {
            console.log("Unable to find user or wadda with this uid.");
            alert("Invalid user or wadda ID");
          }
        } else {
          console.log("Unable to add to favourite, no session available.");
        }
      } catch (error: any) {
        alert("An error occurred while adding to favourites.");
        console.log("Error adding to favourites: ", error);
      } finally {
        // setIsFavouriteLoading(false);
        setIsFavouriteLoading((prev: any) => ({
          ...prev,
          [post.userID]: false,
        }));
      }
    } else {
      setShowToast(!showToast);
      setToastMessage("Please Login to add to favourite");
    }
  };

  const handlePostShare = (postID: any) => {
    const deepLink = `https://waddo.lk/post/${postID}`;
    Share.share({
      message: `Check out this post on Waddo: ${deepLink}`,
      url: deepLink,
    });
  };

  const handleLikes = async (post: any) => {
    if (isLoggedIn) {
      setIsFavouriteLoading((prev: any) => ({ ...prev, [post.id]: true }));
      const session = await AsyncStorage.getItem("loggedInUser");
      try {
        if (session) {
          // Parse session to get the uid
          const uid = JSON.parse(session) || "";

          // Check if the uid belongs to a user or a wadda
          const userDocRef = doc(db, "users", uid);
          const waddaDocRef = doc(db, "wadda", uid);

          const userDocSnapshot = await getDoc(userDocRef);
          const waddaDocSnapshot = await getDoc(waddaDocRef);

          // If the uid exists in the 'users' collection
          if (userDocSnapshot.exists()) {
            // Save Post Details in the 'favourites' sub-collection for the user
            await addDoc(collection(userDocRef, "likes"), {
              waddaID: post.userID,
              postID: post.id,
              createdAt: new Date(),
            });

            console.log("Likes saved to Firestore for user");
            likes?.push({
              waddaID: post.userID,
              postID: post.id,
              createdAt: new Date(),
            });
            // setIsFavouriteLoading(false);
          }
          // If the uid exists in the 'wadda' collection
          else if (waddaDocSnapshot.exists()) {
            await addDoc(collection(waddaDocRef, "likes"), {
              waddaID: post.userID,
              postID: post.id,
              createdAt: new Date(),
            });

            console.log("Likes saved to Firestore for wadda");
            likes?.push({
              waddaID: post.userID,
              postID: post.id,
              createdAt: new Date(),
            });
          }
          // If the uid exists in neither collection
          else {
            console.log("Unable to find user or wadda with this uid.");
            alert("Invalid user or wadda ID");
          }
        } else {
          console.log("Unable to add to Likes, no session available.");
        }
      } catch (error: any) {
        alert("An error occurred while adding to Likes.");
        console.log("Error adding to Likes: ", error);
      } finally {
        // setIsFavouriteLoading(false);
        setIsFavouriteLoading((prev: any) => ({
          ...prev,
          [post.id]: false,
        }));
      }
    } else {
      setShowToast(!showToast);
      setToastMessage("Please Login to add to Likes");
    }
  };

  const openWaddaPublicProfile = (waddaPostID: any) => {
    router.push({
      params: { id: waddaPostID },
      pathname: "/user/WaddaPublicProfile",
    });
  };

  const getUser = async () => {
    setIsLoading(true);
    const session = await AsyncStorage.getItem("loggedInUser");
    console.log("session", session);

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

          setIsWadda(isWadda);
          console.log("Wadda is signed in");

          // Fetch Wadda's favourites
          const favouritesCollection = collection(waddaRef, "favourites");
          const favouritesSnapshot = await getDocs(favouritesCollection);
          const favourites = favouritesSnapshot.docs.map((doc) => doc.data());

          // Fetch Wadda's likes
          const likesCollection = collection(waddaRef, "likes");
          const likesSnapshot = await getDocs(likesCollection);
          const likes = likesSnapshot.docs.map((doc) => doc.data());

          console.log("Wadda's Favourites: ", favourites);
          console.log("Wadda's Likes: ", likes);

          setFavourties(favourites);
          setLikes(likes);
        } else if (userSnap.exists()) {
          // If user is signed in
          const userData = userSnap.data();
          console.log("User is signed in");

          // Fetch User's favourites
          const favouritesCollection = collection(userRef, "favourites");
          const favouritesSnapshot = await getDocs(favouritesCollection);
          const favourites = favouritesSnapshot.docs.map((doc) => doc.data());

          // Fetch User's likes
          const likesCollection = collection(userRef, "likes");
          const likesSnapshot = await getDocs(likesCollection);
          const likes = likesSnapshot.docs.map((doc) => doc.data());

          const waddaIDs = favourites.map((favourite) => favourite.waddaID);

          const waddaDataPromises = waddaIDs.map(async (waddaID) => {
            const waddaRef = doc(db, "wadda", waddaID); // Adjust 'wadda' to the correct collection name
            const waddaSnap = await getDoc(waddaRef);
            return { id: waddaID, ...waddaSnap.data() };
          });
          const waddaData = await Promise.all(waddaDataPromises);

          // console.log("User's Favourites: ", waddaData);
          // console.log("User's Likes: ", likes);

          console.log("favourites", favourites);
          setFavourties(favourites);
          setLikes(likes);
          setFavourtieWaddaProfile(waddaData);
        } else {
          console.log("User or Wadda data does not exist");
        }
      } else {
        setIsLoggedIn(false);
        console.log("No session found, user is not logged in");
      }
    } catch (error) {
      console.error("Error retrieving user data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePostSearch = (event: any) => {
    const { text } = event.nativeEvent;
    if (text === "") {
      setFilteredData(posts);
    } else {
      const filteredData = posts?.filter((post) =>
        post.jobTitle.toLowerCase().includes(text.toLowerCase())
      );
      setFilteredData(filteredData);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    getPosts().then(() => {
      setRefreshing(false);
    });
  };

  useEffect(() => {
    setIsLoading(true);
    getUser();
    getPosts();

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
      source={require("../assets/images/homeAndFeedBack.png")}
      style={{ flex: 1 }}
    >
      <View style={styles.container}>
        <Toast
          visible={showToast}
          position={"top"}
          autoDismiss={2000}
          onDismiss={() => setShowToast(false)}
        >
          <View className="bg-primary p-4 rounded-lg">
            <Text className="text-white uppercase font-bold">
              {toastMessage}
            </Text>
          </View>
        </Toast>
        <View className="h-full p-4">
          <View className="flex-row justify-between items-center">
            <TouchableOpacity onPress={() => setShowSearch(!showSearch)}>
              <Image
                source={require("../assets/images/searchIcon.png")}
                className="h-6 w-6"
              />
            </TouchableOpacity>
            <Text className="uppercase text-lg font-bold">Feed</Text>
            {isLoggedIn ? (
              <TouchableOpacity onPress={handlePost}>
                <Image
                  source={require("../assets/images/addPost.png")}
                  className="h-8 w-8"
                />
              </TouchableOpacity>
            ) : (
              <View></View>
            )}
          </View>

          {showSearch && (
            <View className="flex-row items-center bg-[#EAEAEA] rounded-2xl px-3 mt-4">
              <TextInput
                className="flex-1 text-[#0E3E3E] text-xs py-2"
                placeholder="SEARCH POST"
                placeholderTextColor="#0E3E3E"
                onSubmitEditing={handlePostSearch}
              />
            </View>
          )}

          {/* {!isWadda && ( */}
          <View className="mt-5">
            <ScrollView
              horizontal
              contentContainerStyle={{ alignItems: "flex-start" }} // Aligns content to the very left
              className="p-1"
            >
              {favourtieWaddaProfile.map((wadda, index) => (
                <View className="mr-1" key={index}>
                  {/* Add margin between each item */}
                  <Image
                    source={
                      wadda?.profilePic
                        ? { uri: wadda?.profilePic }
                        : require("../assets/images/profile-pic-vector.png")
                    }
                    className="h-12 w-12 rounded-full"
                  />
                  <View
                    className={`${
                      wadda.isActive ? "bg-green-500" : "bg-red-500"
                    } h-2 w-2 rounded-xl absolute bottom-0 right-1`}
                  ></View>
                </View>
              ))}
            </ScrollView>
          </View>
          {/* // )} */}

          <ScrollView
            contentContainerStyle={{ flexGrow: 1 }}
            keyboardShouldPersistTaps="handled"
            className="mt-5"
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={["#FF9900"]}
              />
            }
          >
            {isLoading ? (
              <View className="h-full justify-center items-center">
                <ActivityIndicator size={"small"} color={"#FF9900"} />
              </View>
            ) : (
              filteredData.map((post, index) => (
                <TouchableOpacity
                  onPress={() => openWaddaPublicProfile(post.userID)}
                  key={index}
                >
                  <View key={index} className="rounded-lg mb-4 p-2 bg-sky-100">
                    <View className="flex-row justify-between">
                      <View className="p-1 flex-row items-center space-x-2">
                        <Image
                          source={
                            post.profilePic
                              ? { uri: post.profilePic }
                              : require("../assets/images/profile-pic-vector.png")
                          }
                          className="h-12 w-12 rounded-[100px]"
                        />
                        <View>
                          <Text className="capitalize font-medium text-sm">
                            {post.fullName || "Unknown"}
                          </Text>
                          <Text className="capitalize text-primary font-medium text-xs">
                            {post.jobTitle || "No Job Title"}
                          </Text>
                        </View>
                      </View>

                      <View className="p-1 flex-row items-center space-x-1">
                        {/* <TouchableOpacity>
                          <Image
                            source={require("../assets/images/whatsapp-icon.png")}
                          />
                        </TouchableOpacity> */}
                        {/* <TouchableOpacity>
                        <Image
                          source={require("../assets/images/phone-icon.png")}
                        />
                      </TouchableOpacity> */}
                        {isFavouriteLoading[post.userID] ? (
                          <View>
                            <ActivityIndicator
                              size={"small"}
                              color={"#FF9900"}
                            />
                          </View>
                        ) : (
                          <TouchableOpacity
                            className={`justify-center items-center rounded-lg p-1 ${
                              favourites?.find(
                                (favourite) => favourite.waddaID === post.userID
                              )
                                ? "bg-primary"
                                : "bg-secondary"
                            } `}
                            onPress={() => handleFavourite(post)}
                          >
                            <Text className="text-[10px] capitalize text-white font-medium">
                              Favourite
                            </Text>
                          </TouchableOpacity>
                        )}
                      </View>
                    </View>
                    <View className="mt-2">
                      <View className="w-full">
                        <Text className="text-sm flex-wrap">
                          {post.message || "No content available"}
                        </Text>
                      </View>
                      {/* {post.imageUrl && ( */}
                      {post.image && (
                        <View className="mt-1 h-[120px] w-full">
                          <Image
                            className="h-full w-full"
                            source={{ uri: post.image }}
                            resizeMode="cover"
                          />
                        </View>
                      )}
                      {/* )} */}
                      <View className="mt-2 flex-row space-x-1 items-center">
                        {isFavouriteLoading[post.id] ? (
                          <View>
                            <ActivityIndicator
                              size={"small"}
                              color={"#FF9900"}
                            />
                          </View>
                        ) : (
                          <TouchableOpacity
                            className=""
                            onPress={() => handleLikes(post)}
                          >
                            {likes?.find(
                              (like) => like.postID === post.postID
                            ) ? (
                              <Image
                                className="h-6 w-6"
                                source={require("../assets/images/like-selected-icon.png")}
                              />
                            ) : (
                              <Image
                                className="h-6 w-6"
                                source={require("../assets/images/likeIcon.png")}
                              />
                            )}
                          </TouchableOpacity>
                        )}

                        <TouchableOpacity
                          className=""
                          onPress={() => handlePostShare(post.postID)}
                        >
                          <Image
                            className="h-6 w-6"
                            source={require("../assets/images/shareIcon.png")}
                          />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                </TouchableOpacity>
              ))
            )}
            {filteredData.length === 0 && (
              <View className="items-center justify-center flex flex-1">
                <Text className="uppercase font-bold">No Post to show</Text>
              </View>
            )}
          </ScrollView>
        </View>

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
            <Image
              source={require("../assets/images/feed.png")}
              style={styles.navigationFeed}
            />

            <TouchableOpacity onPress={handleHome}>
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
  );
}

const styles = StyleSheet.create({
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
