
"use client";

import { Bookmark } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function SavedEventsPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-headline font-semibold mb-8">My Saved Events</h1>
        <div className="text-center py-20 text-muted-foreground bg-card rounded-lg flex flex-col items-center justify-center">
            <Bookmark className="w-16 h-16 mb-4 text-muted-foreground/50" />
            <h3 className="text-xl font-semibold mb-2">Login to See Your Saved Events</h3>
            <p className="mb-6">Once you're logged in, all the events you save will appear here.</p>
             <Button asChild>
                <Link href="/login">Login</Link>
            </Button>
        </div>
    </div>
  );
}
