import * as Yup from "yup";

export const formatToCurrency = (value: number) => {
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
};

export const waddaFormValidationSchema = Yup.object().shape({
  fullName: Yup.string().required("Full Name is required"),

  email: Yup.string().when("isEmailRequired", {
    is: (isEmailRequired: boolean) => isEmailRequired === true,
    then: (schema) =>
      schema.email("Invalid email address").required("Email is required"),
    otherwise: (schema) => schema.email("Invalid email address").notRequired(),
  }),

  password: Yup.string().when("isPasswordRequired", {
    is: (isPasswordRequired: boolean) => isPasswordRequired === true,
    then: (schema) =>
      schema
        .min(8, "Password must contain at least 8 characters")
        .required("Password is required"),
    otherwise: (schema) => schema.notRequired(),
  }),

  mobileNumber: Yup.string()
    .min(10, "Phone number must be at least 10 characters")
    .required("Mobile number is required"),

  address: Yup.string().required("Address is required"),
  province: Yup.string().required("Province is required"),
  district: Yup.string().required("District is required"),
  description: Yup.string().required("Description is required"),
});
