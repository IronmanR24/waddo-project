import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Dimensions,
  Image,
  ImageBackground,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Carousel } from "react-native-ui-lib";

const { width, height } = Dimensions.get("window");

export default function Intro() {
  const [currentSlide, setCurrentSlide] = useState<number>(0);
  const router = useRouter();

  const carouselItems = [
    {
      id: 1,
      text: "Got skills? Sign up for free on Waddo – The marketplace built for all Sri Lankan professionals.",
      image: require("../assets/images/intro_01.png"),
    },
    {
      id: 2,
      text: "Show. Sell. Succeed. Add your skills and start earning with Waddo, right from Sri Lanka.",
      image: require("../assets/images/intro_02.png"),
    },
    {
      id: 3,
      text: "Make money in no time. Register now on Waddo – Sri Lanka’s talent hub for professionals like you.",
      image: require("../assets/images/intro_03.png"),
    },
  ];

  const autoSlideChange = () => {
    setTimeout(() => {
      if (currentSlide < carouselItems.length - 1) {
        setCurrentSlide((prevSlide) => prevSlide + 1);
      }
    }, 500);
  };

  useEffect(() => {
    if (currentSlide < carouselItems.length - 1) {
      const interval = setInterval(() => {
        autoSlideChange();
      }, 4000);
      return () => clearInterval(interval);
    }
  }, [currentSlide]);
  

  const handleFinishIntro = async () => {
    try {
      await AsyncStorage.setItem("@hasSeenIntro", "true");
      router.replace("/LandingSignup");
    } catch (error) {
      console.error("Error saving intro status:", error);
    }
  };

  return (
    <View style={styles.container}>
      <Carousel
        containerStyle={{ flex: 1 }}
        pageWidth={width}
        pageHeight={height}
        loop={false}
        scrollEnabled={true}
        initialPage={currentSlide}
        key={currentSlide}
        onChangePage={(e) => setCurrentSlide(e)}
      >
        {carouselItems.map((item) => (
          <View key={item.id} style={styles.slide}>
            <ImageBackground source={item.image} style={styles.imageBg} />
          </View>
        ))}
      </Carousel>

      {/* Logo */}
      <View style={styles.logoContainer}>
        <Image
          source={require("../assets/images/waddo_logo.png")}
          style={styles.logo}
          resizeMode="contain"
        />
      </View>

      {/* Text Section */}
      <View style={styles.textContainer}>
        <Text style={styles.subtitle}>GET READY FOR</Text>
        <Text style={styles.title}>QUICK INTRO</Text>
        <Text style={styles.description}>
          {carouselItems[currentSlide].text}
        </Text>

        {/* Indicator */}
        <View style={styles.indicatorWrapper}>
          {carouselItems.map((_, index) => (
            <View
              key={index}
              style={[
                styles.indicator,
                currentSlide === index ? styles.activeDot : styles.inactiveDot,
              ]}
            />
          ))}
        </View>

        {/* Button */}
        {currentSlide === carouselItems.length - 1 && (
          <TouchableOpacity
            style={styles.button}
            onPress={handleFinishIntro}
          >
            <Text style={styles.buttonText}>EXPLORE WADDO</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: "relative",
  },
  slide: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  imageBg: {
    width: "100%",
    height: "100%",
  },
  logoContainer: {
    position: "absolute",
    top: "10%",
    left: 0,
    right: 0,
    alignItems: "center",
  },
  logo: {
    width: 160,
    height: 160,
  },
  textContainer: {
    position: "absolute",
    top: "75%",
    left: 0,
    right: 0,
    alignItems: "center",
    paddingHorizontal: 16,
  },
  subtitle: {
    fontSize: 14,
    color: "#000",
  },
  title: {
    fontSize: 24,
    fontWeight: "600",
    color: "#000",
    marginBottom: 8,
  },
  description: {
    fontSize: 12,
    color: "#000",
    textAlign: "center",
    marginBottom: 8,
    width: "80%",
  },
  indicatorWrapper: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 24,
  },
  indicator: {
    height: 4,
    borderRadius: 9999,
    backgroundColor: "#a3a3a3",
    marginHorizontal: 2,
  },
  activeDot: {
    width: 8,
  },
  inactiveDot: {
    width: 4,
  },
  button: {
    width: 192,
    height: 40,
    backgroundColor: "#FF9900",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 8,
  },
  buttonText: {
    color: "#FFF",
    fontWeight: "bold",
  },
});