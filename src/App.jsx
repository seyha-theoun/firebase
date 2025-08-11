import React from "react";
import { useLoginWithFacebook } from "./Implement/Facebook";
import { useLoginWithGoogle } from "./Implement/Google";
import { useLogin } from "./Implement/Github";

const App = () => {
  const {
    login: githubLogin,
    logout: githubLogout,
    isPending: githubPending,
    user: githubUser,
  } = useLogin();

  const {
    facebookLogin,
    logout: facebookLogout,
    isPending: facebookPending,
    user: facebookUser,
  } = useLoginWithFacebook();

  const {
    googleLogin,
    logout: googleLogout,
    isPending: googlePending,
    user: googleUser,
  } = useLoginWithGoogle();

  const currentUser = githubUser || facebookUser || googleUser;
  const isPending = githubPending || facebookPending || googlePending;

  const getProvider = () => {
    if (githubUser) return "GitHub";
    if (facebookUser) return "Facebook";
    if (googleUser) return "Google";
    return "";
  };

  const handleLogout = () => {
    if (githubUser) {
      githubLogout();
    } else if (facebookUser) {
      facebookLogout();
    } else if (googleUser) {
      googleLogout();
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 p-4">
      <h1 className="text-3xl font-bold mb-6">OAuth Login Demo</h1>

      {currentUser ? (
        <div className="text-center bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-2">
            Welcome, {currentUser.displayName || currentUser.email}!
          </h2>
          <p className="mb-4 text-gray-600">
            You are logged in with{" "}
            <span className="font-bold">{getProvider()}</span>
          </p>

          <div className="mb-4 flex justify-center items-center">
            {currentUser.photoURL ? (
              <img
                src={currentUser.photoURL}
                alt="Profile"
                className="w-12 h-12 rounded-full border-2 border-gray-300"
                onError={(e) => {
                  e.target.style.display = "none";
                  e.target.nextSibling.style.display = "flex";
                }}
              />
            ) : null}

            <div
              className={`w-12 h-12 rounded-full bg-blue-500 text-white flex items-center justify-center text-lg font-bold ${
                currentUser.photoURL ? "hidden" : "flex"
              }`}
            >
              {(currentUser.displayName || currentUser.email || "U")
                .charAt(0)
                .toUpperCase()}
            </div>
          </div>

          <button
            className="px-6 py-2 bg-red-500 hover:bg-red-600 text-white font-semibold rounded transition disabled:opacity-50"
            onClick={handleLogout}
            disabled={isPending}
          >
            {isPending ? "Signing out..." : "Sign Out"}
          </button>
        </div>
      ) : (
        <div className="space-y-6 bg-white p-6 rounded-lg shadow-md">
          <div className="text-center">
            <h2 className="text-xl font-semibold mb-2">Login with Google</h2>
            <button
              className="w-full px-4 py-2 bg-red-500 hover:bg-red-600 text-white font-semibold rounded transition disabled:opacity-50"
              onClick={googleLogin}
              disabled={googlePending}
            >
              {googlePending ? "Loading..." : "Login With Google"}
            </button>
          </div>

          <div className="text-center">
            <h2 className="text-xl font-semibold mb-2">Login with GitHub</h2>
            <button
              className="w-full px-4 py-2 bg-gray-800 hover:bg-gray-900 text-white font-semibold rounded transition disabled:opacity-50"
              onClick={githubLogin}
              disabled={githubPending}
            >
              {githubPending ? "Loading..." : "Login With GitHub"}
            </button>
          </div>

          <div className="text-center">
            <h2 className="text-xl font-semibold mb-2">Login with Facebook</h2>
            <button
              className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded transition disabled:opacity-50"
              onClick={facebookLogin}
              disabled={facebookPending}
            >
              {facebookPending ? "Loading..." : "Login With Facebook"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
