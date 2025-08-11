import { useEffect, useState } from "react";
import { auth } from "../Firebase/firebase-config";
import {
  GithubAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from "firebase/auth";

export const useLogin = () => {
  const [error, setError] = useState(null);
  const [isPending, setIsPending] = useState(false);
  const [user, setUser] = useState(null);

  const provider = new GithubAuthProvider();

  // Track auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser || null);
    });
    return () => unsubscribe();
  }, []);

  const login = async () => {
    setError(null);
    setIsPending(true);
    try {
      const result = await signInWithPopup(auth, provider);
      if (!result) throw new Error("GitHub login failed.");
      const signedInUser = result.user;

      // Generate dummy password (since GitHub doesn’t provide one)
      const dummyPassword = signedInUser.uid;

      // Register the user with your backend
      const response = await fetch(
        "https://car-nextjs-api.cheatdev.online/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            username:
              signedInUser.displayName || signedInUser.email.split("@")[0],
            email: signedInUser.email,
            password: dummyPassword,
            confirmed_password: dummyPassword,
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Backend registration failed.");
      }

      const resData = await response.json();
      console.log("✅ Registered with backend:", resData);

      setUser(signedInUser);
    } catch (error) {
      console.error("GitHub login error:", error);
      setError(error.message || "Login failed.");
    } finally {
      setIsPending(false);
    }
  };

  const logout = async () => {
    setError(null);
    setIsPending(true);
    try {
      await signOut(auth);
      setUser(null);
      console.log("User signed out.");
    } catch (error) {
      console.error("Logout error:", error);
      setError(error.message || "Logout failed.");
    } finally {
      setIsPending(false);
    }
  };

  return { login, logout, user, error, isPending };
};
