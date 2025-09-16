import { NextResponse } from "next/server";
import { SignJWT } from "jose";
import UserService from "@/services/UserService";

async function exchangeCodeForToken(code: string, redirectUri: string) {
  const clientId = process.env.LINKEDIN_CLIENT_ID!;
  const clientSecret = process.env.LINKEDIN_CLIENT_SECRET!;

  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    redirect_uri: redirectUri,
    client_id: clientId,
    client_secret: clientSecret,
  });

  const resp = await fetch("https://www.linkedin.com/oauth/v2/accessToken", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  if (!resp.ok) {
    const text = await resp.text();
    throw new Error(`Token exchange failed: ${resp.status} ${text}`);
  }
  return resp.json();
}

async function fetchLinkedInProfile(accessToken: string) {
  // Use OpenID Connect userinfo endpoint since we're using openid scope
  const userInfoResp = await fetch("https://api.linkedin.com/v2/userinfo", {
    headers: { 
      Authorization: `Bearer ${accessToken}`,
      'Accept': 'application/json'
    },
  });

  if (!userInfoResp.ok) {
    const errorText = await userInfoResp.text();
    console.error(`LinkedIn userinfo API error: ${userInfoResp.status} ${userInfoResp.statusText}`, errorText);
    throw new Error(`Failed to fetch LinkedIn profile: ${userInfoResp.status} ${userInfoResp.statusText}`);
  }

  const userInfo = await userInfoResp.json();
  console.log("LinkedIn userinfo response:", JSON.stringify(userInfo, null, 2));
  
  return { 
    userInfo,
    // Map OpenID Connect userinfo response to our expected format
    me: {
      id: userInfo.sub,
      localizedFirstName: userInfo.given_name,
      localizedLastName: userInfo.family_name,
    },
    email: userInfo.email
  };
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const origin = url.origin;

  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");

  if (!code || !state) {
    return new NextResponse("Missing code or state", { status: 400 });
  }

  // Validate state from cookie
  const reqCookies = request.headers.get("cookie") || "";
  const parsed = Object.fromEntries(
    reqCookies
      .split(";")
      .map((c: string) => c.trim().split("="))
      .filter((kv: string[]) => kv.length === 2)
  );
  const storedState = parsed["li_oauth_state"];
  if (!storedState || storedState !== state) {
    const fail = NextResponse.redirect(`${origin}/?error=state_mismatch`);
    // clear the bad state cookie
    fail.cookies.set("li_oauth_state", "", { path: "/", maxAge: 0 });
    return fail;
  }

  const redirectUri = `${origin}/api/auth/linkedin/callback`;

  try {
    const tokenResponse = await exchangeCodeForToken(code, redirectUri);
    const accessToken = tokenResponse.access_token as string;

    const { me, email } = await fetchLinkedInProfile(accessToken);

    // Create or update user in database
    const dbUser = await UserService.upsertUser({
      linkedinId: me.id,
      firstName: me.localizedFirstName,
      lastName: me.localizedLastName,
      email,
      provider: "linkedin"
    });

    // Create user object for JWT (using database user data)
    const user = {
      id: dbUser.linkedinId,
      firstName: dbUser.firstName,
      lastName: dbUser.lastName,
      email: dbUser.email,
      provider: dbUser.provider,
      _id: dbUser._id?.toString(), // Include MongoDB ID for future reference
    };

    const secret = new TextEncoder().encode(process.env.SESSION_SECRET || "change-me");
    const jwt = await new SignJWT({ user, provider: "linkedin" })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setExpirationTime("7d")
      .sign(secret);

    const response = NextResponse.redirect(`${origin}/dashboard`);
    response.cookies.set("session", jwt, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    response.cookies.set("li_oauth_state", "", { path: "/", maxAge: 0 });

    return response;
  } catch (e: unknown) {
    const errorMessage = e instanceof Error ? e.message : "unknown";
    console.error("LinkedIn OAuth callback error:", errorMessage);
    const url = new URL(request.url);
    // Surface a compact hint in query for faster debugging
    const hint = encodeURIComponent(errorMessage.slice(0, 120));
    return NextResponse.redirect(`${url.origin}/?error=oauth_exchange_failed&hint=${hint}`);
  }
}



