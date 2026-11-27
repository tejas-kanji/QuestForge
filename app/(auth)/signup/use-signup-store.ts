import { create } from "zustand";
import { signUpFromClient } from "@/app/(auth)/login/actions";

type SignupFields = {
  username: string;
  password: string;
  confirmPassword: string;
  error: string | null;
  isSubmitting: boolean;
};

type SignupActions = {
  setUsername: (username: string) => void;
  setPassword: (password: string) => void;
  setConfirmPassword: (confirmPassword: string) => void;
  submit: () => Promise<void>;
  reset: () => void;
};

type SignupState = SignupFields & SignupActions;

const initialFields: SignupFields = {
  username: "",
  password: "",
  confirmPassword: "",
  error: null,
  isSubmitting: false,
};

export const useSignupStore = create<SignupState>()((set, get) => ({
  ...initialFields,
  setUsername: (username) => set({ username }),
  setPassword: (password) => set({ password }),
  setConfirmPassword: (confirmPassword) => set({ confirmPassword }),
  submit: async () => {
    if (get().isSubmitting) return;
    const { username, password, confirmPassword } = get();
    set({ isSubmitting: true, error: null });

    if (password !== confirmPassword) {
      set({ error: "Passwords do not match.", isSubmitting: false });
      return;
    }

    try {
      const result = await signUpFromClient(
        username.trim().toLowerCase(),
        password,
      );
      if (result.error) {
        set({ error: result.error, isSubmitting: false });
        return;
      }
      set({ password: "", confirmPassword: "" });
      window.location.assign("/login");
    } catch (e) {
      set({
        error: e instanceof Error ? e.message : "Sign up failed.",
        isSubmitting: false,
      });
    }
  },
  reset: () => set(initialFields),
}));
