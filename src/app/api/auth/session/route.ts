import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';
import UserService from '@/services/UserService';

type SessionPayload = {
  user?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    provider: string;
  };
  [key: string]: unknown;
};

async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get('session')?.value;
  if (!token) return null;
  
  try {
    const secret = new TextEncoder().encode(process.env.SESSION_SECRET || 'change-me');
    const { payload } = await jwtVerify(token, secret);
    return payload as SessionPayload;
  } catch {
    return null;
  }
}

export async function GET(request: Request) {
  try {
    const session = await getSession();
    
    if (session?.user) {
      // Optional: Get fresh user data from database
      const url = new URL(request.url);
      const refresh = url.searchParams.get('refresh') === 'true';
      
      if (refresh && session.user.id) {
        try {
          const dbUser = await UserService.findByLinkedInId(session.user.id);
          if (dbUser) {
            // Return fresh user data from database
            const freshUser = {
              id: dbUser.linkedinId,
              firstName: dbUser.firstName,
              lastName: dbUser.lastName,
              email: dbUser.email,
              provider: dbUser.provider,
              _id: dbUser._id?.toString(),
            };
            return NextResponse.json({ user: freshUser });
          }
        } catch (dbError) {
          console.error('Database error when fetching fresh user data:', dbError);
          // Fall back to session data if database is unavailable
        }
      }
      
      return NextResponse.json({ user: session.user });
    } else {
      return NextResponse.json({ user: null }, { status: 401 });
    }
  } catch (error) {
    console.error('Session check error:', error);
    return NextResponse.json({ error: 'Session check failed' }, { status: 500 });
  }
}