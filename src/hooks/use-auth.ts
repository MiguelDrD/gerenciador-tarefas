import { useEffect, useState } from "react";
import { auth, subscribe, type User } from "@/lib/store";

export function useAuth() {
  const [user, setUser] = useState<User | null>(() => auth.current());
  useEffect(() => subscribe(() => setUser(auth.current())), []);
  return user;
}
