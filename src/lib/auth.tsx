"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { auth, isFirebaseConfigured } from "./firebase";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut, 
  onAuthStateChanged, 
  setPersistence, 
  browserLocalPersistence 
} from "firebase/auth";

type AuthContextType = {
  isAuthenticated: boolean;
  isVerifying: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | null>(null);

const ADMIN_EMAIL = "admin@foodssden.com";
const ADMIN_PASSWORD = "admin123";
const AUTH_KEY = "foodssden_admin_auth";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isVerifying, setIsVerifying] = useState(true);

  // Set persistence and listen to auth state changes
  useEffect(() => {
    let unsubscribe = () => {};

    if (isFirebaseConfigured && auth) {
      // Set persistence to browserLocalPersistence
      setPersistence(auth, browserLocalPersistence)
        .then(() => {
          unsubscribe = onAuthStateChanged(auth, (user) => {
            if (user) {
              setIsAuthenticated(true);
            } else {
              setIsAuthenticated(false);
            }
            setIsVerifying(false);
          });
        })
        .catch((err) => {
          console.error("Auth persistence setup failed:", err);
          setIsVerifying(false);
        });
    } else {
      // Fallback localStorage verification
      const stored = localStorage.getItem(AUTH_KEY);
      if (stored === "true") {
        setIsAuthenticated(true);
      }
      setIsVerifying(false);
    }

    return () => unsubscribe();
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    if (isFirebaseConfigured && auth) {
      try {
        await signInWithEmailAndPassword(auth, email, password);
        setIsAuthenticated(true);
        return true;
      } catch (error: any) {
        console.warn("Sign-in failed, trying to auto-create demo user:", error.code);
        
        // If it's the demo account and fails (e.g. user-not-found), auto-create it for a seamless demo
        if (
          email === ADMIN_EMAIL && 
          password === ADMIN_PASSWORD && 
          (error.code === "auth/user-not-found" || error.code === "auth/invalid-credential" || error.code === "auth/invalid-email")
        ) {
          try {
            await createUserWithEmailAndPassword(auth, email, password);
            setIsAuthenticated(true);
            return true;
          } catch (createErr) {
            console.error("Failed to auto-create demo user:", createErr);
          }
        }
        return false;
      }
    } else {
      // Fallback local mode auth
      await new Promise((r) => setTimeout(r, 600)); // simulate network delay
      if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
        setIsAuthenticated(true);
        localStorage.setItem(AUTH_KEY, "true");
        return true;
      }
      return false;
    }
  };

  const logout = async () => {
    if (isFirebaseConfigured && auth) {
      try {
        await signOut(auth);
      } catch (err) {
        console.error("Failed to sign out of Firebase Auth:", err);
      }
    } else {
      localStorage.removeItem(AUTH_KEY);
    }
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, isVerifying, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
