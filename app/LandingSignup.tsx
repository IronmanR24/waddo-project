import React, { useState } from "react";
import {
  StyleSheet,
  View,
  TouchableOpacity,
  Text,
  ImageBackground,
  TextInput,
  Alert,
  ActivityIndicator,
} from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Formik } from "formik";
import * as Yup from "yup";
import { FormValues } from "@/types/formTypes";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
} from "firebase/firestore";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { FIREBASE_AUTH, FIREBASE_STORE } from "@/FirebaseConfig";

// Validation Schema using Yup
const validationSchema = Yup.object().shape({
  // email: Yup.string()
  //   .email("Invalid email address")
  //   .required("Email is required"),
  mobileNumber: Yup.string().required("Mobile Number is required"),
  password: Yup.string()
    .min(8, "Password must contain atleast 8 characters")
    .required("Password is required"),
});

export default function LandingSignup() {
  const [isLogin, setIsLogin] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [signUpOptions, setSignUpOptions] = useState<boolean>(false);
  const [isPasswordVisible, setPasswordVisible] = useState<boolean>(false);

  const router = useRouter();
  const params = useLocalSearchParams();
  const auth = FIREBASE_AUTH;
  const db = FIREBASE_STORE;
  const { id } = params;

  const loadWithoutSignUp = () => {
    router.replace("/Home");
  };

  const signUpWadda = () => {
    router.replace("/WaddaSignup");
  };

  const togglePasswordVisibility = () => {
    setPasswordVisible(!isPasswordVisible);
  };

  // Form submission
  // const handleSubmit = async (values: FormValues) => {
  //   const { email, password } = values;

  //   setLoading(true);
  //   try {
  //     // Attempt to sign in the user with email and password
  //     const response = await signInWithEmailAndPassword(auth, email, password);
  //     const user = response.user;

  //     const currentUser = auth.currentUser;

  //     // Fetch the user's additional data from Firestore
  //     // const userDoc = await getDoc(doc(db, "users", user.uid));
  //     if (currentUser) {
  //       console.log("currentUser", user.uid);
  //       await AsyncStorage.setItem("loggedInUser", JSON.stringify(user.uid));
  //       setLoading(false);
  //       router.push("/user/Profile");
  //       // const userData = userDoc.data(); // Get user data from Firestore document
  //       // // Create session by saving user details to AsyncStorage
  //       // const sessionData = {
  //       //   uid: user.uid,
  //       //   email: user.email,
  //       //   fullName: userData.fullName,
  //       //   mobileNumber: userData.mobileNumber,
  //       //   dateOfBirth: userData.dateOfBirth,
  //       //   isUser: userData.isUser,
  //       // };
  //       // await AsyncStorage.setItem("user", JSON.stringify(sessionData));
  //       // console.log("User details saved in AsyncStorage");
  //       // setLoading(false);

  //       // // Redirect to profile page or another authenticated route
  //       // router.push("/user/Profile");
  //     }
  //     // else {
  //     //   // const loginData = {
  //     //   //   email: email,
  //     //   //   password: password,
  //     //   // };
  //     //   // Alert.alert("Error", "Would you like to create an account?", [
  //     //   //   {
  //     //   //     text: "OK",
  //     //   //     onPress: async () => {
  //     //   //       await AsyncStorage.setItem(
  //     //   //         "userSignUp",
  //     //   //         JSON.stringify(loginData)
  //     //   //       );
  //     //   //       setLoading(false);
  //     //   //       router.push("/UserSignup");
  //     //   //     },
  //     //   //   },
  //     //   // ]);
  //     //   // await AsyncStorage.setItem("user", JSON.stringify(loginData));
  //     //   // console.log("No such user data in Firestore");
  //     // }
  //   } catch (error: any) {
  //     console.log("error", error);
  //     setLoading(false);
  //     Alert.alert("Error", error.code);
  //     // // Handle errors
  //     // if (error.code === "auth/invalid-credential") {
  //     //   // User not found, navigate to Create User page
  //     //   const loginData = {
  //     //     email: email,
  //     //     password: password,
  //     //   };

  //     //   Alert.alert("New User!", "Would you like to create an account?", [
  //     //     {
  //     //       text: "OK",
  //     //       onPress: async () => {
  //     //         await AsyncStorage.setItem(
  //     //           "userSignUp",
  //     //           JSON.stringify(loginData)
  //     //         );
  //     //         setLoading(false);
  //     //         router.push("/UserSignup");
  //     //       },
  //     //     },
  //     //   ]);

  //     //   await AsyncStorage.setItem("user", JSON.stringify(loginData));
  //     //   console.log("No such user data in Firestore");
  //     // }
  //     // else if (error.code === "auth/wrong-password") {
  //     //   Alert.alert("Error", "The password is incorrect.");
  //     // } else if (error.code === "auth/invalid-email") {
  //     //   Alert.alert("Error", "The Email is incorrect.");
  //     // } else {
  //     //   Alert.alert("Error", error.message);
  //     // }
  //   } finally {
  //     setLoading(false);
  //   }
  // };
  const handleSubmit = async (values: FormValues) => {
    const { mobileNumber, password } = values;

    setLoading(true);

    try {
      let userData: any = null;

      // Query the `users` collection
      const usersQuerySnapshot = await getDocs(
        query(
          collection(db, "users"),
          where("mobileNumber", "==", mobileNumber)
        )
      );

      if (!usersQuerySnapshot.empty) {
        // Found a match in the `users` collection
        const userDoc = usersQuerySnapshot.docs[0];
        userData = userDoc.data();
      } else {
        // Query the `wadda` collection if no match in `users`
        const waddaQuerySnapshot = await getDocs(
          query(
            collection(db, "wadda"),
            where("mobileNumber", "==", mobileNumber)
          )
        );

        if (!waddaQuerySnapshot.empty) {
          // Found a match in the `wadda` collection
          const waddaDoc = waddaQuerySnapshot.docs[0];
          userData = waddaDoc.data();
        }
      }

      // If no user data found in either collection
      if (!userData) {
        throw new Error("User not found. Please check your mobile number.");
      }

      // Ensure the user has an email associated
      if (!userData.email) {
        throw new Error(
          "Email not found for the user. Please contact support."
        );
      }

      // Attempt to log in with the associated email and password
      const response = await signInWithEmailAndPassword(
        auth,
        userData.email,
        password
      );

      const user = response.user;

      // Save the user ID to AsyncStorage
      await AsyncStorage.setItem("loggedInUser", JSON.stringify(user.uid));

      console.log("Login successful:", user.uid);
      setLoading(false);

      // Redirect to profile page
      router.push("/user/Profile");
    } catch (error: any) {
      console.error("Login error:", error);

      setLoading(false);

      if (error.code === "auth/wrong-password") {
        Alert.alert("Error", "The password is incorrect.");
      } else if (error.code === "auth/user-not-found") {
        Alert.alert("Error", "No user found with this mobile number.");
      } 
       else if (error.code === "auth/invalid-credential") {
        Alert.alert("Error", "Please check your login details.");
      } else {
        Alert.alert("Error", error.message || "An error occurred.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleUserSignup = () => {
    router.push("/UserSignup");
  };
  const handleWaddaSignup = () => {
    router.push("/WaddaSignup");
  };

  const handleSignup = () => {
    setIsLogin(false);
    setSignUpOptions(true);
  };

  return (
    // <ImageBackground
    //   source={require("../assets/images/login-backCover.png")}
    //   className="flex-1"
    // >
    //   {isLogin || !!id ? (
    //     signUpOptions ? (
    //       <View className="flex-1 mt-10 items-center">
    //         <View className="w-full p-4 items-center mt-[200]">
    //           {/* Signup Button */}
    //           <TouchableOpacity
    //             className="w-3/5 h-9 bg-[#FF9900] justify-center items-center rounded-full my-1"
    //             onPress={handleUserSignup}
    //           >
    //             <Text className="text-white text-base font-bold text-sm uppercase">
    //               SIGN UP - As a user
    //             </Text>
    //           </TouchableOpacity>

    //           <TouchableOpacity
    //             className="w-3/5 h-9 bg-[#5B9BFE] justify-center items-center rounded-full mt-4"
    //             onPress={handleWaddaSignup}
    //           >
    //             <Text className="text-white text-base font-bold text-sm uppercase">
    //               Sign Up - as a wadda
    //             </Text>
    //           </TouchableOpacity>
    //         </View>
    //       </View>
    //     ) : (
    //       <View className="flex-1 mt-10 items-center">
    //         <Formik<FormValues>
    //           initialValues={{ mobileNumber: "", password: "" }}
    //           validationSchema={validationSchema}
    //           onSubmit={handleSubmit}
    //         >
    //           {({
    //             handleChange,
    //             handleBlur,
    //             handleSubmit,
    //             setFieldValue,
    //             values,
    //             errors,
    //             touched,
    //           }) => (
    //             <View className="w-full p-4 items-center mt-[250]">
    //               {/* Email Field */}
    //               <TextInput
    //                 className={`border ${
    //                   touched.mobileNumber && errors.mobileNumber
    //                     ? "border-[red]"
    //                     : "border-[#FF9500]"
    //                 } text-white bg-[#9A9A9A] rounded-lg w-[60%] p-2`}
    //                 placeholder={`${
    //                   touched.mobileNumber && errors.mobileNumber
    //                     ? `${errors.mobileNumber}`
    //                     : "+94 12 345 6789"
    //                 }`}
    //                 placeholderTextColor={`${
    //                   touched.mobileNumber && errors.mobileNumber
    //                     ? "red"
    //                     : "white"
    //                 }`}
    //                 onChangeText={(text) => {
    //                   // Check if input starts with +94; if not, prepend +94
    //                   if (!text.startsWith("+94")) {
    //                     setFieldValue("mobileNumber", `+94${text}`);
    //                   } else {
    //                     setFieldValue("mobileNumber", text);
    //                   }
    //                 }}
    //                 onBlur={handleBlur("mobileNumber")}
    //                 value={values.mobileNumber}
    //                 maxLength={13}
    //                 keyboardType="phone-pad"
    //               />
    //               {/* <TextInput
    //                 className={`border ${
    //                   touched.email && errors.email
    //                     ? "border-[red]"
    //                     : "border-[#FF9500]"
    //                 } text-white bg-[#9A9A9A] rounded-lg w-[60%] p-2`}
    //                 placeholder={`${
    //                   touched.email && errors.email
    //                     ? `${errors.email}`
    //                     : "Email"
    //                 }`}
    //                 placeholderTextColor={`${
    //                   touched.email && errors.email ? "red" : "white"
    //                 }`}
    //                 autoCapitalize="none"
    //                 keyboardType="email-address"
    //                 onChangeText={handleChange("email")}
    //                 onBlur={handleBlur("email")}
    //                 value={values.email}
    //               /> */}
    //               {/* {touched.email && errors.email && (
    //               <Text style={{ color: "red" }}>{errors.email}</Text>
    //             )} */}

    //               {/* Password Field */}
    //               {touched.password && errors.password && (
    //                 <Text style={{ color: "red", marginTop: 10 }}>
    //                   {errors.password}
    //                 </Text>
    //               )}
    //               <View style={{ marginTop: 10, width: "60%" }}>
    //                 <View style={{ position: "relative" }}>
    //                   <TextInput
    //                     className={`border ${
    //                       touched.password && errors.password
    //                         ? "border-[red]"
    //                         : "border-[#FF9500]"
    //                     } text-white bg-[#9A9A9A] rounded-lg w-full p-2`}
    //                     placeholder={`${
    //                       touched.password && errors.password
    //                         ? `${errors.password}`
    //                         : "Password"
    //                     }`}
    //                     placeholderTextColor={`${
    //                       touched.password && errors.password ? "red" : "white"
    //                     }`}
    //                     secureTextEntry={!isPasswordVisible} // Toggle secureTextEntry based on state
    //                     onChangeText={handleChange("password")}
    //                     onBlur={handleBlur("password")}
    //                     value={values.password}
    //                     style={{ paddingRight: 30 }} // Add padding to the right for the icon
    //                   />

    //                   <TouchableOpacity
    //                     onPress={togglePasswordVisibility}
    //                     style={{
    //                       position: "absolute",
    //                       right: 10,
    //                       top: "50%",
    //                       transform: [{ translateY: -12 }], // Center the icon vertically
    //                     }}
    //                   >
    //                     <Icon
    //                       name={isPasswordVisible ? "eye" : "eye-off"} // Change icon based on password visibility
    //                       size={20}
    //                       color="white"
    //                     />
    //                   </TouchableOpacity>
    //                 </View>
    //               </View>

    //               {/* Submit Button */}
    //               {loading ? (
    //                 <View className="mt-5">
    //                   <ActivityIndicator size={"large"} color={"#FF9900"} />
    //                 </View>
    //               ) : (
    //                 <View className="w-3/5 justify-center items-center">
    //                   <TouchableOpacity
    //                     className="w-3/5 h-9 bg-[#FF9900] justify-center items-center rounded-lg mt-5"
    //                     onPress={() => handleSubmit()}
    //                   >
    //                     <Text className="text-white text-base font-bold text-sm">
    //                       LOGIN
    //                     </Text>
    //                   </TouchableOpacity>
    //                   <TouchableOpacity onPress={handleSignup} className="w-2/5 h-8 bg-[#5B9BFE] justify-center items-center rounded-lg mt-5">
    //                     <Text className="text-base font-bold text-white">Sign Up</Text>
    //                   </TouchableOpacity>
    //                 </View>
    //               )}
    //             </View>
    //           )}
    //         </Formik>

    //         {/* <TouchableOpacity
    //         className="w-3/5 justify-center items-center mt-1"
    //         onPress={() => setIsLogin(false)}
    //       >
    //         <Text className="text-sm font-bold">Sign up</Text>
    //       </TouchableOpacity> */}
    //       </View>
    //     )
    //   ) : (
    //     <View className="flex-1 mt-10 items-center">
    //       <View className="w-full p-4 items-center mt-[200]">
    //         {/* Signup Button */}
    //         <TouchableOpacity
    //           className="w-3/5 h-9 bg-[#FF9900] justify-center items-center rounded-full my-1"
    //           onPress={signUpWadda}
    //         >
    //           <Text className="text-white text-base font-bold text-sm">
    //             SIGN UP - BE A WADDA
    //           </Text>
    //         </TouchableOpacity>
    //         <Text className="text-[#747474] uppercase text-[10px] font-bold mb-5">
    //           create a profile / register
    //         </Text>

    //         {/* Quick Find Button */}
    //         <TouchableOpacity
    //           className="w-3/5 h-9 bg-[#5B9BFE] justify-center items-center rounded-full my-1"
    //           onPress={loadWithoutSignUp}
    //         >
    //           <Text className="text-white text-base font-bold text-sm">
    //             QUICKLY FIND A WADDA
    //           </Text>
    //         </TouchableOpacity>

    //         <Text className="text-[#747474] uppercase text-[10px] font-bold">
    //           quick find a worker without registering
    //         </Text>
    //       </View>
    //     </View>
    //   )}
    // </ImageBackground>

    <ImageBackground
      source={require("../assets/images/login-backCover.png")}
      style={styles.flex1}
    >
      {isLogin || !!id ? (
        signUpOptions ? (
          <View style={[styles.flex1, styles.mt10, styles.itemsCenter]}>
            <View style={[styles.wFull, styles.p4, styles.itemsCenter, styles.mt200]}>
              <TouchableOpacity
                style={[styles.button, styles.bgOrange]}
                onPress={handleUserSignup}
              >
                <Text style={styles.buttonText}>SIGN UP - As a user</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.bgBlue, styles.mt4]}
                onPress={handleWaddaSignup}
              >
                <Text style={styles.buttonText}>Sign Up - as a wadda</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={[styles.flex1, styles.mt10, styles.itemsCenter]}>
            <Formik
              initialValues={{ mobileNumber: '', password: '' }}
              validationSchema={validationSchema}
              onSubmit={handleSubmit}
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
                <View style={[styles.wFull, styles.p4, styles.itemsCenter, styles.mt250]}>
                  <TextInput
                    style={[styles.input,
                      touched.mobileNumber && errors.mobileNumber ? styles.borderRed : styles.borderOrange
                    ]}
                    placeholder={
                      touched.mobileNumber && errors.mobileNumber
                        ? `${errors.mobileNumber}`
                        : '+94 12 345 6789'
                    }
                    placeholderTextColor={
                      touched.mobileNumber && errors.mobileNumber ? 'red' : 'white'
                    }
                    onChangeText={(text) => {
                      if (!text.startsWith('+94')) {
                        setFieldValue('mobileNumber', `+94${text}`);
                      } else {
                        setFieldValue('mobileNumber', text);
                      }
                    }}
                    onBlur={handleBlur('mobileNumber')}
                    value={values.mobileNumber}
                    maxLength={13}
                    keyboardType="phone-pad"
                  />

                  {touched.password && errors.password && (
                    <Text style={styles.errorText}>{errors.password}</Text>
                  )}

                  <View style={styles.passwordContainer}>
                    <View style={styles.relativePosition}>
                      <TextInput
                        style={[styles.input, touched.password && errors.password ? styles.borderRed : styles.borderOrange, { paddingRight: 30 }]}
                        placeholder={
                          touched.password && errors.password
                            ? `${errors.password}`
                            : 'Password'
                        }
                        placeholderTextColor={
                          touched.password && errors.password ? 'red' : 'white'
                        }
                        secureTextEntry={!isPasswordVisible}
                        onChangeText={handleChange('password')}
                        onBlur={handleBlur('password')}
                        value={values.password}
                      />
                      <TouchableOpacity
                        onPress={togglePasswordVisibility}
                        style={styles.eyeIcon}
                      >
                        <Icon
                          name={isPasswordVisible ? 'eye' : 'eye-off'}
                          size={20}
                          color="white"
                        />
                      </TouchableOpacity>
                    </View>
                  </View>

                  {loading ? (
                    <ActivityIndicator size="large" color="#FF9900" style={styles.mt5} />
                  ) : (
                    <View style={styles.buttonContainer}>
                      <TouchableOpacity
                        style={[styles.button, styles.bgOrange, styles.mt5]}
                        onPress={() => handleSubmit()}
                      >
                        <Text style={styles.buttonText}>LOGIN</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.signupButton, styles.bgBlue, styles.mt5]}
                        onPress={handleSignup}
                      >
                        <Text style={styles.buttonText}>Sign Up</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              )}
            </Formik>
          </View>
        )
      ) : (
        <View style={[styles.flex1, styles.mt10, styles.itemsCenter]}>
          <View style={[styles.wFull, styles.p4, styles.itemsCenter, styles.mt200]}>
            <TouchableOpacity
              style={[styles.button, styles.bgOrange]}
              onPress={signUpWadda}
            >
              <Text style={styles.buttonText}>SIGN UP - BE A WADDA</Text>
            </TouchableOpacity>
            <Text style={styles.helperText}>create a profile / register</Text>

            <TouchableOpacity
              style={[styles.button, styles.bgBlue]}
              onPress={loadWithoutSignUp}
            >
              <Text style={styles.buttonText}>QUICKLY FIND A WADDA</Text>
            </TouchableOpacity>
            <Text style={styles.helperText}>quick find a worker without registering</Text>
          </View>
        </View>
      )}
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  flex1: { flex: 1 },
  mt10: { marginTop: 40 },
  mt200: { marginTop: 200 },
  mt250: { marginTop: 250 },
  itemsCenter: { alignItems: 'center' },
  wFull: { width: '100%' },
  p4: { padding: 16 },
  button: {
    width: '60%',
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 999,
    marginVertical: 4,
  },
  signupButton: {
    width: '40%',
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14,
    textTransform: 'uppercase',
  },
  input: {
    backgroundColor: '#9A9A9A',
    borderRadius: 8,
    width: '60%',
    padding: 8,
    color: 'white',
    marginTop: 12,
  },
  borderRed: { borderColor: 'red', borderWidth: 1 },
  borderOrange: { borderColor: '#FF9500', borderWidth: 1 },
  errorText: { color: 'red', marginTop: 10 },
  passwordContainer: { marginTop: 10, width: '60%' },
  relativePosition: { position: 'relative' },
  eyeIcon: {
    position: 'absolute',
    right: 10,
    top: '50%',
    transform: [{ translateY: -12 }],
  },
  buttonContainer: {
    width: '60%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  mt5: { marginTop: 20 },
  mt4: { marginTop: 16 },
  bgOrange: { backgroundColor: '#FF9900' },
  bgBlue: { backgroundColor: '#5B9BFE' },
  helperText: {
    color: '#747474',
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    marginVertical: 6,
  },
});