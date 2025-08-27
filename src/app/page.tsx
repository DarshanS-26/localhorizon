
"use client";

import { useSearchParams } from "next/navigation";
import EventListClient from "@/components/events/EventListClient";

export default function Home() {
  const searchParams = useSearchParams();
  const searchTerm = searchParams.get('q') || '';

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-headline font-bold">Upcoming Events</h1>
          <p className="text-muted-foreground mt-1">Discover what's happening in your community.</p>
        </div>
      </div>
      <EventListClient searchTerm={searchTerm} />
    </div>
  );
}
