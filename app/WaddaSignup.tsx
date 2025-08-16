import { AlertBox } from "@/components/navigation/AlertBox";
import {
  FIREBASE_AUTH,
  FIREBASE_STORAGE,
  FIREBASE_STORE,
} from "@/FirebaseConfig";
import { formatToCurrency, waddaFormValidationSchema } from "@/helpers/Helpers";
import { WaddaFormValues } from "@/types/formTypes";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  createUserWithEmailAndPassword,
  // updateEmail,
  getAuth,
  sendEmailVerification,
} from "firebase/auth";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { FieldArray, Formik } from "formik";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  BackHandler,
  Image,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Icon, Picker, Slider, Switch } from "react-native-ui-lib";
import FeatherIcon from "react-native-vector-icons/Feather";

type HandleFormTypeChange = (
  param?: string, // Optional parameter
  validateForm?: () => Promise<any>, // Optional function returning a promise of validation errors
  setTouched?: (touched: { [key: string]: boolean }) => void // Optional function to set touched fields
) => Promise<void>;

export default function WaddaSignup() {
  const [isLoading, setIsLoading] = useState(false);
  const [initialFormData, setInitialFormData] = useState<WaddaFormValues>({
    fullName: "",
    email: "",
    password: "",
    mobileNumber: "",
    dateOfBirth: "",
    address: "",
    province: "",
    district: "",
    description: "",
    skills: [
      {
        category: "",
        distance: 0,
        budget: 0,
        priceOnRequest: false,
        skills: "",
        service: "",
      },
    ],
    availability: {
      everyday: true,
      weekends: false,
      remote: true,
    },
    profilePic: "",
    identityCard: { idFront: "", idBack: "" },
    certification: "",
    legalDocs: "",
    others: "",
  });
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [formType, setFormType] = useState("personal");
  const [province, setProvince] = useState<any[]>();
  const [district, setDistrict] = useState<any[]>();
  // const [categories, setCategories] = useState<any[]>();
  // const [skills, setskills] = useState<any[]>();
  const [skillsCategoryAndList, setsskillsCategoryAndList] = useState<any>([]);
  const [showAlert, setShowAlert] = useState(false);
  const [isImageUpload, setIsImageUpload] = useState(false);
  // const[customError, setCustomError] = useState({idFront: false, idBack: false})
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const fieldArrayRef = useRef<{ push: Function; remove: Function } | null>(
    null
  );

  const router = useRouter();
  const params = useLocalSearchParams();
  const auth = FIREBASE_AUTH;
  const db = FIREBASE_STORE;
  const storage = FIREBASE_STORAGE;
  const { editWaddaProfiile } = params;

  const dropdownIcon = (
    <Icon
      source={require("../assets/images/chevronDown.png")}
      tintColor={"white"}
      className="absolute right-1 items-center"
    />
  );

  const togglePasswordVisibility = () => {
    setIsPasswordVisible(!isPasswordVisible);
  };

  const getAppConfigs = async () => {
    setIsLoading(true);
    let province: any[] = [];
    let district: any[] = [];
    let categories: any[] = [];
    let skills: any[] = [];
    let skillsCategoryAndList: any[] = [];
    try {
      const provinceRef = doc(db, "appConfigs", "province");
      const provinceSnap = await getDoc(provinceRef);
      const districtRef = doc(db, "appConfigs", "district");
      const districtSnap = await getDoc(districtRef);
      const categoriesRef = doc(db, "appConfigs", "skillCategory");
      const categoriesSnap = await getDoc(categoriesRef);
      const skillsRef = doc(db, "appConfigs", "skills");
      const skillsSnap = await getDoc(skillsRef);
      const skillsCategoryAndListRef = doc(
        db,
        "appConfigs",
        "SkillListAndCategory"
      );
      const skillsCategoryAndListSnap = await getDoc(skillsCategoryAndListRef);

      if (provinceSnap.exists()) {
        const data = provinceSnap.data();
        Object.entries(data).map(([lable, value]) => {
          let provinceData = {
            label: lable,
            value: value,
          };
          province.push(provinceData);
        });
        setProvince(province);
        setIsLoading(false);
      } else {
        console.log("No such province document!");
        setIsLoading(false);
      }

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

      // if (categoriesSnap.exists()) {
      //   const data = categoriesSnap.data();
      //   Object.entries(data).map(([lable, value]) => {
      //     let categoriesData = {
      //       label: lable,
      //       value: value,
      //     };
      //     categories.push(categoriesData);
      //   });
      //   setCategories(categories);
      //   setIsLoading(false);
      // } else {
      //   console.log("No such categories document!");
      //   setIsLoading(false);
      // }

      // if (skillsSnap.exists()) {
      //   const data = skillsSnap.data();
      //   Object.entries(data).map(([lable, value]) => {
      //     let skillsData = {
      //       label: lable,
      //       value: value,
      //     };
      //     skills.push(skillsData);
      //   });
      //   setskills(skills);
      //   setIsLoading(false);
      // } else {
      //   console.log("No such skills document!");
      //   setIsLoading(false);
      // }
      if (skillsCategoryAndListSnap.exists()) {
        const data = skillsCategoryAndListSnap.data();
        setsskillsCategoryAndList(data);
        setIsLoading(false);
      } else {
        console.log("No such skills document!");
        setIsLoading(false);
      }
    } catch (error) {
      console.error("Error fetching document:", error);
      setIsLoading(false);
    }
    setIsLoading(false);
  };

  const categoryItems =
    Object.keys(skillsCategoryAndList)
      .map((category) => ({
        label: category,
        value: category,
      }))
      .sort((a, b) => a.label.localeCompare(b.label)) || [];

  const serviceItems =
    selectedCategory && skillsCategoryAndList[selectedCategory]
      ? Object.keys(skillsCategoryAndList[selectedCategory])
          .map((service) => ({
            label: service,
            value: service,
          }))
          .sort((a, b) => a.label.localeCompare(b.label))
      : [];

  const handleFormTypeChange: HandleFormTypeChange = async (
    param,
    validateForm,
    setTouched
  ) => {
    if (setTouched) {
      setTouched({
        fullName: true,
        email: true,
        password: true,
        mobileNumber: true,
        address: true,
        province: true,
        district: true,
        description: true,
      });
    }

    if (validateForm) {
      const errors = await validateForm();
      // Check if there are any errors
      if (Object.keys(errors).length === 0) {
        console.log("No validation errors. Proceeding...");
        if (formType === "personal") {
          setFormType("skills");
        } else if (formType === "skills") {
          setFormType("doccuments");
        } else if (param === "skip") {
          setFormType("doccuments");
        }
      } else {
        console.log(errors);
      }
    }
  };

  const confirmAlert = () => {
    setIsLoading(false);
    setShowAlert(false);
    router.push("/user/Profile");
  };

  const handleCreateWadda = async (values: any) => {
    const {
      fullName,
      email,
      password,
      mobileNumber,
      dateOfBirth,
      address,
      province,
      district,
      description,
      skills,
      availability: { everyday, weekends, remote }, // deconstruct availability separately
      profilePic,
      identityCard: { idFront, idBack }, // deconstruct identityCard separately
      certification,
      legalDocs,
      others,
    } = values;

    setIsLoading(true);
    let user;
    if (editWaddaProfiile) {
      setIsLoading(true);
      editWadda(true, values);
    } else {
      try {
        // Create user with email and password
        const response = await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );
        user = response.user;
        console.log("User created: ", user.uid);

        const currentUser = auth.currentUser;

        if (currentUser) {
          sendEmailVerification(currentUser)
            .then(() => {
              console.log("Verification email sent.");
              setShowAlert(true);
            })
            .catch((error) => {
              console.error("Error sending verification email:", error);
              Alert.alert(
                "Error",
                "Failed to send verification email. Please try again later."
              );
              setIsLoading(false);
            });
        } else {
          console.log("No authenticated user found.");
          setIsLoading(false);
        }

        // Save additional user details in Firestore
        await setDoc(doc(db, "wadda", user.uid), {
          fullName,
          email,
          mobileNumber,
          dateOfBirth,
          address,
          province,
          district,
          description,
          skills,
          availability: { everyday, weekends, remote }, // deconstruct availability separately
          profilePic,
          identityCard: { idFront, idBack }, // deconstruct identityCard separately
          certification,
          legalDocs,
          others,
          userID: user.uid,
          createdAt: new Date(),
          isWadda: true,
          isVerified: false,
          isActive: true,
        }).then((response) => {
          console.log("response", response);
        });

        console.log("User details saved to Firestore");

        // Create session by saving user details to AsyncStorage
        // const userDetails = {
        //   uid: user.uid,
        //   fullName: values.fullName,
        //   email: values.email,
        // };

        await AsyncStorage.setItem("loggedInUser", JSON.stringify(user.uid));
        console.log("Wadda details saved in AsyncStorage");
        setIsLoading(false);
      } catch (error: any) {
        if (error.code === "auth/email-already-in-use") {
          alert(
            "This email address is already in use. Please use a different email."
          );
        } else if (error.code === "auth/invalid-email") {
          alert(
            "The email address entered is invalid. Please enter a valid email."
          );
        } else if (error.code === "auth/weak-password") {
          alert("The password is too weak. Please use a stronger password.");
        } else {
          alert("Wadda creation failed: " + error.message);
        }
        console.log("Wadda creation failed: ", error);
        setIsLoading(false);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const editWadda = async (updateWadda?: boolean, values?: any) => {
    setIsLoading(true);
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
          // const { email, mobileNumber, fullName, dateOfBirth, values } =
          //   userData;
          console.log("userData", userData);
          const {
            fullName,
            email,
            password,
            mobileNumber,
            dateOfBirth,
            address,
            province,
            district,
            description,
            skills,
            availability: { everyday, weekends, remote }, // deconstruct availability separately
            profilePic,
            identityCard: { idFront, idBack }, // deconstruct identityCard separately
            certification,
            legalDocs,
            others,
          } = userData;
          userID = uid;
          userName = fullName;
          const stateValues = {
            fullName,
            email,
            password,
            mobileNumber,
            dateOfBirth,
            address,
            province,
            district,
            description,
            skills,
            availability: { everyday, weekends, remote }, // deconstruct availability separately
            profilePic,
            identityCard: { idFront, idBack }, // deconstruct identityCard separately
            certification,
            legalDocs,
            others,
          };

          console.log("values", values);

          setInitialFormData(stateValues);
          // setIsloading(false);
        }
      }

      // if (editSession) {
      //   const { email, mobileNumber, fullName, dateOfBirth, uid } =
      //     JSON.parse(editSession);
      //   userID = uid;
      //   userName = fullName;

      //   // Set initial form data
      //   setInitialFormData({
      //     ...initialFormData,
      //     dateOfBirth: dateOfBirth,
      //     email: email,
      //     mobileNumber: mobileNumber,
      //     fullName: fullName,
      //     password: "",
      //   });
      // }
      setIsLoading(false);
    } catch (error) {
      console.error("Error retrieving user data:", error);
      setIsLoading(false);
      return;
    }

    // Step 2: If updateUser is true, proceed with the update process
    if (updateWadda) {
      setIsLoading(true);
      const {
        fullName,
        email,
        mobileNumber,
        dateOfBirth,
        address,
        province,
        district,
        description,
        skills,
        availability: { everyday, weekends, remote }, // deconstruct availability separately
        profilePic,
        identityCard: { idFront, idBack }, // deconstruct identityCard separately
        certification,
        legalDocs,
        others,
      } = values;
      const updateWaddaForm = {
        fullName,
        email,
        mobileNumber,
        dateOfBirth,
        address,
        province,
        district,
        description,
        skills,
        availability: { everyday, weekends, remote }, // deconstruct availability separately
        profilePic,
        identityCard: { idFront, idBack }, // deconstruct identityCard separately
        certification,
        legalDocs,
        others,
        updatedOn: new Date(),
      };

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
          setShowAlert(true);
          setIsLoading(false);
          return; // Exit the function until the email is verified
        } else {
          // // Step 3: Update the email in Firebase Authentication
          // await updateEmail(currentUser, email);
          // console.log("Email updated in Firebase Authentication.");

          // // Step 4: Send a new email verification to the updated email
          // await sendEmailVerification(currentUser);
          // console.log("Verification email sent to the new email address.");

          // Step 5: Update the Firestore document
          await updateDoc(userDoc, updateWaddaForm);
          console.log("User data updated successfully in Firestore.");
        }

        // Step 6: Update AsyncStorage with the new details
        // const userDetails = {
        //   uid: userID,
        //   fullName,
        //   email,
        //   mobileNumber,
        //   dateOfBirth,
        //   isUser: true,
        // };
        // await AsyncStorage.setItem("loggedInUser", JSON.stringify(userID));

        // Step 7: Notify the user and navigate to profile
        Alert.alert(
          "Success",
          "Account updated successfully. Please verify your new details.",
          [
            {
              text: "OK",
              onPress: () => {
                setIsLoading(false);
                router.push("/user/Profile");
              },
            },
          ]
        );
      } catch (error) {
        console.error("Error updating user data:", error);
        Alert.alert(
          "Error",
          "Failed to update account details. Please try again."
        );
        setIsLoading(false);
      }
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
    setIsImageUpload(true);
    await requestPermission();

    if (type === "capture") {
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 1,
      });

      if (!result.canceled) {
        const imageUri = result.assets[0].uri;

        // Convert URI to Blob
        const response = await fetch(imageUri);
        const blob = await response.blob();

        // Create a storage reference with a unique name (e.g., using current timestamp)
        const storageRef = ref(storage, `images/${Date.now()}-photo.jpg`);

        // Upload the blob to Firebase Storage
        await uploadBytes(storageRef, blob)
          .then(async (snapshot) => {
            console.log("Uploaded image:", snapshot);

            // Get the image download URL
            const downloadURL = await getDownloadURL(snapshot.ref);
            if (name === "idFront") {
              setFieldValue("identityCard.idFront", downloadURL);
            } else if (name === "idBack") {
              setFieldValue("identityCard.idBack", downloadURL);
            }
            setIsImageUpload(false);
          })
          .catch((error: any) => {
            console.error("Image upload failed:", error);
            setIsImageUpload(false);
          });
      }
    } else if (type === "upload") {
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
              if (name === "profilePicture") {
                setFieldValue("profilePic", downloadURL);
              } else if (name === "skillsCertificate") {
                setFieldValue("certification", downloadURL);
              } else if (name === "leagleDoccuments") {
                setFieldValue("legalDocs", downloadURL);
              } else if (name === "others") {
                setFieldValue("others", downloadURL);
              }
              setIsImageUpload(false);
            })
            .catch((error: any) => {
              console.error("Image upload failed:", error);
              setIsImageUpload(false);
            });
        }
      }
    }
    setIsImageUpload(false);
  };

  // const uploadImage = async () => {
  //   if (!image) return;

  //   const formData = new FormData();
  //   formData.append('photo', {
  //     uri: image,
  //     name: 'photo.jpg',
  //     type: 'image/jpeg',
  //   });

  //   // Replace with your upload URL
  //   const response = await fetch('YOUR_UPLOAD_URL', {
  //     method: 'POST',
  //     body: formData,
  //     headers: {
  //       'Content-Type': 'multipart/form-data',
  //     },
  //   });

  //   const responseJson = await response.json();
  //   Alert.alert('Upload Success', JSON.stringify(responseJson));
  // };

  useEffect(() => {
    const handleBackButton = () => {
      if (formType === "skills") {
        setFormType("personal");
      } else if (formType === "doccuments") {
        setFormType("skills");
      } else if (editWaddaProfiile) {
        router.push("/user/Profile");
      } else {
        router.push("/Home");
      }
      return true; // Prevent default behavior (e.g., navigating back in the navigation stack)
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      handleBackButton
    );

    return () => {
      backHandler.remove();
    };
  }, [formType]);

  useEffect(() => {
    getAppConfigs();

    if (editWaddaProfiile) {
      console.log("editWaddaProfiile", editWaddaProfiile);
      editWadda();
    }
  }, []);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1 }}
      keyboardVerticalOffset={0}
    >
      {showAlert && (
        <AlertBox
          show={showAlert}
          title={"Verification Email Sent"}
          message={"Please check your email to verify your account"}
          confirmButtonText={"OK"}
          confirmButtonAction={confirmAlert}
        />
      )}

      <ImageBackground
        source={require("../assets/images/background.png")}
        className="flex-1"
      >
        {isLoading ? (
          <View className="flex-1 justify-center">
            <ActivityIndicator size={"large"} color={"#FF9900"} />
          </View>
        ) : (
          <Formik
            initialValues={{
              ...initialFormData,
              isEmailRequired: !editWaddaProfiile,
              isPasswordRequired: !editWaddaProfiile,
              formType: formType,
            }}
            validationSchema={waddaFormValidationSchema}
            onSubmit={handleCreateWadda}
          >
            {({
              handleChange,
              handleBlur,
              handleSubmit,
              setFieldValue,
              resetForm,
              validateForm,
              setTouched,
              values,
              errors,
              touched,
            }) => (
              <View className="flex-1">
                <ScrollView
                  contentContainerStyle={{ flexGrow: 1 }}
                  keyboardShouldPersistTaps="handled"
                >
                  <View className="flex-1 p-4">
                    <View className="items-center justify-between flex-row">
                      <Text className="uppercase text-xl text-secondary font-bold">
                        {formType === "personal"
                          ? "Be a Wadda"
                          : formType === "skills"
                          ? "Skill Details"
                          : "Doccuments"}
                      </Text>
                      {formType !== "personal" && (
                        <View className="p-1 items-center">
                          <TouchableOpacity className="border p-1 rounded-lg w-16 flex-1 items-center border-primary bg-transparent flex-row">
                            <Icon
                              source={require("../assets/images/reset.png")}
                              tintColor="#FF9900"
                              className="mr-1"
                            />
                            <Text
                              className="capitalize text-primary"
                              onPress={resetForm as any}
                            >
                              reset
                            </Text>
                          </TouchableOpacity>
                        </View>
                      )}
                    </View>
                    {formType === "personal" ? (
                      <View>
                        <View className="mt-5 p-2">
                          {touched.fullName && errors.fullName ? (
                            <Text style={styles.errorText}>
                              {errors.fullName}
                            </Text>
                          ) : (
                            <Text className="uppercase text-xs text-formInputHeader font-medium">
                              Full Name
                            </Text>
                          )}

                          <TextInput
                            className="text-[#0E3E3E] text-xs rounded-lg bg-[#F9F9F9] p-2 mt-2"
                            placeholder="Name"
                            placeholderTextColor="#0E3E3E"
                            onChangeText={handleChange("fullName")}
                            onBlur={handleBlur("fullName")}
                            value={values.fullName}
                          />
                        </View>

                        <View className="mt-1 p-2">
                          {touched.email && errors.email ? (
                            <Text style={styles.errorText}>{errors.email}</Text>
                          ) : (
                            <Text className="uppercase text-xs text-formInputHeader font-medium">
                              Email
                            </Text>
                          )}
                          <TextInput
                            className="text-[#0E3E3E] text-xs rounded-lg bg-[#F9F9F9] p-2 mt-2"
                            placeholder="someone@example.com"
                            placeholderTextColor="#0E3E3E"
                            autoCapitalize="none"
                            onChangeText={handleChange("email")}
                            onBlur={handleBlur("email")}
                            value={values.email}
                            keyboardType="email-address"
                            editable={!editWaddaProfiile}
                          />
                        </View>

                        <View className="mt-1 p-2">
                          {touched.password && errors.password ? (
                            <Text style={styles.errorText}>
                              {errors.password}
                            </Text>
                          ) : (
                            <Text className="uppercase text-xs text-formInputHeader font-medium">
                              Password
                            </Text>
                          )}
                          <View style={{ position: "relative" }}>
                            <TextInput
                              className="text-[#0E3E3E] text-xs rounded-lg bg-[#F9F9F9] p-2 mt-2"
                              placeholder="Password"
                              placeholderTextColor="#0E3E3E"
                              onChangeText={handleChange("password")}
                              onBlur={handleBlur("password")}
                              value={
                                !!editWaddaProfiile
                                  ? "dddddddd"
                                  : values.password
                              }
                              editable={!editWaddaProfiile}
                              secureTextEntry={!isPasswordVisible} // Toggle secureTextEntry based on state
                              style={{ paddingRight: 40 }} // Add padding to the right to make space for the icon
                            />
                            <TouchableOpacity
                              onPress={togglePasswordVisibility}
                              style={{
                                position: "absolute",
                                right: 10,
                                top: "70%",
                                transform: [{ translateY: -12 }],
                              }}
                            >
                              <FeatherIcon
                                name={isPasswordVisible ? "eye" : "eye-off"}
                                size={15}
                                color="#0E3E3E"
                              />
                            </TouchableOpacity>
                          </View>
                        </View>

                        <View className="mt-1 p-2">
                          {touched.mobileNumber && errors.mobileNumber ? (
                            <Text style={styles.errorText}>
                              {errors.mobileNumber}
                            </Text>
                          ) : (
                            <Text className="uppercase text-xs text-formInputHeader font-medium">
                              Mobile Number
                            </Text>
                          )}
                          <TextInput
                            className="text-[#0E3E3E] text-xs rounded-lg bg-[#F9F9F9] p-2 mt-2"
                            placeholder="+94 12 345 6789"
                            placeholderTextColor="#0E3E3E"
                            onChangeText={(text) => {
                              // Check if input starts with +94; if not, prepend +94
                              if (!text.startsWith("+94")) {
                                setFieldValue("mobileNumber", `+94${text}`);
                              } else {
                                setFieldValue("mobileNumber", text);
                              }
                            }}
                            onBlur={handleBlur("mobileNumber")}
                            value={values.mobileNumber}
                            maxLength={13}
                            keyboardType="phone-pad"
                          />
                        </View>

                        <View className="mt-1 p-2">
                          {touched.dateOfBirth && errors.dateOfBirth ? (
                            <Text style={styles.errorText}>
                              {errors.dateOfBirth}
                            </Text>
                          ) : (
                            <Text className="uppercase text-xs text-formInputHeader font-medium">
                              Date of birth
                            </Text>
                          )}
                          <TextInput
                            className="text-[#0E3E3E] text-xs rounded-lg bg-[#F9F9F9] p-2 mt-2"
                            placeholder="DD / MM / YYYY"
                            placeholderTextColor="#0E3E3E"
                            keyboardType="numeric" // ensures only numeric input
                            maxLength={10} // DD/MM/YYYY is 10 characters long
                            onChangeText={(text) => {
                              // Automatically add slashes
                              let formattedText = text.replace(/\D/g, ""); // Remove non-numeric characters
                              if (
                                formattedText.length >= 3 &&
                                formattedText.length <= 4
                              ) {
                                formattedText = `${formattedText.slice(
                                  0,
                                  2
                                )}/${formattedText.slice(2)}`;
                              } else if (formattedText.length >= 5) {
                                formattedText = `${formattedText.slice(
                                  0,
                                  2
                                )}/${formattedText.slice(
                                  2,
                                  4
                                )}/${formattedText.slice(4)}`;
                              }
                              handleChange("dateOfBirth")(formattedText); // Set the formatted value
                            }}
                            onBlur={handleBlur("dateOfBirth")}
                            value={values.dateOfBirth}
                          />
                        </View>
                        <View className="mt-1 p-2">
                          {touched.address && errors.address ? (
                            <Text style={styles.errorText}>
                              {errors.address}
                            </Text>
                          ) : (
                            <Text className="uppercase text-xs text-formInputHeader font-medium">
                              Address
                            </Text>
                          )}
                          <View className="flex-1 justify-between flex-row mt-2">
                            <View className="w-[60%] p-1 pl-0">
                              <TextInput
                                className="text-[#0E3E3E] text-xs rounded-lg bg-[#F9F9F9] p-2 h-full"
                                placeholder="Address"
                                placeholderTextColor="#0E3E3E"
                                onChangeText={handleChange("address")}
                                onBlur={handleBlur("address")}
                                value={values.address}
                              />
                            </View>
                            <View className="flex-1 justify-center items-center flex-column p-1">
                              <Picker
                                placeholder="Province"
                                placeholderTextColor={"white"}
                                value={values.province}
                                enableModalBlur={false}
                                onChange={
                                  (value: any) =>
                                    setFieldValue("province", value)
                                  // console.log("value", typeof value)
                                }
                                topBarProps={{ title: "Select Province" }}
                                trailingAccessory={dropdownIcon}
                                style={styles.picker}
                                className={`${
                                  touched.province &&
                                  errors.province &&
                                  "border border-[red] border-2"
                                }`}
                                items={province}
                              ></Picker>
                              <Picker
                                placeholder="District"
                                placeholderTextColor={"white"}
                                value={values.district}
                                enableModalBlur={false}
                                onChange={(value: any) =>
                                  setFieldValue("district", value)
                                }
                                topBarProps={{ title: "Select District" }}
                                trailingAccessory={dropdownIcon}
                                style={{ ...styles.picker, marginTop: 4 }}
                                className={`${
                                  touched.district &&
                                  errors.district &&
                                  "border border-[red] border-2"
                                }`}
                                items={district}
                              ></Picker>
                            </View>
                          </View>
                        </View>
                        <View className="mt-1 p-2">
                          {touched.description && errors.description ? (
                            <Text style={styles.errorText}>
                              {errors.description}
                            </Text>
                          ) : (
                            <Text className="uppercase text-xs text-formInputHeader font-medium">
                              Description
                            </Text>
                          )}
                          <TextInput
                            className="text-[#0E3E3E] text-xs rounded-lg bg-[#F9F9F9] p-2 mt-2 h-16"
                            placeholder="Description"
                            placeholderTextColor="#0E3E3E"
                            onChangeText={handleChange("description")}
                            onBlur={handleBlur("description")}
                            value={values.description}
                          />
                        </View>
                      </View>
                    ) : formType === "skills" ? (
                      // <View>
                      //   <View className="mt-5 p-2">
                      //     <Text className="uppercase text-xs text-formInputHeader font-medium">
                      //       Category
                      //     </Text>
                      //     <Picker
                      //       placeholder="CATEGORY"
                      //       placeholderTextColor={"#B8B5B5"}
                      //       value={values.skills.category}
                      //       enableModalBlur={false}
                      //       onChange={(value: any) =>
                      //         setFieldValue("category", value)
                      //       }
                      //       topBarProps={{ title: "Select Category" }}
                      //       className="border border-[#B8B5B5] rounded-sm mt-2 pl-2 text-center text-[#B8B5B5]"
                      //       items={items}
                      //     ></Picker>
                      //   </View>

                      //   <View className="mt-1 p-2">
                      //     <Text className="uppercase text-xs text-formInputHeader font-medium">
                      //       Skills
                      //     </Text>
                      //     <Picker
                      //       placeholder="SKILLS"
                      //       placeholderTextColor={"#B8B5B5"}
                      //       value={values.skills}
                      //       enableModalBlur={false}
                      //       onChange={(value: any) =>
                      //         setFieldValue("skills", value)
                      //       }
                      //       topBarProps={{ title: "Select Category" }}
                      //       className="border border-[#B8B5B5] rounded-sm mt-2 pl-2 text-center text-[#B8B5B5]"
                      //       items={items}
                      //       // mode={Picker.modes.MULTI}
                      //     ></Picker>
                      //   </View>

                      //   <View className="mt-1 p-2">
                      //     <Text className="uppercase text-xs text-formInputHeader font-medium">
                      //       Distance
                      //     </Text>
                      //     <View className="flex-1 flex-row justify-between mt-2">
                      //       <Text className="text-xs">0 km</Text>
                      //       <Text className="text-xs">
                      //         {values.distance} km
                      //       </Text>
                      //     </View>
                      //     <Slider
                      //       value={values.distance}
                      //       onValueChange={(value: any) =>
                      //         setFieldValue("distance", value)
                      //       }
                      //       minimumValue={0}
                      //       maximumValue={100}
                      //       step={1}
                      //       thumbTintColor="white" // Knob color
                      //       minimumTrackTintColor="#FF9900" // Slider track color
                      //       style={styles.slider}
                      //       thumbStyle={styles.thumb} // Knob style
                      //     />
                      //   </View>

                      //   <View className="mt-1 p-2">
                      //     <Text className="uppercase text-xs text-formInputHeader font-medium">
                      //       Budget
                      //     </Text>
                      //     <View className="flex-1 flex-row justify-between mt-2">
                      //       <Text className="text-xs uppercase">lkr 0</Text>
                      //       <Text className="text-xs uppercase">
                      //         lkr {formatToCurrency(values.budget)}
                      //       </Text>
                      //     </View>
                      //     <Slider
                      //       value={values.budget}
                      //       onValueChange={(value: any) =>
                      //         setFieldValue("budget", value)
                      //       }
                      //       minimumValue={0}
                      //       maximumValue={100000}
                      //       step={1}
                      //       thumbTintColor="white" // Knob color
                      //       minimumTrackTintColor="#FF9900" // Slider track color
                      //       style={styles.slider}
                      //       thumbStyle={styles.thumb} // Knob style
                      //     />
                      //   </View>

                      //   <View className="mt-1 p-2">
                      //     <View className="flex-1 items-center flex-row">
                      //       <Text className="uppercase text-xs text-formInputHeader font-medium p-1">
                      //         Price on request
                      //       </Text>
                      //       <Switch
                      //         value={values.priceOnRequest}
                      //         onColor={"#FF9900"}
                      //         offColor={"#B8B5B5"}
                      //         width={45}
                      //         height={20}
                      //         thumbSize={15}
                      //         className="ml-2"
                      //         onValueChange={
                      //           (value: any) =>
                      //             // setInitialFormData({
                      //             //   ...initialFormData,
                      //             //   priceOnRequest:
                      //             //     !initialFormData.priceOnRequest,
                      //             // })
                      //             setFieldValue("priceOnRequest", value)
                      //           // console.log("value", !value)
                      //         }
                      //       />
                      //     </View>
                      //   </View>

                      //   <View className="mt-1 p-2">
                      //     <Text className="uppercase text-xs text-formInputHeader font-medium">
                      //       Availability
                      //     </Text>
                      //     <View className="flex-1 items-center flex-row mt-2 p-1">
                      //       <TouchableOpacity
                      //         className={`border ${
                      //           values.availability.everyday
                      //             ? "border-primary bg-orange-100"
                      //             : "border-[#B8B5B5] bg-white"
                      //         }  p-1 w-20 items-center rounded-sm`}
                      //         // onPress={() =>
                      //         //   setInitialFormData({
                      //         //     ...initialFormData,
                      //         //     availability: {
                      //         //       ...initialFormData.availability,
                      //         //       everyday:
                      //         //         !initialFormData.availability.everyday,
                      //         //     },
                      //         //   })
                      //         // }
                      //         onPress={() => {
                      //           const newValue = !values.availability.everyday; // Toggle the value
                      //           setFieldValue(
                      //             "availability.everyday",
                      //             newValue
                      //           ); // Update using Formik
                      //         }}
                      //       >
                      //         <Text
                      //           className={`${
                      //             values.availability.everyday
                      //               ? "text-primary"
                      //               : "text-[#B8B5B5]"
                      //           } capitalize text-sm`}
                      //         >
                      //           Every day
                      //         </Text>
                      //       </TouchableOpacity>
                      //       <TouchableOpacity
                      //         className={`border ${
                      //           values.availability.weekends
                      //             ? "border-primary bg-orange-100"
                      //             : "border-[#B8B5B5] bg-white"
                      //         } w-30 p-1 items-center rounded-sm mx-2`}
                      //         // onPress={() =>
                      //         //   setInitialFormData({
                      //         //     ...initialFormData,
                      //         //     availability: {
                      //         //       ...initialFormData.availability,
                      //         //       weekends:
                      //         //         !initialFormData.availability.weekends,
                      //         //     },
                      //         //   })
                      //         // }
                      //         onPress={() => {
                      //           const newValue = !values.availability.weekends; // Toggle the value
                      //           setFieldValue(
                      //             "availability.weekends",
                      //             newValue
                      //           ); // Update using Formik
                      //         }}
                      //       >
                      //         <Text
                      //           className={`${
                      //             values.availability.weekends
                      //               ? "text-primary"
                      //               : "text-[#B8B5B5]"
                      //           } capitalize text-sm`}
                      //         >
                      //           Weekend only
                      //         </Text>
                      //       </TouchableOpacity>
                      //       <TouchableOpacity
                      //         className={`border ${
                      //           values.availability.remote
                      //             ? "border-primary bg-orange-100"
                      //             : "border-[#B8B5B5] bg-white"
                      //         } w-30 p-1 items-center rounded-sm`}
                      //         // onPress={() =>
                      //         //   setInitialFormData({
                      //         //     ...initialFormData,
                      //         //     availability: {
                      //         //       ...initialFormData.availability,
                      //         //       remote:
                      //         //         !initialFormData.availability.remote,
                      //         //     },
                      //         //   })
                      //         // }
                      //         onPress={() => {
                      //           const newValue = !values.availability.remote; // Toggle the value
                      //           setFieldValue("availability.remote", newValue); // Update using Formik
                      //         }}
                      //       >
                      //         <Text
                      //           className={`${
                      //             values.availability.remote
                      //               ? "text-primary"
                      //               : "text-[#B8B5B5]"
                      //           } capitalize text-sm`}
                      //         >
                      //           Work Remotely
                      //         </Text>
                      //       </TouchableOpacity>
                      //     </View>
                      //   </View>
                      // </View>
                      <View>
                        <FieldArray name="skills">
                          {({ push, remove }) => {
                            fieldArrayRef.current = { push, remove };
                            return (
                              <View>
                                {values.skills.map((skill, index) => (
                                  <View key={index} className="mt-5 p-2">
                                    <Text className="uppercase text-xs text-formInputHeader font-medium">
                                      Category
                                    </Text>
                                    <Picker
                                      placeholder="CATEGORY"
                                      placeholderTextColor={"#B8B5B5"}
                                      value={values.skills[index].category} // Access the correct skill by index
                                      enableModalBlur={false}
                                      // onChange={(value: any) => {
                                      //   const updatedSkills = [
                                      //     ...values.skills,
                                      //   ];
                                      //   updatedSkills[index].category = value; // Set the category for the correct skill
                                      //   setFieldValue("skills", updatedSkills); // Update the skills array
                                      // }}
                                      onChange={(value: any) => {
                                        const updatedSkills = [
                                          ...values.skills,
                                        ];
                                        updatedSkills[index].category = value; // Set the selected category
                                        updatedSkills[index].service = ""; // Reset service selection
                                        setFieldValue("skills", updatedSkills); // Update the skills array
                                        setSelectedCategory(value); // Update the selected category
                                      }}
                                      topBarProps={{ title: "Select Category" }}
                                      className="border border-[#B8B5B5] rounded-sm mt-2 pl-2 text-center text-[#B8B5B5]"
                                      items={categoryItems} // Provide your items here
                                    />

                                    <View className="mt-2">
                                      <Text className="uppercase text-xs text-formInputHeader font-medium">
                                        Skills
                                      </Text>
                                      <Picker
                                        placeholder="SKILLS"
                                        placeholderTextColor={"#B8B5B5"}
                                        value={values.skills[index].service} // Access the correct skill by index
                                        enableModalBlur={false}
                                        // onChange={(value: any) =>
                                        //   setFieldValue(
                                        //     `skills[${index}].skills`,
                                        //     value
                                        //   )
                                        // }
                                        onChange={(value: any) => {
                                          const updatedSkills = [
                                            ...values.skills,
                                          ];
                                          updatedSkills[index].service = value; // Set the selected service
                                          setFieldValue(
                                            "skills",
                                            updatedSkills
                                          ); // Update the skills array
                                        }}
                                        topBarProps={{
                                          title: "Select Category",
                                        }}
                                        className="border border-[#B8B5B5] rounded-sm mt-2 pl-2 text-center text-[#B8B5B5]"
                                        items={serviceItems} // Provide your items here
                                      />
                                    </View>

                                    <View className="mt-1 p-2">
                                      <Text className="uppercase text-xs text-formInputHeader font-medium">
                                        Distance
                                      </Text>
                                      <View className="flex-1 flex-row justify-between mt-2">
                                        <Text className="text-xs">0 km</Text>
                                        <Text className="text-xs">
                                          {values.skills[index].distance} km
                                        </Text>
                                      </View>
                                      <Slider
                                        value={values.skills[index].distance}
                                        onValueChange={(value: any) =>
                                          setFieldValue(
                                            `skills[${index}].distance`,
                                            value
                                          )
                                        }
                                        minimumValue={0}
                                        maximumValue={100}
                                        step={1}
                                        thumbTintColor="white" // Knob color
                                        minimumTrackTintColor="#FF9900" // Slider track color
                                        style={styles.slider}
                                        thumbStyle={styles.thumb} // Knob style
                                      />
                                    </View>

                                    <View className="mt-1 p-2">
                                      <Text className="uppercase text-xs text-formInputHeader font-medium">
                                        Budget
                                      </Text>
                                      <View className="flex-1 flex-row justify-between mt-2">
                                        <Text className="text-xs uppercase">
                                          LKR 0
                                        </Text>
                                        <Text className="text-xs uppercase">
                                          LKR{" "}
                                          {formatToCurrency(
                                            values.skills[index].budget
                                          )}
                                        </Text>
                                      </View>
                                      <Slider
                                        value={values.skills[index].budget}
                                        onValueChange={(value: any) =>
                                          setFieldValue(
                                            `skills[${index}].budget`,
                                            value
                                          )
                                        }
                                        minimumValue={0}
                                        maximumValue={100000}
                                        step={1}
                                        thumbTintColor="white" // Knob color
                                        minimumTrackTintColor="#FF9900" // Slider track color
                                        style={styles.slider}
                                        thumbStyle={styles.thumb} // Knob style
                                      />
                                    </View>

                                    <View className="mt-1 p-2">
                                      <View className="flex-1 items-center flex-row">
                                        <Text className="uppercase text-xs text-formInputHeader font-medium p-1">
                                          Price on request
                                        </Text>
                                        <Switch
                                          value={
                                            values.skills[index].priceOnRequest
                                          }
                                          onColor={"#FF9900"}
                                          offColor={"#B8B5B5"}
                                          width={45}
                                          height={20}
                                          thumbSize={15}
                                          className="ml-2"
                                          onValueChange={(value: any) =>
                                            setFieldValue(
                                              `skills[${index}].priceOnRequest`,
                                              value
                                            )
                                          }
                                        />
                                      </View>
                                    </View>

                                    {/* Button to remove a skill */}
                                    {/* {values.skills.length > 1 && (
                                    <Button
                                      title="Remove Skill"
                                      onPress={() => remove(index)}
                                    />
                                  )} */}
                                  </View>
                                ))}

                                {/* Button to add a new skill */}
                                {/* <Button
                                title="Add Skill"
                                onPress={() =>
                                  push({
                                    category: "",
                                    distance: 0,
                                    budget: 0,
                                    priceOnRequest: false,
                                  })
                                }
                              /> */}
                                <View className="mt-1 p-2 h-20">
                                  <Text className="uppercase text-xs text-formInputHeader font-medium">
                                    Availability
                                  </Text>
                                  <View className="flex-1 items-center flex-row mt-2 p-1">
                                    <TouchableOpacity
                                      className={`border ${
                                        values.availability.everyday
                                          ? "border-primary bg-orange-100"
                                          : "border-[#B8B5B5] bg-white"
                                      }  p-1 w-20 items-center rounded-sm`}
                                      // onPress={() =>
                                      //   setInitialFormData({
                                      //     ...initialFormData,
                                      //     availability: {
                                      //       ...initialFormData.availability,
                                      //       everyday:
                                      //         !initialFormData.availability.everyday,
                                      //     },
                                      //   })
                                      // }
                                      onPress={() => {
                                        const newValue =
                                          !values.availability.everyday; // Toggle the value
                                        setFieldValue(
                                          "availability.everyday",
                                          newValue
                                        ); // Update using Formik
                                      }}
                                    >
                                      <Text
                                        className={`${
                                          values.availability.everyday
                                            ? "text-primary"
                                            : "text-[#B8B5B5]"
                                        } capitalize text-sm`}
                                      >
                                        Every day
                                      </Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                      className={`border ${
                                        values.availability.weekends
                                          ? "border-primary bg-orange-100"
                                          : "border-[#B8B5B5] bg-white"
                                      } w-30 p-1 items-center rounded-sm mx-2`}
                                      // onPress={() =>
                                      //   setInitialFormData({
                                      //     ...initialFormData,
                                      //     availability: {
                                      //       ...initialFormData.availability,
                                      //       weekends:
                                      //         !initialFormData.availability.weekends,
                                      //     },
                                      //   })
                                      // }
                                      onPress={() => {
                                        const newValue =
                                          !values.availability.weekends; // Toggle the value
                                        setFieldValue(
                                          "availability.weekends",
                                          newValue
                                        ); // Update using Formik
                                      }}
                                    >
                                      <Text
                                        className={`${
                                          values.availability.weekends
                                            ? "text-primary"
                                            : "text-[#B8B5B5]"
                                        } capitalize text-sm`}
                                      >
                                        Weekend only
                                      </Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                      className={`border ${
                                        values.availability.remote
                                          ? "border-primary bg-orange-100"
                                          : "border-[#B8B5B5] bg-white"
                                      } w-30 p-1 items-center rounded-sm`}
                                      // onPress={() =>
                                      //   setInitialFormData({
                                      //     ...initialFormData,
                                      //     availability: {
                                      //       ...initialFormData.availability,
                                      //       remote:
                                      //         !initialFormData.availability.remote,
                                      //     },
                                      //   })
                                      // }
                                      onPress={() => {
                                        const newValue =
                                          !values.availability.remote; // Toggle the value
                                        setFieldValue(
                                          "availability.remote",
                                          newValue
                                        ); // Update using Formik
                                      }}
                                    >
                                      <Text
                                        className={`${
                                          values.availability.remote
                                            ? "text-primary"
                                            : "text-[#B8B5B5]"
                                        } capitalize text-sm`}
                                      >
                                        Work Remotely
                                      </Text>
                                    </TouchableOpacity>
                                  </View>
                                </View>
                              </View>
                            );
                          }}
                        </FieldArray>
                      </View>
                    ) : isImageUpload ? (
                      <View>
                        <ActivityIndicator size={"large"} color={"#FF9900"} />
                      </View>
                    ) : (
                      <View className="mt-5 p-6">
                        <TouchableOpacity
                          className={`rounded-lg bg-[#F9F9F9] p-2 flex-1 justify-between flex-row ${
                            values.profilePic ? "border border-green-500" : ""
                          }`}
                          onPress={() =>
                            captureImage(
                              "upload",
                              "profilePicture",
                              setFieldValue
                            )
                          }
                        >
                          <Text className="text-sm capitalize text-secondary">
                            Profile picture
                          </Text>
                          <Image
                            source={require("../assets/images/imageIcon.png")}
                            className="h-5 w-5"
                          />
                          {/* {image && (
                            <Image
                              source={{ uri: image }}
                              style={styles.image}
                            />
                          )} */}
                        </TouchableOpacity>
                        <TouchableOpacity
                          className={`rounded-lg bg-[#F9F9F9] p-2 mt-5 flex-1 justify-between flex-row ${
                            values.identityCard.idFront
                              ? "border border-green-500"
                              : "border border-red-500"
                          }`}
                          onPress={() =>
                            captureImage("capture", "idFront", setFieldValue)
                          }
                        >
                          <Text className="text-sm text-secondary">
                            ID Picture Front
                          </Text>
                          <Image
                            source={require("../assets/images/imageIcon.png")}
                            className="h-5 w-5"
                          />
                        </TouchableOpacity>
                        <TouchableOpacity
                          className={`rounded-lg bg-[#F9F9F9] p-2 mt-5 flex-1 justify-between flex-row ${
                            values.identityCard.idBack
                              ? "border border-green-500"
                              : "border border-red-500"
                          }`}
                          onPress={() =>
                            captureImage("capture", "idBack", setFieldValue)
                          }
                        >
                          <Text className="text-sm text-secondary">
                            ID Picture Back
                          </Text>
                          <Image
                            source={require("../assets/images/imageIcon.png")}
                            className="h-5 w-5"
                          />
                        </TouchableOpacity>
                        <TouchableOpacity
                          className={`rounded-lg bg-[#F9F9F9] p-2 mt-5 flex-1 justify-between flex-row ${
                            values.certification
                              ? "border border-green-500"
                              : ""
                          }`}
                          onPress={() =>
                            captureImage(
                              "upload",
                              "skillsCertificate",
                              setFieldValue
                            )
                          }
                        >
                          <Text className="text-sm text-secondary capitalize">
                            Skills certfication / service letter
                          </Text>
                          <Image
                            source={require("../assets/images/addIcon.png")}
                            className="h-5 w-5"
                          />
                        </TouchableOpacity>
                        <TouchableOpacity
                          className={`rounded-lg bg-[#F9F9F9] p-2 mt-5 flex-1 justify-between flex-row ${
                            values.legalDocs ? "border border-green-500" : ""
                          }`}
                          onPress={() =>
                            captureImage(
                              "upload",
                              "leagleDoccuments",
                              setFieldValue
                            )
                          }
                        >
                          <Text className="text-sm text-secondary capitalize">
                            Leagle
                          </Text>
                          <Image
                            source={require("../assets/images/addIcon.png")}
                            className="h-5 w-5"
                          />
                        </TouchableOpacity>
                        <TouchableOpacity
                          className={`rounded-lg bg-[#F9F9F9] p-2 mt-5 flex-1 justify-between flex-row ${
                            values.others ? "border border-green-500" : ""
                          }`}
                          onPress={() =>
                            captureImage("upload", "others", setFieldValue)
                          }
                        >
                          <Text className="text-sm text-secondary capitalize">
                            Others
                          </Text>
                          <Image
                            source={require("../assets/images/addIcon.png")}
                            className="h-5 w-5"
                          />
                        </TouchableOpacity>
                      </View>
                    )}

                    <View
                      className={`${
                        formType === "personal"
                          ? "mt-10"
                          : // :   "h-[25%] absolute bottom-0 right-0 left-0"
                          formType === "skills"
                          ? "mt-[50%] p-1"
                          : "h-[25%] absolute bottom-0 right-0 left-0"
                      } flex justify-center items-center`}
                    >
                      {formType === "doccuments" && (
                        <View className="w-[55%]">
                          <Text className="text-[10px] text-center text-[#4B4544] uppercase">
                            By providing your details,
                            <Text className="font-bold uppercase">
                              {" "}
                              you agree to the User Agreement, Privacy Policy,
                            </Text>{" "}
                            and{" "}
                            <Text className="font-bold uppercase">
                              Cookie Policy.
                            </Text>
                          </Text>
                        </View>
                      )}
                      {formType === "skills" && (
                        <TouchableOpacity
                          // onPress={handleSubmit as any}
                          // onPress={handleFormTypeChange}
                          className={`w-3/5 h-9 justify-center items-center rounded-lg ${
                            values.skills.length >= 3
                              ? "bg-[#A9A9A9]"
                              : "bg-[#D6D6D6]"
                          }`}
                          onPress={() => {
                            if (values.skills.length <= 3) {
                              fieldArrayRef.current?.push({
                                category: "",
                                distance: 0,
                                budget: 0,
                                priceOnRequest: false,
                                skills: "",
                              });
                            }
                          }}
                          disabled={values.skills.length >= 3}
                        >
                          <Text className="text-secondary text-base font-bold text-sm uppercase">
                            Add more skills
                          </Text>
                        </TouchableOpacity>
                      )}

                      <TouchableOpacity
                        // onPress={handleSubmit as any}
                        onPress={() =>
                          formType !== "doccuments"
                            ? handleFormTypeChange("", validateForm, setTouched)
                            : handleSubmit()
                        }
                        className={`w-3/5 h-9 bg-[#FF9900] justify-center items-center rounded-lg my-2 ${
                          isImageUpload ? "bg-orange-600" : ""
                        }`}
                        disabled={isImageUpload}
                      >
                        <Text className="text-white text-base font-bold text-sm uppercase">
                          {formType !== "doccuments" ? "Next" : "Be a wadda"}
                        </Text>
                      </TouchableOpacity>
                      {formType === "skills" && (
                        <View className="items-center">
                          <TouchableOpacity
                            // onPress={handleSubmit as any}
                            onPress={() => handleFormTypeChange("skip")}
                            className="w-36 p-1 bg-orange-200 border-primary border justify-center items-center rounded-lg"
                          >
                            <Text className="text-primary text-base font-bold text-sm uppercase">
                              Skip
                            </Text>
                          </TouchableOpacity>

                          <Text className="mt-2 text-secondary uppercase text-[9px]">
                            Your preference can be changes later
                          </Text>
                        </View>
                      )}

                      {formType === "doccuments" && (
                        <View className="w-2/5">
                          <Text className="text-[10px] text-center text-[#093030] font-light uppercase">
                            Your preference can be changed later on in the
                            setting section
                          </Text>
                        </View>
                      )}
                    </View>
                  </View>
                </ScrollView>
              </View>
            )}
          </Formik>
        )}
      </ImageBackground>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  errorText: {
    color: "red",
    fontSize: 12,
  },
  picker: {
    backgroundColor: "#FF9900",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: "#FFF",
    width: 130,
  },
  slider: {
    width: "100%",
    height: 40,
  },
  thumb: {
    width: 15,
    height: 15,
    borderColor: "#FF9900",
    borderWidth: 1,
    // backgroundColor: "red", // Knob background color
    // borderRadius: 10,
  },
  image: {
    width: 200,
    height: 200,
  },
});
