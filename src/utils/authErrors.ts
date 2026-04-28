export function getAuthErrorMessage(code: string | undefined): string {
  switch (code) {
    case "auth/email-already-in-use":
      return "This email is already registered";
    case "auth/weak-password":
      return "Password must be at least 6 characters";
    case "auth/invalid-email":
      return "Please enter a valid email address";
    case "auth/too-many-requests":
      return "Too many attempts. Try again in 5 minutes";
    case "auth/network-request-failed":
      return "No internet connection";
    default:
      return "Something went wrong. Please try again.";
  }
}
