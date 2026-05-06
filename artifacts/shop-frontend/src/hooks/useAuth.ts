import { useState, useEffect, useCallback } from "react";
import { setAuthTokenGetter, useGetMe, getGetMeQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

const TOKEN_KEY = "shop_token";

setAuthTokenGetter(() => localStorage.getItem(TOKEN_KEY));

export function useAuth() {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
  const queryClient = useQueryClient();

  const meQuery = useGetMe({
    query: {
      enabled: !!token,
      retry: false,
      queryKey: getGetMeQueryKey(),
    },
  });

  const login = useCallback((newToken: string) => {
    localStorage.setItem(TOKEN_KEY, newToken);
    setToken(newToken);
    setTimeout(() => window.location.reload(), 100);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    queryClient.clear();
    window.location.href = "/";
  }, [queryClient]);

  const user = meQuery.data?.user ?? null;
  const isAdmin = user?.role === "admin";

  useEffect(() => {
    if (meQuery.isError) {
      localStorage.removeItem(TOKEN_KEY);
      setToken(null);
    }
  }, [meQuery.isError]);

  return { token, user, isAdmin, login, logout, isLoading: meQuery.isLoading };
}
