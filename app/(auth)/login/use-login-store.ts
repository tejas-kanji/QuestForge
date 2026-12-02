import { create } from "zustand";
import { signInFromClient } from "@/app/(auth)/login/actions";

type LoginFields = {
  username: string;
  password: string;
  error: string | null;
  isSubmitting: boolean;
};

type LoginActions = {
  setUsername: (username: string) => void;
  setPassword: (password: string) => void;
  submit: () => Promise<void>;
  reset: () => void;
};

type LoginState = LoginFields & LoginActions;

const initialFields: LoginFields = {
  username: "",
  password: "",
  error: null,
  isSubmitting: false,
};

export const useLoginStore = create<LoginState>()((set, get) => ({
  ...initialFields,
  setUsername: (username) => set({ username }),
  setPassword: (password) => set({ password }),
  submit: async () => {
    if (get().isSubmitting) return;
    const { username, password } = get();
    set({ isSubmitting: true, error: null });

    try {
      const result = await signInFromClient(username.trim().toLowerCase(), password);
      if (result.error) {
        set({ error: result.error, isSubmitting: false });
        return;
      }
      set({ password: "" });
      window.location.assign(result.redirectTo ?? "/");
    } catch (e) {
      set({
        error: e instanceof Error ? e.message : "Sign in failed.",
        isSubmitting: false,
      });
    }
  },
  reset: () => set(initialFields),
}));
