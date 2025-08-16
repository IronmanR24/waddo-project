import {
  FIREBASE_AUTH,
  FIREBASE_STORAGE,
  FIREBASE_STORE,
} from "@/FirebaseConfig";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { addDoc, collection, doc, getDoc, updateDoc } from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { Formik } from "formik";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  BackHandler,
  Image,
  ImageBackground,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import * as Yup from "yup"; // For validation

export default function Post() {
  const [initialFormValues, setFormValues] = useState({
    postType: "",
    jobTitle: "",
    message: "",
    image: "",
  });
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [waddaDetails, setWaddaDetails] = useState<any>();

  const router = useRouter();
  const auth = FIREBASE_AUTH;
  const db = FIREBASE_STORE;
  const storage = FIREBASE_STORAGE;

  const validationSchema = Yup.object().shape({
    postType: Yup.string().required("Post type is required!"),
    jobTitle: Yup.string().required("Job title is required!"),
    message: Yup.string().required("Message is required!"),
  });

  const handleNext = async (values: any) => {
    setIsLoading(true);
    const { postType, jobTitle, message, image } = values;

    try {
      // Save Post Details details in Firestore
      if (waddaDetails.isUser) {
        const userDocRef = doc(db, "users", waddaDetails.userID);
        const postDocRef = await addDoc(collection(userDocRef, "posts"), {
          userID: waddaDetails.userID,
          fullName: waddaDetails.waddaFullName,
          // profilePic: waddaDetails.waddaProfilePic,
          postType,
          jobTitle,
          message,
          image,
          createdAt: new Date(),
        });

        const postID = postDocRef.id;

        await updateDoc(postDocRef, {
          postID: postID,
        });
      } else {
        const waddaDocRef = doc(db, "wadda", waddaDetails.userID);
        const postDocRef = await addDoc(collection(waddaDocRef, "posts"), {
          userID: waddaDetails.userID,
          fullName: waddaDetails.waddaFullName,
          profilePic: waddaDetails.waddaProfilePic,
          postType,
          jobTitle,
          message,
          image,
          createdAt: new Date(),
        });

        const postID = postDocRef.id;

        await updateDoc(postDocRef, {
          postID: postID,
        });
      }

      console.log("Post Details saved to Firestore");
      Alert.alert("Success", "Post Added Sucessfully.", [
        {
          text: "OK",
          onPress: () => {
            setIsLoading(false);
            router.push("/Feed");
          },
        },
      ]);
      //   router.push("/Feed");
    } catch (error: any) {
      alert("Post creation failed: " + error.message);
      console.log("Post creation failed: ", error);
      setIsLoading(false);
    } finally {
      setIsLoading(false);
    }
  };

  const getWaddaDetails = async () => {
    const session = await AsyncStorage.getItem("loggedInUser");
    try {
      if (session) {
        const uid = JSON.parse(session) || "";
        const waddaRef = doc(db, "wadda", uid);
        const userRef = doc(db, "users", uid);

        const waddaSnap = await getDoc(waddaRef);
        const userSnap = await getDoc(userRef);

        if (waddaSnap.exists()) {
          const waddaData = waddaSnap.data();
          const { fullName, profilePic } = waddaData;
          let waddaDets = {
            userID: uid,
            waddaFullName: fullName,
            waddaProfilePic: profilePic,
            isUser: false,
          };
          setWaddaDetails(waddaDets);
          setIsLoading(false);
        } else if (userSnap.exists()) {
          const userData = userSnap.data();
          const { fullName } = userData;
          let waddaDets = {
            userID: uid,
            waddaFullName: fullName,
            isUser: true,
            // waddaProfilePic: profilePic,
          };
          setWaddaDetails(waddaDets);
          setIsLoading(false);
        } else {
          setIsLoading(false);
          console.log("data does not exists");
        }
      } else {
        setIsLoading(false);
      }
    } catch (error) {
      console.error("Error retreiving user data:", error);
    }
  };

  const requestPermission = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission to access camera is required!");
    }
  };

  const captureImage = async (
    type: string,
    name: string,
    setFieldValue: any
  ) => {
    // setIsImageUpload(true);
    await requestPermission();

    if (type === "upload") {
      let result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.All,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 1,
      });

      if (!result.canceled) {
        if (!result.canceled) {
          const imageUri = result.assets[0].uri;

          const response = await fetch(imageUri);
          const blob = await response.blob();

          const storageRef = ref(storage, `images/${Date.now()}-photo.jpg`);

          await uploadBytes(storageRef, blob)
            .then(async (snapshot) => {
              console.log("Uploaded image:", snapshot);

              const downloadURL = await getDownloadURL(snapshot.ref);
              if (name === "image") {
                setFieldValue("image", downloadURL);
              }
              // setIsImageUpload(false);
            })
            .catch((error: any) => {
              console.error("Image upload failed:", error);
              // setIsImageUpload(false);
            });
        }
      }
    }
    // setIsImageUpload(false);
  };

  useEffect(() => {
    getWaddaDetails();

    const handleBackButton = () => {
      router.push("/Feed");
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
      className="flex-1"
      source={require("../assets/images/background.png")}
    >
      <View className="flex-1 p-5">
        <View className="p-4">
          <Text className="text-xl text-secondary font-bold uppercase">
            Create a post
          </Text>
          <Formik
            initialValues={initialFormValues}
            validationSchema={validationSchema}
            onSubmit={handleNext}
          >
            {({
              handleChange,
              handleBlur,
              handleSubmit,
              setFieldValue,
              values,
              errors,
              touched,
            }) => (
              <View className="mt-4 p-1">
                {/* Email Field */}
                <View className="">
                  {touched.postType && errors.postType ? (
                    <Text
                      className="uppercase text-xs text-formInputHeader font-medium mb-1"
                      style={{ color: "red" }}
                    >
                      {errors.postType}
                    </Text>
                  ) : (
                    <Text className="uppercase text-xs text-formInputHeader font-medium mb-1">
                      Post type
                    </Text>
                  )}
                  <TextInput
                    className="text-[#0E3E3E] text-xs rounded-lg bg-[#F9F9F9] p-2"
                    placeholder="JOB / SKILL"
                    placeholderTextColor="#0E3E3E"
                    onChangeText={handleChange("postType")}
                    onBlur={handleBlur("postType")}
                    value={values.postType}
                  />
                </View>
                <View className="mt-2">
                  {touched.jobTitle && errors.jobTitle ? (
                    <Text
                      className="uppercase text-xs text-formInputHeader font-medium mb-1"
                      style={{ color: "red" }}
                    >
                      {errors.jobTitle}
                    </Text>
                  ) : (
                    <Text className="uppercase text-xs text-formInputHeader font-medium mb-1">
                      Job title
                    </Text>
                  )}

                  <TextInput
                    className="text-[#0E3E3E] text-xs rounded-lg bg-[#F9F9F9] p-2"
                    placeholder="TITLE"
                    placeholderTextColor="#0E3E3E"
                    onChangeText={handleChange("jobTitle")}
                    onBlur={handleBlur("jobTitle")}
                    value={values.jobTitle}
                  />
                </View>

                <View className="mt-2">
                  {touched.message && errors.message ? (
                    <Text
                      className="uppercase text-xs text-formInputHeader font-medium mb-1"
                      style={{ color: "red" }}
                    >
                      {errors.message}
                    </Text>
                  ) : (
                    <Text className="uppercase text-xs text-formInputHeader font-medium mb-1">
                      Message
                    </Text>
                  )}

                  <TextInput
                    className="text-[#0E3E3E] text-xs rounded-lg bg-[#F9F9F9] p-2 h-[130px]"
                    placeholder="MESSAGE"
                    placeholderTextColor="#0E3E3E"
                    onChangeText={handleChange("message")}
                    onBlur={handleBlur("message")}
                    value={values.message}
                    maxLength={250}
                  />
                </View>

                <View className="mt-2 h-10">
                  <TouchableOpacity
                    className={`rounded-lg bg-[#F9F9F9] p-2 flex-1 justify-between flex-row h-full ${
                      values.image ? "border border-green-500" : ""
                    }`}
                    onPress={() =>
                      captureImage("upload", "image", setFieldValue)
                    }
                  >
                    <Text className="text-sm uppercase text-secondary">
                      add image
                    </Text>
                    <Image
                      source={require("../assets/images/imageIcon.png")}
                      className="h-5 w-5"
                    />
                  </TouchableOpacity>
                </View>

                {/* Submit Button */}
                {isLoading ? (
                  <View className="mt-[100px]">
                    <ActivityIndicator size={"large"} color={"#FF9900"} />
                  </View>
                ) : (
                  <View className="justify-center items-center mt-[100px]">
                    <TouchableOpacity
                      className="w-3/5 h-9 bg-[#FF9900] justify-center items-center rounded-lg mt-5"
                      onPress={() => handleSubmit()}
                    >
                      <Text className="text-white text-base font-bold text-sm uppercase">
                        Publish
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            )}
          </Formik>
        </View>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  errorText: {
    color: "red",
    fontSize: 12,
    marginBottom: 1,
  },
});
