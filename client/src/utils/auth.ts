"use server";

import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { env } from '@/lib/env';

async function getSession() {
    const cookieStore = await cookies();
    const token = cookieStore.get('token')?.value;
    if (!token) return null;

    try {
        const response = await fetch(`${env.NEXT_PUBLIC_API_BASE}/api/v1/auth/me`, {
            method: 'GET',
            headers: { Authorization: `Bearer ${token}` },
            cache: 'no-store',
        });
        if (!response.ok) return null;
        const data = await response.json();
        return data.user ?? null;
    } catch {
        return null;
    }
}

export const requireSession = async () => {
    const user = await getSession();
    if (!user) redirect("/sign-in");
    return user;
};

export const requireNotSession = async () => {
    const user = await getSession();
    if (user) {
        if (user?.username) redirect('/dashboard');
        else redirect('/onboarding');
    }

    return user;
}

export const requireOnboarded = async () => {
    const user = await requireSession();
    if (!user?.username) redirect("/onboarding");
    return user;
};

export const requireOnboarding = async () => {
    const user = await requireSession();
    if (user?.username) redirect("/dashboard");
    return user;
};

export const getDBUser = async () => {
    const user = await getSession();
    if (!user) throw new Error('Not authenticated');
    return user;
};