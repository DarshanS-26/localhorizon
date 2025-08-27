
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
    if (loading) {
      return; // Do nothing while loading
    }
    if (!userProfile) {
      router.replace('/login');
    } else if (userProfile.role !== 'admin') {
      router.replace('/');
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

  if (userProfile?.role === 'admin') {
    return <>{children}</>;
  }

  // This state will be shown briefly before the redirect happens.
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
