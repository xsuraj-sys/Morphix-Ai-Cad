'use client';

import { GoogleOAuthProvider } from '@react-oauth/google';

export function Providers({ children }: { children: React.ReactNode }) {
    // Try to use environment variable, fallback to a mock client ID for testing if none is provided
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "1765100021-mkvjtd7oat4rscshdf091k3pqum2to0u.apps.googleusercontent.com";

    return (
        <GoogleOAuthProvider clientId={clientId}>
            {children}
        </GoogleOAuthProvider>
    );
}
