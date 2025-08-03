import Link from 'next/link';
import { CalendarDays, PlusCircle, Bookmark } from 'lucide-react';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { Button } from '@/components/ui/button';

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
        <nav className="hidden md:flex items-center space-x-6 text-sm font-medium">
            <Link href="/create-event" className="flex items-center gap-2 transition-colors hover:text-primary">
                <PlusCircle className="h-5 w-5" /> Create Event
            </Link>
            <Link href="/saved-events" className="flex items-center gap-2 transition-colors hover:text-primary">
                <Bookmark className="h-5 w-5" /> Saved Events
            </Link>
        </nav>
        <div className="flex flex-1 items-center justify-end space-x-4">
          <nav className="flex items-center space-x-2">
            <ThemeToggle />
             <Button asChild variant="outline">
                <Link href="/login">Login</Link>
            </Button>
            <Button asChild>
                <Link href="/signup">Sign Up</Link>
            </Button>
          </nav>
        </div>
      </div>
    </header>
  );
}
