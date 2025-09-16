import { NextResponse } from "next/server";

function generateRandomState(length = 32) {
  const charset = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let result = "";
  const values = new Uint32Array(length);
  crypto.getRandomValues(values);
  for (let i = 0; i < length; i++) {
    result += charset[values[i] % charset.length];
  }
  return result;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const origin = url.origin;

  const clientId = process.env.LINKEDIN_CLIENT_ID;
  if (!clientId) {
    return new NextResponse("Server misconfigured: missing LINKEDIN_CLIENT_ID", { status: 500 });
  }

  const redirectUri = `${origin}/api/auth/linkedin/callback`;
  const state = generateRandomState(24);

  const scope = encodeURIComponent("openid profile email");
  const authorizeUrl =
    `https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${encodeURIComponent(
      clientId
    )}&redirect_uri=${encodeURIComponent(redirectUri)}&state=${encodeURIComponent(state)}&scope=${scope}`;

  const response = NextResponse.redirect(authorizeUrl);
  response.cookies.set("li_oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 5 * 60,
  });

  return response;
}





