import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";

export type UserRole = "student" | "servant" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  grade?: string;
  church: string;
  phone?: string;
  photoUrl?: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  updateUser: (updates: Partial<User>) => void;
}

const AUTH_KEY = "@ess_auth_user";

const MOCK_USERS: { email: string; password: string; user: User }[] = [
  {
    email: "student@church.com",
    password: "password",
    user: {
      id: "1",
      name: "Pola Hany",
      email: "student@church.com",
      role: "student",
      grade: "Grade 12",
      church: "Church of Archangel Michael",
    },
  },
  {
    email: "servant@church.com",
    password: "password",
    user: {
      id: "2",
      name: "Mark Girgis",
      email: "servant@church.com",
      role: "servant",
      church: "Church of Archangel Michael",
    },
  },
  {
    email: "sarah@church.com",
    password: "password",
    user: {
      id: "4",
      name: "Sarah Nabil",
      email: "sarah@church.com",
      role: "servant",
      church: "Church of Archangel Michael",
    },
  },
  {
    email: "peter@church.com",
    password: "password",
    user: {
      id: "5",
      name: "Peter Samir",
      email: "peter@church.com",
      role: "servant",
      church: "Church of Archangel Michael",
    },
  },
  {
    email: "admin@church.com",
    password: "password",
    user: {
      id: "3",
      name: "Father Bishoy",
      email: "admin@church.com",
      role: "admin",
      church: "Church of Archangel Michael",
    },
  },
];

export const ALL_SERVANTS = MOCK_USERS
  .filter((u) => u.user.role === "servant")
  .map((u) => ({ id: u.user.id, name: u.user.name, email: u.user.email }));

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: true,
  login: async () => {},
  logout: () => {},
  updateUser: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  async function loadUser() {
    try {
      const stored = await AsyncStorage.getItem(AUTH_KEY);
      if (stored) {
        setUser(JSON.parse(stored));
      }
    } catch {
    } finally {
      setIsLoading(false);
    }
  }

  async function login(email: string, password: string) {
    const match = MOCK_USERS.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );
    if (!match) {
      throw new Error("Invalid email or password");
    }
    setUser(match.user);
    await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(match.user));
  }

  function logout() {
    setUser(null);
    AsyncStorage.removeItem(AUTH_KEY);
  }

  function updateUser(updates: Partial<User>) {
    if (!user) return;
    const updated = { ...user, ...updates };
    setUser(updated);
    AsyncStorage.setItem(AUTH_KEY, JSON.stringify(updated));
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
