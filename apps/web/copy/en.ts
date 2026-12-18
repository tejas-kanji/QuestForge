// All user-facing strings, by key (AGENTS.md rule 10). Components never hard-code text.
// TODO(F02a): grow this file per screen; keep keys stable, change wording freely.
export const en = {
  auth: {
    login: {
      title: "Log in",
      // TODO: field labels, submit button, "no account? sign up" link text, error messages by API code
    },
    signup: {
      title: "Create account",
      // TODO: field labels (username, display name, password, timezone), submit, "have an account? log in"
    },
    pending: {
      title: "Waiting for approval",
      body: "Your account was created. An admin has to approve it before you can log in.",
      // TODO: "back to login" link text, maybe a "check again" button label
    },
  },
} as const;
