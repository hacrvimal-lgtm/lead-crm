import { NextResponse } from 'next/server';
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionToken,
  isAdminAuthenticated,
} from '@/lib/auth';
import { fetchAdminSettings } from '@/lib/data';

export const dynamic = 'force-dynamic';

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  return NextResponse.json({ authenticated });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const pin = typeof body.pin === 'string' ? body.pin.trim() : '';

    if (!/^[0-9]{4}$/.test(pin)) {
      return NextResponse.json(
        { error: 'Please enter a valid 4-digit PIN.' },
        { status: 400 }
      );
    }

    const settings = await fetchAdminSettings();
    if (pin !== settings.admin_pin) {
      return NextResponse.json({ error: 'Incorrect Admin PIN.' }, { status: 401 });
    }

    const token = createAdminSessionToken();
    const response = NextResponse.json({ authenticated: true });
    response.cookies.set({
      name: ADMIN_COOKIE_NAME,
      value: token,
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : 'Login failed. Ensure supabase/schema.sql has been executed.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ authenticated: false });
  response.cookies.delete(ADMIN_COOKIE_NAME);
  return response;
}
