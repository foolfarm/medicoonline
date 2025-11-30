import { useQuery } from "@tanstack/react-query";
import type { User } from "@shared/schema";

// Reference: blueprint:javascript_log_in_with_replit

export function useAuth() {
  const { data: user, isLoading, error } = useQuery<User>({
    queryKey: ["/api/auth/user"],
    retry: false,
  });

  const hasActiveSubscription = 
    user?.subscriptionStatus === "active" || 
    user?.subscriptionStatus === "trialing";

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    hasActiveSubscription,
    subscriptionStatus: user?.subscriptionStatus || "none",
    error,
  };
}
