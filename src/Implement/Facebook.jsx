import { useEffect, useState } from "react";
import { auth } from "../Firebase/firebase-config";
import {
  FacebookAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from "firebase/auth";

const provider = new FacebookAuthProvider();

export const useLoginWithFacebook = () => {
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);
  const [isPending, setIsPending] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user || null);
    });

    return () => unsubscribe();
  }, []);

  const facebookLogin = async () => {
    setError(null);
    setIsPending(true);
    try {
      const res = await signInWithPopup(auth, provider);
      if (!res) {
        throw new Error("Facebook login failed.");
      }
      setUser(res.user);
    } catch (err) {
      console.error("Facebook login error:", err);
      if (err.code === "auth/popup-closed-by-user") {
        setError("Login popup was closed before completing login.");
      } else {
        setError(err.message || "Login failed.");
      }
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
      console.log("User logged out.");
    } catch (err) {
      console.error("Logout error:", err);
      setError(err.message || "Logout failed.");
    } finally {
      setIsPending(false);
    }
  };

  return { facebookLogin, logout, user, error, isPending };
};
