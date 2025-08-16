import { AlertBox } from "@/components/navigation/AlertBox";
import { FIREBASE_AUTH, FIREBASE_STORE } from "@/FirebaseConfig";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  createUserWithEmailAndPassword,
  // updateEmail,
  getAuth,
  sendEmailVerification,
} from "firebase/auth";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { Formik } from "formik";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  BackHandler,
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
import Icon from "react-native-vector-icons/Feather";
import * as Yup from "yup"; // For validation

export default function UserSignup() {
  const [isLoading, setIsloading] = useState<boolean | null>(false);
  const [initialFormData, setInitialFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    mobileNumber: "",
    dateOfBirth: "",
  });
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [showAlert, setShowAlert] = useState(false);

  const router = useRouter();
  const params = useLocalSearchParams();

  const auth = FIREBASE_AUTH;
  const db = FIREBASE_STORE;
  const { editUserProfile } = params;

  // Validation schema for form fields using Yup
  const validationSchema = Yup.object().shape({
    fullName: Yup.string().required("Full Name is required"),

    // Conditional email validation based on a certain condition
    email: Yup.string().when("isEmailRequired", {
      is: (isEmailRequired: boolean) => isEmailRequired === true, // Define the condition function properly
      then: (schema) =>
        schema.email("Invalid email address").required("Email is required"),
      otherwise: (schema) =>
        schema.email("Invalid email address").notRequired(), // Ensure this is valid when email is not required
    }),

    // Conditional password validation
    password: Yup.string().when("isPasswordRequired", {
      is: (isPasswordRequired: boolean) => isPasswordRequired === true, // Define the condition function properly
      then: (schema) =>
        schema
          .min(8, "Password must contain at least 8 characters")
          .required("Password is required"),
      otherwise: (schema) => schema.notRequired(), // If the condition is false, password is not required
    }),

    mobileNumber: Yup.string()
      .min(10, "Phone number must be at least 10 characters")
      .required("Mobile number is required"),

    // You can add more fields if needed
  });

  const togglePasswordVisibility = () => {
    setIsPasswordVisible(!isPasswordVisible);
  };

  const confirmAlert = () => {
    setShowAlert(false);
    router.push("/user/Profile");
  };

  const handleNext = async (values: any) => {
    const { fullName, email, password, mobileNumber, dateOfBirth } = values;
    setIsloading(true);
    let user: any;
    if (editUserProfile) {
      setIsloading(true);
      editUser(true, values);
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
              // Alert.alert(
              //   "Verification Email Sent",
              //   "Please check your email to verify your account."
              // );
              setShowAlert(true);
            })
            .catch((error) => {
              console.error("Error sending verification email:", error);
              Alert.alert(
                "Error",
                "Failed to send verification email. Please try again later."
              );
            });
        } else {
          console.log("No authenticated user found.");
        }

        // Save additional user details in Firestore
        await setDoc(doc(db, "users", user.uid), {
          userID: user.uid,
          fullName,
          email,
          mobileNumber,
          dateOfBirth,
          createdAt: new Date(), // Optional: store account creation timestamp
          isUser: true,
        });

        console.log("User details saved to Firestore");

        // Create session by saving user details to AsyncStorage
        // const userDetails = {
        //   uid: user.uid,
        //   fullName,
        //   email,
        //   mobileNumber,
        //   dateOfBirth,
        //   isUser: true,
        // };

        await AsyncStorage.setItem("loggedInUser", JSON.stringify(user.uid));
        console.log("User details saved in AsyncStorage");
      } catch (error: any) {
        alert("User creation failed: " + error.message);
        console.log("User creation failed: ", error);
      } finally {
        setIsloading(false);
      }
    }
  };

  // const getSignupData = async () => {
  //   try {
  //     const session = await AsyncStorage.getItem("userSignUp");
  //     console.log("session", session);
  //     if (session) {
  //       const { email, password } = JSON.parse(session);
  //       setInitialFormData({
  //         ...initialFormData,
  //         email: email,
  //         password: password,
  //       });
  //     }
  //   } catch (error) {
  //     console.error("Error retreiving user data:", error);
  //   }
  // };

  const editUser = async (updateUser?: boolean, values?: any) => {
    setIsloading(true);
    let userID;
    let userName;

    try {
      // Step 1: Retrieve session data from AsyncStorage
      const editSession = await AsyncStorage.getItem("loggedInUser");

      if (editSession) {
        const uid = JSON.parse(editSession);
        const userRef = doc(db, "users", uid);
        const userSnap = await getDoc(userRef);

        if (userSnap.exists()) {
          const userData = userSnap.data();
          const { email, mobileNumber, fullName, dateOfBirth } = userData;
          userID = uid;
          userName = fullName;

          setInitialFormData({
            ...initialFormData,
            dateOfBirth: dateOfBirth,
            email: email,
            mobileNumber: mobileNumber,
            fullName: fullName,
            password: "",
          });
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
      setIsloading(false);
    } catch (error) {
      console.error("Error retrieving user data:", error);
      setIsloading(false);
      return;
    }

    // Step 2: If updateUser is true, proceed with the update process
    if (updateUser) {
      setIsloading(true);
      const { fullName, email, mobileNumber, dateOfBirth } = values;
      const updateUserForm = {
        fullName,
        email,
        mobileNumber,
        dateOfBirth,
        updatedOn: new Date(),
        isUser: true,
      };

      try {
        const userDoc = doc(db, "users", userID);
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
          setIsloading(false);
          return; // Exit the function until the email is verified
        } else {
          // // Step 3: Update the email in Firebase Authentication
          // await updateEmail(currentUser, email);
          // console.log("Email updated in Firebase Authentication.");

          // // Step 4: Send a new email verification to the updated email
          // await sendEmailVerification(currentUser);
          // console.log("Verification email sent to the new email address.");

          // Step 5: Update the Firestore document
          await updateDoc(userDoc, updateUserForm);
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
                setIsloading(false);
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
        setIsloading(false);
      }
    }
  };

  useEffect(() => {
    // getSignupData();
    if (editUserProfile) {
      editUser();
    }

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
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1 }}
      keyboardVerticalOffset={0}
    >
      <ImageBackground
        source={require("../assets/images/background.png")}
        className="flex-1"
      >
        {showAlert && (
          <AlertBox
            show={showAlert}
            title="Verification Email Sent"
            message="Please check your email to verify your account"
            confirmButtonText="ok"
            confirmButtonAction={confirmAlert}
          />
        )}
        {isLoading ? (
          <View className="flex-1 justify-center">
            <ActivityIndicator size={"large"} color={"#FF9900"} />
          </View>
        ) : (
          <Formik
            initialValues={{
              ...initialFormData,
              isEmailRequired: !editUserProfile,
              isPasswordRequired: !editUserProfile,
            }}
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
              <View className="flex-1">
                <ScrollView
                  contentContainerStyle={{ flexGrow: 1 }}
                  keyboardShouldPersistTaps="handled"
                >
                  <View className="flex-1 p-4">
                    <Text className="uppercase text-xl text-secondary font-bold">
                      Profile
                    </Text>

                    <View className="mt-5 p-2">
                      {touched.fullName && errors.fullName ? (
                        <Text style={styles.errorText}>{errors.fullName}</Text>
                      ) : (
                        <Text className="uppercase text-xs text-formInputHeader font-medium">
                          Full Name
                        </Text>
                      )}

                      <TextInput
                        className="text-[#0E3E3E] text-xs rounded-lg bg-[#F9F9F9] p-2 mt-2"
                        placeholder="Full Name"
                        placeholderTextColor="#0E3E3E"
                        onChangeText={handleChange("fullName")}
                        onBlur={handleBlur("fullName")}
                        value={values.fullName}
                      />
                    </View>

                    {!editUserProfile && (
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
                          placeholder="Email"
                          placeholderTextColor="#0E3E3E"
                          autoCapitalize="none"
                          onChangeText={handleChange("email")}
                          onBlur={handleBlur("email")}
                          value={values.email}
                          keyboardType="email-address"
                          editable={!editUserProfile}
                        />
                      </View>
                    )}
                    {!editUserProfile && (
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
                              !!editUserProfile ? "dddddddd" : values.password
                            }
                            editable={!editUserProfile}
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
                            <Icon
                              name={isPasswordVisible ? "eye" : "eye-off"}
                              size={15}
                              color="#0E3E3E"
                            />
                          </TouchableOpacity>
                        </View>
                      </View>
                    )}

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
                    <View
                      className={`h-[20%] justify-center items-center ${
                        editUserProfile ? "mt-[350px]" : "mt-[180px]"
                      } `}
                    >
                      {!editUserProfile && (
                        <View className="w-2/5 mb-3">
                          <Text className="text-[10px] text-center text-[#4B4544]">
                            By continuing, you agree to Terms of Use and Privacy
                            Policy.
                          </Text>
                        </View>
                      )}
                      <TouchableOpacity
                        onPress={handleSubmit as any}
                        className="w-3/5 h-9 bg-[#FF9900] justify-center items-center rounded-lg"
                      >
                        <Text className="text-white text-base font-bold text-sm uppercase">
                          {editUserProfile
                            ? "Update Profile"
                            : "Create Profile"}
                        </Text>
                      </TouchableOpacity>
                      {!editUserProfile && (
                        <View className="w-2/5 mt-2">
                          <Text className="text-[10px] text-center text-[#093030] font-light">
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
});
