import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  BackHandler,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Icon from "react-native-vector-icons/Feather";

export default function HelpAndSupport() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [expanded, setExpanded] = useState<any>({
    legalInfo: false,
    faq: false,
    advancedTips: false,
    securityPrivacy: false,
  });

  const { id, from } = params;

  const toggleSection = (key: any) => {
    setExpanded((prev: any) => ({ ...prev, [key]: !prev[key] }));
  };

  useEffect(() => {
    const handleBackButton = () => {
      // if (from === "home") {
      router.push("/Home");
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
      <Image
        source={require("../assets/images/login-backCover.png")}
        style={styles.coverImage}
      />
      <Image
        source={require("../assets/images/waddo-logo.png")}
        style={{
          height: 100,
          width: 100,
          position: "absolute",
          top: "10%",
          left: "50%",
          transform: [{ translateX: -50 }, { translateY: -50 }],
        }}
      />
      <Image
        source={require("../assets/images/Mota.png")}
        style={{
          height: 10,
          width: 200,
          position: "absolute",
          top: "20%",
          left: "40%",
          right: "50%",
          transform: [{ translateX: -50 }, { translateY: -50 }],
        }}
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
          height: "70%",
        }}
      >
        <View
          style={{
            display: "flex",
            flexDirection: "row",
            width: "100%",
            justifyContent: "flex-end",
            alignContent: "center",
            alignItems: "center",
          }}
        >
          <Image
            source={require("../assets/images/help-icon.png")}
            style={styles.helpLogo}
          />
        </View>
        <View className="mt-10 flex-1 h-full">
          <View className="p-4">
            <Text className="text-2xl font-bold uppercase mb-8">
              Help & Support
            </Text>
            {/* Expandable Links */}
            {[
              {
                key: "legalInfo",
                label: "Legal Info",
                icon: require("../assets/images/legal_icon.png"),
              },
              {
                key: "faq",
                label: "FAQ",
                icon: require("../assets/images/faq_icon.png"),
              },
              {
                key: "advancedTips",
                label: "Advanced Tips",
                icon: require("../assets/images/tips_icon.png"),
              },
              {
                key: "securityPrivacy",
                label: "Security & Privacy",
                icon: require("../assets/images/security_icon.png"),
              },
            ].map((item) => (
              <View key={item.key}>
                <TouchableOpacity
                  style={styles.linkRow}
                  onPress={() => toggleSection(item.key)}
                >
                  <Image
                    source={item.icon}
                    style={{ height: 30, width: 30 }}
                    // style={styles.helpLogo}
                  />
                  <Text style={styles.linkText}>{item.label}</Text>
                  <Icon
                    name={expanded[item.key] ? "chevron-down" : "chevron-right"}
                    size={20}
                    color="#000"
                  />
                </TouchableOpacity>
                {expanded[item.key] && (
                  <View style={styles.expandedContent}>
                    <Text style={styles.contentText}>
                      <ScrollView style={{ height: expanded.faq ? 340 : 30 }}>
                        {/* {`Details about ${item.label}`} */}
                        {expanded.faq ? (
                          <View style={styles.expandedContent}>
                            <Text style={styles.contentTitle}>
                              1. What is WADDO?
                            </Text>
                            <Text style={styles.contentText}>
                              WADDO is a mobile app that connects freelancers,
                              called WADDAs, with people looking for their
                              services. Whether you need professional expertise
                              or handyman skills, WADDO makes it easy to find
                              trusted freelancers near you.
                            </Text>

                            <Text style={styles.contentTitle}>
                              2. How do I sign up?
                            </Text>
                            <Text style={styles.contentText}>
                              You can sign up in two ways:
                              {"\n"}• As a Normal User: Provide your basic
                              information (name, email, phone number) to start
                              searching for freelancers.
                              {"\n"}• As a WADDA (Freelancer): In addition to
                              basic information, you’ll need to provide details
                              about your skills, categories of expertise,
                              availability, and service prices.
                            </Text>

                            <Text style={styles.contentTitle}>
                              3. What services can I find on WADDO?
                            </Text>
                            <Text style={styles.contentText}>
                              WADDO offers a variety of services, including but
                              not limited to:
                              {"\n"}• Handyman services (plumbing, electrical
                              work, etc.)
                              {"\n"}• Professional services (writing, graphic
                              design, etc.)
                              {"\n"}• Home services (cleaning, repairs, etc.)
                              {"\n"}• Personal services (beauty, fitness
                              training, etc.)
                            </Text>

                            <Text style={styles.contentTitle}>
                              4. How do I contact a WADDA (Freelancer)?
                            </Text>
                            <Text style={styles.contentText}>
                              Once you find a freelancer that fits your needs,
                              you can view their profile and directly contact
                              them through the provided call button.
                            </Text>

                            <Text style={styles.contentTitle}>
                              5. Does WADDO handle payments?
                            </Text>
                            <Text style={styles.contentText}>
                              No, WADDO does not process payments. It is a
                              platform to connect freelancers and clients.
                              Payment arrangements must be made directly between
                              the freelancer and the client.
                            </Text>

                            <Text style={styles.contentTitle}>
                              6. Is WADDO free to use?
                            </Text>
                            <Text style={styles.contentText}>
                              Yes, signing up and using WADDO is completely free
                              for both freelancers and users.
                            </Text>

                            <Text style={styles.contentTitle}>
                              7. Can I hire freelancers outside my area?
                            </Text>
                            <Text style={styles.contentText}>
                              Yes, you can search for freelancers beyond your
                              immediate location. However, the app prioritizes
                              showing results based on proximity for faster and
                              more convenient service.
                            </Text>

                            <Text style={styles.contentTitle}>
                              8. How do I update my profile?
                            </Text>
                            <Text style={styles.contentText}>
                              You can update your profile anytime by logging
                              into the app and navigating to the "Profile"
                              section. Freelancers can also update their skills,
                              availability, and service details from their
                              profile settings.
                            </Text>

                            <Text style={styles.contentTitle}>
                              9. Who can I contact for support?
                            </Text>
                            <Text style={styles.contentText}>
                              If you have any questions or need assistance, you
                              can contact us at:
                              {"\n"}Kaiser Tech Private Limited
                              {"\n"}145/2 Galle Road, Colombo 6, Sri Lanka
                              {"\n"}Phone: +94711111155 / +94117222155
                              {"\n"}Email: kaisertech55@gmail.com
                            </Text>

                            <Text style={styles.contentTitle}>
                              10. Is my information secure on WADDO?
                            </Text>
                            <Text style={styles.contentText}>
                              Yes, we prioritize your privacy and use secure
                              methods to protect your data. Your information
                              will only be used to enhance your experience on
                              the platform.
                            </Text>
                          </View>
                        ) : (
                          <Text>{`Details about ${item.label}`}</Text>
                        )}
                      </ScrollView>
                    </Text>
                  </View>
                )}
              </View>
            ))}
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },
  coverImage: {
    // width: 100,
    width: "100%",
    height: "42%",
    // marginTop: 12
    // height: 100,
    // borderRadius: 50,
  },
  helpLogo: {
    width: 70,
    height: 60,
    position: "absolute",
  },
  linkRow: {
    flexDirection: "row",
    // justifyContent: "space-between",
    gap: 16,
    // marginRight
    alignItems: "center",
    paddingVertical: 10,
    // borderBottomWidth: 1,
    borderBottomColor: "#ddd",
  },
  linkText: {
    fontSize: 16,
    fontWeight: "500",
  },
  expandedContent: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    backgroundColor: "#f9f9f9",
  },
  contentTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginTop: 10,
  },
  contentText: {
    fontSize: 14,
    color: "#333",
  },
});
