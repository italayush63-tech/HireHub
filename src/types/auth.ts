export type UserRole = "USER" | "ADMIN";

export type AuthUser = {
  id: number;
  fullName: string;
  email: string;
  phone: string | null;
  location: string | null;
  role: UserRole;
  createdAt: string;
};

export type AuthResponse = {
  accessToken: string;
  tokenType: "Bearer";
  accessTokenExpiresAt: string;
  user: AuthUser;
};

export type LoginCredentials = {
  email: string;
  password: string;
  rememberMe: boolean;
};

export type RegistrationData = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
};

export type RegistrationResponse = {
  user: AuthUser;
  welcomeEmail: EmailDeliveryResponse;
};

export type EmailDeliveryStatus = "PENDING" | "SENDING" | "SENT" | "FAILED";

export type EmailDeliveryResponse = {
  id: number;
  status: EmailDeliveryStatus;
  message: string;
};
