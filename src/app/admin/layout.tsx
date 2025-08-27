
"use client";

import { useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { Loader2, ShieldAlert } from 'lucide-react';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { userProfile, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!userProfile) {
        // Not logged in or profile not loaded, redirect to home
        router.replace('/');
      } else if (userProfile.role !== 'admin') {
        // Logged in, but not an admin
        router.replace('/');
      }
    }
  }, [userProfile, loading, router]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Verifying permissions...</p>
      </div>
    );
  }

  if (userProfile?.role !== 'admin') {
    // This state will be shown briefly before the redirect happens.
    // Or if the logic somehow fails, it provides a clear message.
    return (
        <div className="flex flex-col items-center justify-center min-h-screen p-4 text-center">
            <ShieldAlert className="h-16 w-16 text-destructive mb-4" />
            <h1 className="text-3xl font-bold">Access Denied</h1>
            <p className="mt-2 text-muted-foreground">
                You do not have permission to view this page. Redirecting...
            </p>
      </div>
    )
  }

  // If loading is false and user is an admin, render the children
  return <>{children}</>;
}
