
"use client";

import Link from 'next/link';
import { CalendarDays, Bookmark, LayoutDashboard } from 'lucide-react';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import UserNav from './UserNav';
import { useAuth } from '@/context/AuthContext';
import Search from './Search';

function MainNavLinks() {
    const { userProfile } = useAuth();

    return (
        <nav className="hidden md:flex items-center space-x-6 text-sm font-medium">
            {userProfile?.role === 'admin' ? (
                <Link href="/admin/dashboard" className="flex items-center gap-2 transition-colors hover:text-primary font-semibold text-primary">
                    <LayoutDashboard className="h-5 w-5" /> Admin Dashboard
                </Link>
            ) : (
                userProfile && (
                    <Link href="/saved-events" className="flex items-center gap-2 transition-colors hover:text-primary">
                        <Bookmark className="h-5 w-5" /> Saved Events
                    </Link>
                )
            )}
        </nav>
    )
}


export default function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <Link href="/" className="mr-6 flex items-center space-x-2">
          <CalendarDays className="h-6 w-6 text-primary" />
          <span className="hidden font-headline text-lg font-bold sm:inline-block">
            Local Horizon
          </span>
        </Link>
        <div className="hidden md:flex flex-grow">
            <MainNavLinks />
        </div>
        <div className="flex flex-1 items-center justify-center md:justify-end space-x-4">
          <div className="w-full max-w-sm">
             <Search />
          </div>
          <nav className="flex items-center space-x-2">
            <ThemeToggle />
            <UserNav />
          </nav>
        </div>
      </div>
    </header>
  );
}
