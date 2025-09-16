"use client";

import { useIsAuthenticated, useIsLoading, useUser } from "@/store/userStore";
import { Button } from "@/components/retroui/Button";
import { useRouter } from "next/navigation";

export default function Home() {
  const isAuthenticated = useIsAuthenticated();
  const isLoading = useIsLoading();
  const user = useUser();
  const router = useRouter();

  console.log("User:", user);
  console.log("Is Authenticated:", isAuthenticated);
  console.log("Is Loading:", isLoading);

  const handleSignIn = () => {
    window.location.href = "/api/auth/linkedin/start";
  };

  // Redirect to dashboard if already authenticated
  if (isAuthenticated && user && !isLoading) {
    router.push("/dashboard");
    return null;
  }

  if (!isAuthenticated && !isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div>Loading...</div>
      </div>
    );
  }
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div>Loading...</div>
      </div>
    );
  }

  return (
    <div>
      <Button onClick={handleSignIn}>Sign In with LinkedIn</Button>
    </div>
  );
}
