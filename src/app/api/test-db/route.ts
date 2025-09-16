import { NextResponse } from 'next/server';
import UserService from '@/services/UserService';

export async function GET() {
  try {
    const stats = await UserService.getUserStats();
    return NextResponse.json({
      message: 'Database connection successful',
      stats
    });
  } catch (error) {
    console.error('Database connection error:', error);
    return NextResponse.json(
      { 
        error: 'Database connection failed',
        details: error instanceof Error ? error.message : 'Unknown error'
      }, 
      { status: 500 }
    );
  }
}