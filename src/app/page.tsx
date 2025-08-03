
"use client";

import { useState } from "react";
import EventListClient from "@/components/events/EventListClient";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function Home() {
  const [searchTerm, setSearchTerm] = useState("");
  const { user, loading } = useAuth();

  return (
    <div className="container mx-auto px-4 py-8">
      <section className="text-center py-16 md:py-24 bg-card rounded-lg shadow-md mb-12">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-4xl md:text-6xl font-headline font-bold text-primary mb-4">
            Discover Your Next Local Horizon
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground mb-8">
            From community gatherings to can't-miss concerts, find what's happening just around the corner. What are you looking for?
          </p>
          { !loading && user && (
            <div className="relative max-w-lg mx-auto">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                type="search"
                placeholder="Search for events by title, tag, or location..."
                className="w-full pl-12 pr-4 py-6 text-base"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
          )}
        </div>
      </section>

      <section>
        <h2 className="text-3xl font-headline font-semibold mb-6">Nearby Events</h2>
        <EventListClient searchTerm={searchTerm} />
      </section>
    </div>
  );
}
