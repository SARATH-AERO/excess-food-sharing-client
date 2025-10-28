import { createContext, useEffect, useState } from "react";
import PropTypes from "prop-types";
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from "firebase/auth";
import auth from "../config/AuthConfig";
import axios from "axios";

export const AllContext = createContext();

const Authprovider = ({ children }) => {
  const googleProvider = new GoogleAuthProvider();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // ✅ STEP 1: base URL for backend
  const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  // Authentication functions
  const googleSignInWithPopup = () => {
    setLoading(true);
    return signInWithPopup(auth, googleProvider);
  };

  const registerUser = (email, password) => {
    setLoading(true);
    return createUserWithEmailAndPassword(auth, email, password);
  };

  const userUpdateOnSignUp = (userInfo) => {
    return updateProfile(auth.currentUser, userInfo);
  };

  const userLogIn = (email, password) => {
    setLoading(true);
    return signInWithEmailAndPassword(auth, email, password);
  };

  const userlogOut = () => {
    setLoading(true);
    return signOut(auth);
  };

  // ✅ STEP 2: handle Firebase auth state
  useEffect(() => {
    const unSubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);

      const userEmail = currentUser?.email;

      // ✅ STEP 3: set or remove JWT token
      if (currentUser) {
        axios
          .post(`${BASE_URL}/jwt`, { email: userEmail }, { withCredentials: true })
          .then((res) => {
            console.log("✅ Token set:", res.data);
          })
          .catch((err) => {
            console.error("❌ Error setting token:", err);
          });
      } else {
        axios
          .post(`${BASE_URL}/logout`, {}, { withCredentials: true })
          .then((res) => {
            console.log("🔒 Token removed:", res.data);
          })
          .catch((err) => {
            console.error("❌ Error removing token:", err);
          });
      }
    });

    return () => unSubscribe();
  }, [BASE_URL]);

  const allInfo = {
    user,
    setUser,
    loading,
    googleSignInWithPopup,
    registerUser,
    userLogIn,
    userlogOut,
    userUpdateOnSignUp,
  };

  return <AllContext.Provider value={allInfo}>{children}</AllContext.Provider>;
};

Authprovider.propTypes = {
  children: PropTypes.node,
};

export default Authprovider;
