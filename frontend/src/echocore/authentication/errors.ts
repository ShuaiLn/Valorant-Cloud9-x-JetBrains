export function loginError(error: unknown, admin: boolean) {
  const status = error instanceof Error ? error.message : "";
  if (status === "429") return "Too many attempts. Try again in one minute.";
  if (status === "403")
    return "Sign-in was blocked. Open the app at its configured address and try again.";
  if (status !== "401")
    return "Sign-in is temporarily unavailable. Please try again later.";
  return admin
    ? "Unable to sign in. Check your administrator password."
    : "Unable to sign in. Check your access code and its expiry.";
}
