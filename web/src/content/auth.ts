// Wording for the register, login, complete-profile and dashboard pages.
// Never promise a band score here.

// Left side of the login and register pages.
export const authHero = {
  title: "Learn English step by step,",
  highlight: "from your first letter to IELTS.",
  text: "Explanations in Bangla and English, practice for all four skills, and mock tests along the way. We help you prepare; we never promise a band score.",
  tagline: "IELTS Shikhi AI. Your English learning partner.",
  // Small cards floating around the phone picture.
  chips: {
    approved: "Account approved",
    stage: "Stage 3 of 12",
    skill: "Writing practice",
  },
} as const;

export const registerCopy = {
  title: "Create your account",
  haveAccount: "Already have an account?",
  submit: "Create account",
  submitting: "Creating your account...",
  description: "Students and teachers are checked by our admin. Your dashboard opens once you're approved.",
} as const;

export const loginCopy = {
  title: "Welcome back",
  description: "Continue your English journey where you left off.",
  noAccount: "New here?",
  submit: "Log in",
  submitting: "Logging in...",
} as const;

export const forgotCopy = {
  title: "Forgot your password?",
  description: "Enter your email and we'll send you a link to choose a new one.",
  submit: "Send the link",
  submitting: "Sending...",
  sent: "If this email has an account, a link is on its way. It works for 1 hour. Check your spam folder too.",
} as const;

export const resetCopy = {
  title: "Choose a new password",
  description: "You'll be signed out on your other devices.",
  submit: "Save password",
  submitting: "Saving...",
  saved: "Your new password is saved. Please log in.",
  badLink: "This link isn't complete or doesn't work any more.",
} as const;

export const completeProfileCopy = {
  title: "Complete your profile",
  description: "Google gave us your name, email and photo. Tell us a little more to finish your account.",
  submit: "Finish",
  submitting: "Saving...",
} as const;

export const roleOptions = [
  { value: "student", label: "Student", hint: "I want to learn" },
  { value: "teacher", label: "Teacher", hint: "I want to teach" },
] as const;

// Messages for Google errors that come back in the address (?error=...).
export const oauthErrors: Record<string, string> = {
  default: "Google sign-in didn't work. Please try again.",
  access_denied: "Google sign-in was cancelled.",
  unable_to_create_user: "This Google account can't be used to register here.",
  account_not_linked: "This email already has an account. Log in with your email and password.",
};

export const dashboardCopy = {
  pending: {
    title: "Waiting for admin approval",
    text: "Thanks for joining. Our admin checks every new student and teacher account. We'll email you when yours is approved, and your dashboard opens here.",
  },
  rejected: {
    title: "Your account wasn't approved",
    text: "Our admin couldn't approve this account. If you think this is a mistake, please contact us.",
  },
  approved: {
    title: "Your dashboard is on its way",
    text: "We're building the dashboard now. Your lessons, practice and progress will appear here.",
  },
  admin: {
    title: "Review new accounts",
    empty: "No accounts are waiting right now.",
  },
  photoFailed: "Your account was created, but the photo couldn't be uploaded. You can add it later from Edit profile.",
} as const;

export const profileCopy = {
  eyebrow: "Your account",
  title: "Edit profile",
  description: "Update your name, photo, contact number and institution.",
  submit: "Save changes",
  submitting: "Saving...",
  saved: "Your profile is saved.",
  photoFailed: "Your details are saved, but the photo couldn't be uploaded. Please try another photo.",
  lockedNote: "To change your email or role, please contact us.",
} as const;