
"use client";

import { useSearchParams } from "next/navigation";
import EventListClient from "@/components/events/EventListClient";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { LayoutDashboard } from "lucide-react";
import Search from "@/components/layout/Search";

export default function Home() {
  const searchParams = useSearchParams();
  const searchTerm = searchParams.get('q') || '';
  const { userProfile } = useAuth();

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-headline font-bold">Upcoming Events</h1>
          <p className="text-muted-foreground mt-1">Discover what's happening in your community.</p>
        </div>
        {userProfile?.role === 'admin' && (
          <Button asChild size="lg">
            <Link href="/admin/dashboard">
              <LayoutDashboard className="mr-2"/>
              Go to Admin Dashboard
            </Link>
          </Button>
        )}
      </div>
       <div className="md:hidden mb-8">
            <Search />
        </div>
      <EventListClient searchTerm={searchTerm} />
    </div>
  );
