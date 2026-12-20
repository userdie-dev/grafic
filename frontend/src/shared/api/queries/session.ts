import { useGetDevice } from "@/app/store/device.hooks";

// Separate caches by credential without exposing tokens in query keys.
const sessions = new Map<string, number>();
export const useSession = () => {
  const token = useGetDevice()?.token;
  if (!token) return undefined;
  if (!sessions.has(token)) sessions.set(token, sessions.size + 1);
  return sessions.get(token);
};

