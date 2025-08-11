import { useEffect, useState } from "react";
import { auth } from "../Firebase/firebase-config"; // Adjust path as needed
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from "firebase/auth";

export const useLoginWithGoogle = () => {
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);
  const [isPending, setIsPending] = useState(false);

  const provider = new GoogleAuthProvider();

  // Track authentication state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser || null);
    });

    return () => unsubscribe(); // cleanup on unmount
  }, []);

  // Helper function to try login first, then register if needed
  const authenticateWithBackend = async (userData) => {
    const { displayName, email, uid } = userData;
    const username = displayName || email.split("@")[0];
    const dummyPassword = uid;

    try {
      // First, try to login (assuming you have a login endpoint)
      const loginResponse = await fetch(
        "https://car-nextjs-api.cheatdev.online/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: email,
            password: dummyPassword,
          }),
        }
      );

      if (loginResponse.ok) {
        const loginData = await loginResponse.json();
        console.log("✅ Logged in existing user:", loginData);
        return loginData;
      }

      // If login fails (user doesn't exist), try to register
      if (loginResponse.status === 401 || loginResponse.status === 404) {
        console.log("🔄 User not found, attempting registration...");

        const registerResponse = await fetch(
          "https://car-nextjs-api.cheatdev.online/register",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              username: username,
              email: email,
              password: dummyPassword,
              confirmed_password: dummyPassword,
            }),
          }
        );

        if (!registerResponse.ok) {
          const errData = await registerResponse.json();
          console.error("🔴 Registration error:", errData);
          throw new Error(errData.message || "Registration failed.");
        }

        const registerData = await registerResponse.json();
        console.log("✅ Registered new user:", registerData);
        return registerData;
      }

      // Handle other login errors
      const loginErrorData = await loginResponse.json();
      throw new Error(loginErrorData.message || "Authentication failed.");
    } catch (err) {
      console.error("Backend authentication error:", err);
      throw err;
    }
  };

  // Alternative approach: Check if user exists first
  const authenticateWithBackendV2 = async (userData) => {
    const { displayName, email, uid } = userData;
    const username = displayName || email.split("@")[0];
    const dummyPassword = uid;

    try {
      // Check if user exists
      const checkUserResponse = await fetch(
        `https://car-nextjs-api.cheatdev.online/user/check?email=${encodeURIComponent(
          email
        )}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      const userExists = checkUserResponse.ok;

      if (userExists) {
        // User exists, login
        const loginResponse = await fetch(
          "https://car-nextjs-api.cheatdev.online/login",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              email: email,
              password: dummyPassword,
            }),
          }
        );

        if (!loginResponse.ok) {
          const errData = await loginResponse.json();
          throw new Error(errData.message || "Login failed.");
        }

        const loginData = await loginResponse.json();
        console.log("✅ Logged in existing user:", loginData);
        return loginData;
      } else {
        // User doesn't exist, register
        const registerResponse = await fetch(
          "https://car-nextjs-api.cheatdev.online/register",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              username: username,
              email: email,
              password: dummyPassword,
              confirmed_password: dummyPassword,
            }),
          }
        );

        if (!registerResponse.ok) {
          const errData = await registerResponse.json();
          throw new Error(errData.message || "Registration failed.");
        }

        const registerData = await registerResponse.json();
        console.log("✅ Registered new user:", registerData);
        return registerData;
      }
    } catch (err) {
      console.error("Backend authentication error:", err);
      throw err;
    }
  };

  // Google login function
  const googleLogin = async () => {
    setError(null);
    setIsPending(true);

    try {
      const res = await signInWithPopup(auth, provider);
      if (!res) throw new Error("Google login failed.");

      // Authenticate with backend (try login first, then register)
      const backendResponse = await authenticateWithBackend(res.user);

      // Optional: Save token or user data from backend
      if (backendResponse.token) {
        // Store token securely (consider using httpOnly cookies in production)
        localStorage.setItem("token", backendResponse.token);
      }

      setUser(res.user); // Or merge with backendResponse.user if needed
    } catch (err) {
      console.error("Google login error:", err);
      setError(err.message || "Login failed.");

      // Sign out from Firebase if backend authentication fails
      try {
        await signOut(auth);
      } catch (signOutErr) {
        console.error("Failed to sign out after error:", signOutErr);
      }
    } finally {
      setIsPending(false);
    }
  };

  // Logout function
  const logout = async () => {
    setError(null);
    setIsPending(true);
    try {
      await signOut(auth);
      setUser(null);

      // Clear stored tokens/data
      localStorage.removeItem("token");

      console.log("User logged out.");
    } catch (err) {
      console.error("Logout error:", err);
      setError(err.message || "Logout failed.");
    } finally {
      setIsPending(false);
    }
  };

  return { googleLogin, logout, user, error, isPending };
};
