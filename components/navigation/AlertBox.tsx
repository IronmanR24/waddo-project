import React from "react";
import AwesomeAlert from "react-native-awesome-alerts";

interface alertBoxProps {
  show: boolean;
  title: string;
  message: string;
  confirmButtonText: string;
  confirmButtonAction: () => void;
}

export const AlertBox: React.FC<alertBoxProps> = ({
  show,
  title,
  message,
  confirmButtonText,
  confirmButtonAction,
}) => {
  return (
    <AwesomeAlert
      show={show} // Use the 'show' prop passed to the component
      showProgress={false}
      title={title} // Use the 'title' prop passed to the component
      message={message} // Use the 'message' prop passed to the component
      closeOnTouchOutside={false}
      closeOnHardwareBackPress={false}
      showConfirmButton={true}
      confirmText={confirmButtonText} // Use the 'confirmButtonText' prop passed to the component
      confirmButtonColor="#DD6B55" // Customize button color
      onConfirmPressed={confirmButtonAction} // Call the action when OK is pressed
      titleStyle={{ fontSize: 20, fontWeight: "bold" }} // Title styles
      messageStyle={{ fontSize: 12 }} // Message styles
      confirmButtonTextStyle={{ fontSize: 15, color: "#fff" }}
      confirmButtonStyle={{ backgroundColor: "#FF9900" }} // Button text styles
    />
  );
};
