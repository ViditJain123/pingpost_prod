"use client";
import { useEffect } from "react";
import { useUserStore } from "@/store/userStore";

export default function CallbackPage() {
  const initializeFromSession = useUserStore((state) => state.initializeFromSession);

  useEffect(() => {
    const url = new URL(window.location.href);
    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state");
    
    if (!code || !state) {
      window.location.replace("/");
      return;
    }
    
    const target = `/api/auth/linkedin/callback?code=${encodeURIComponent(code)}&state=${encodeURIComponent(state)}`;
    
    // Handle the OAuth callback
    fetch(target, { 
      method: 'GET',
      credentials: 'include' // Include cookies
    }).then(async (response) => {
      if (response.redirected || response.ok) {
        // Refresh the user store with the new session
        await initializeFromSession();
        window.location.replace("/dashboard");
      } else {
        window.location.replace("/?error=auth_failed");
      }
    }).catch(() => {
      window.location.replace("/?error=auth_failed");
    });
  }, [initializeFromSession]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-gray-600">Signing you in…</p>
      </div>
    </div>
  );
}




