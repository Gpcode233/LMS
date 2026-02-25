import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const AuthContext = createContext(null);
const STORAGE_KEY = "edubridge_auth";
const USERS_KEY = "edubridge_users";
const DEFAULT_USERS = [
  {
    id: "demo-lecturer-1",
    name: "Demo Lecturer",
    email: "teacher@edubridge.com",
    password: "teacher123",
    role: "lecturer",
  },
  {
    id: "demo-student-1",
    name: "Demo Student",
    email: "student@edubridge.com",
    password: "student123",
    role: "student",
  },
];

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const bootstrap = async () => {
      try {
        const [storedUser, storedUsers] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEY),
          AsyncStorage.getItem(USERS_KEY),
        ]);
        const parsedStoredUsers = storedUsers ? JSON.parse(storedUsers) : [];

        // Keep existing users, while ensuring demo credentials are always available.
        const mergedUsersMap = new Map();
        [...DEFAULT_USERS, ...parsedStoredUsers].forEach((item) => {
          mergedUsersMap.set(item.email, item);
        });
        const mergedUsers = Array.from(mergedUsersMap.values());

        if (!storedUsers || mergedUsers.length !== parsedStoredUsers.length) {
          await AsyncStorage.setItem(USERS_KEY, JSON.stringify(mergedUsers));
        }

        if (storedUser) setUser(JSON.parse(storedUser));
        setUsers(mergedUsers);
      } finally {
        setLoading(false);
      }
    };

    bootstrap();
  }, []);

  const signup = async ({ name, email, password, role }) => {
    const normalizedEmail = email.trim().toLowerCase();
    const exists = users.some((u) => u.email === normalizedEmail);
    if (exists) {
      throw new Error("Email already registered");
    }

    const nextUser = {
      id: `u-${Date.now()}`,
      name: name.trim(),
      email: normalizedEmail,
      password,
      role,
    };
    const nextUsers = [...users, nextUser];

    setUsers(nextUsers);
    setUser(nextUser);
    await AsyncStorage.multiSet([
      [USERS_KEY, JSON.stringify(nextUsers)],
      [STORAGE_KEY, JSON.stringify(nextUser)],
    ]);
  };

  const login = async ({ email, password }) => {
    const normalizedEmail = email.trim().toLowerCase();
    const found = users.find((u) => u.email === normalizedEmail && u.password === password);
    if (!found) {
      throw new Error("Invalid email or password");
    }

    setUser(found);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(found));
  };

  const logout = async () => {
    setUser(null);
    await AsyncStorage.removeItem(STORAGE_KEY);
  };

  const value = useMemo(
    () => ({ user, users, loading, signup, login, logout }),
    [user, users, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
