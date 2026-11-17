export interface FormErrors {
  email?: string;
  password?: string;
  confirmPassword?: string;
  phone?: string;
  terms?: string;
}

export interface RegisterFormData {
  email: string;
  password: string;
  confirmPassword: string;
  phone: string;
  selectedCountry: string;
  acceptTerms: boolean;
  newsletter: boolean;
}
