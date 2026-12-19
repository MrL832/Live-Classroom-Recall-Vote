// firebase-config.js
// -----------------------------------------------------------------------------
// This is the ONLY file you need to edit. Paste your Firebase project's web
// credentials below (Firebase console -> Project settings -> General ->
// "Your apps" -> Web app -> SDK setup and configuration -> Config).
//
// Both index.html (student) and host.html (teacher) import this file, so your
// credentials live in exactly one place.
// -----------------------------------------------------------------------------

export const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  databaseURL: "https://YOUR_PROJECT_ID-default-rtdb.firebaseio.com",
  projectId: "YOUR_PROJECT_ID",
  appId: "YOUR_APP_ID",
};

// The fixed, reusable room used by default, so the URL you push through
// classroom.cloud / Teams never has to change.
export const DEFAULT_ROOM = "today";

// Returns true once real credentials have been pasted above. Both views use
// this to show a friendly setup banner instead of a blank screen.
export function isFirebaseConfigured(cfg = firebaseConfig) {
  return ["apiKey", "databaseURL", "projectId"].every((key) => {
    const value = cfg[key];
    return typeof value === "string" && value.length > 0 && !value.includes("YOUR_");
  });
}
