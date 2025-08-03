
"use client";

import { useState, useEffect } from "react";
import { collection, query, where, getDocs, orderBy } from "firebase/firestore";
import type { Event } from "@/lib/types";
import EventCard from "./EventCard";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/context/AuthContext";
import { Button } from "../ui/button";
import Link from "next/link";
import { LogIn } from "lucide-react";

type EventListClientProps = {
  searchTerm?: string;
};

export default function EventListClient({ searchTerm = "" }: EventListClientProps) {
  const { user, loading: authLoading, db } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    // Wait for auth to be initialized and db to be available
    if (authLoading || !db) return;

    if (!user) {
      setLoading(false);
      setEvents([]);
      return;
    }

    const fetchEvents = async () => {
      setLoading(true);
      
      let eventsQuery = query(collection(db, "events"), orderBy("date", "asc"));

      // The filter logic needs to be adapted if categories are stored differently
      // This is a placeholder for tag-based filtering.
      // if (filter !== 'all') {
      //     eventsQuery = query(eventsQuery, where("tags", "array-contains", filter));
      // }

      const querySnapshot = await getDocs(eventsQuery);
      let fetchedEvents: Event[] = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Event));
      
      if (searchTerm.trim() !== "") {
        fetchedEvents = fetchedEvents.filter(event => 
            event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            event.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (event.tags && event.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase())))
        );
      }
      
      // Simple client-side category filter for demonstration
      if (filter !== 'all') {
        fetchedEvents = fetchedEvents.filter(event => 
          event.tags && event.tags.some(tag => tag.toLowerCase() === filter.toLowerCase())
        );
      }


      setEvents(fetchedEvents);
      setLoading(false);
    };

    fetchEvents();
  }, [filter, searchTerm, user, authLoading, db]);

  const categories = ["all", "music", "technology", "arts", "sports", "food", "community", "festival", "conference"];

  const isLoading = authLoading || loading;

  if (isLoading && !user) {
     return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="space-y-4">
                    <Skeleton className="h-48 w-full" />
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-4 w-1/2" />
                </div>
            ))}
        </div>
      );
  }

  if (!user) {
    return (
        <div className="text-center py-20 text-muted-foreground bg-card rounded-lg flex flex-col items-center justify-center">
            <LogIn className="w-16 h-16 mb-4 text-muted-foreground/50" />
            <h3 className="text-xl font-semibold mb-2">Welcome to Local Horizon</h3>
            <p className="mb-6">Please log in to discover amazing events happening near you.</p>
             <Button asChild>
                <Link href="/login">Login to Continue</Link>
            </Button>
        </div>
    );
  }

  return (
    <div>
        <div className="mb-8 flex justify-end">
            <Select onValueChange={setFilter} defaultValue="all">
                <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Filter by category" />
                </SelectTrigger>
                <SelectContent>
                    {categories.map(category => (
                        <SelectItem key={category} value={category}>
                            {category.charAt(0).toUpperCase() + category.slice(1)}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="space-y-4">
                    <Skeleton className="h-48 w-full" />
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-4 w-1/2" />
                </div>
            ))}
        </div>
      ) : events.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {events.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 text-muted-foreground bg-card rounded-lg">
            <h3 className="text-xl font-semibold mb-2">No Events Found</h3>
            <p>Try adjusting your search or filters.</p>
        </div>
      )}
    </div>
  );
}
