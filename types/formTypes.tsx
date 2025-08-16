export interface FormValues {
  email?: string;
  mobileNumber: string;
  password: string;
}

export interface WaddaFormValues {
  fullName: string;
  email: string;
  password: string;
  mobileNumber: string;
  dateOfBirth: string;
  address: string;
  province: string;
  district: string;
  description: string;
  skills: Skill[]; // Array of skill objects
  availability: Availability;
  profilePic: string;
  identityCard: IdentityCard;
  certification: string;
  legalDocs: string;
  others: string;
}

interface Skill {
  service: string;
  category: string;
  distance: number;
  budget: number;
  priceOnRequest: boolean;
  skills: string;
}

interface Availability {
  everyday: boolean;
  weekends: boolean;
  remote: boolean;
}

interface IdentityCard {
  idFront: string;
  idBack: string;
}
