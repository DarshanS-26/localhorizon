
"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import type { Event } from "@/lib/types";
import EventCard from "@/components/events/EventCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Bookmark } from "lucide-react";
import { Timestamp } from "firebase/firestore";

// Mock data to simulate fetching from Firestore
const MOCK_EVENTS: (Omit<Event, 'id'> & { id: string })[] = [
  {
    id: "1",
    title: "Summer Music Festival",
    description: "A fantastic weekend of live music from various artists.",
    date: Timestamp.fromDate(new Date("2024-08-15T18:00:00")),
    location: "Central Park, New York, NY",
    imageUrl: "https://placehold.co/600x400.png",
    tags: ["Music", "Outdoor", "Festival"],
  },
  {
    id: "2",
    title: "Tech Conference 2024",
    description: "The biggest tech conference of the year.",
    date: Timestamp.fromDate(new Date("2024-09-10T09:00:00")),
    location: "Moscone Center, San Francisco, CA",
    imageUrl: "https://placehold.co/600x400.png",
    tags: ["Technology", "Conference", "Networking"],
  },
  {
    id: "3",
    title: "Local Art Exhibition",
    description: "Featuring works from talented local artists.",
    date: Timestamp.fromDate(new Date("2024-07-20T11:00:00")),
    location: "Downtown Art Gallery",
    imageUrl: "https://placehold.co/600x400.png",
    tags: ["Arts", "Exhibition", "Community"],
  },
  {
    id: "4",
    title: "Charity 5K Run",
    description: "Run for a good cause!",
    date: Timestamp.fromDate(new Date("2024-08-03T08:00:00")),
    location: "Riverside Park",
    imageUrl: "https://placehold.co/600x400.png",
    tags: ["Sports", "Charity", "Health"],
  },
   {
    id: "5",
    title: "Gourmet Food Fair",
    description: "Taste the best food from local and international chefs.",
    date: Timestamp.fromDate(new Date("2024-09-01T12:00:00")),
    location: "Exhibition Hall",
    imageUrl: "https://placehold.co/600x400.png",
    tags: ["Food", "Community", "Family"],
  },
  {
    id: "6",
    title: "Outdoor Movie Night: Classic Cinema",
    description: "Watch a classic movie under the stars.",
    date: Timestamp.fromDate(new Date("2024-07-25T20:30:00")),
    location: "Community Green",
    imageUrl: "https://placehold.co/600x400.png",
    tags: ["Movie", "Outdoor", "Community"],
  },
];


export default function SavedEventsPage() {
  const { user, userProfile, loading: authLoading } = useAuth();
  const router = useRouter();
  const [savedEvents, setSavedEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Hardcoded saved events for demonstration as bookmarking is not implemented
  const MOCK_BOOKMARKED_IDS = ["1", "3"];

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push("/login");
      return;
    }

    const fetchSavedEvents = async () => {
        setLoading(true);
        // In a real app, you would fetch events from Firestore based on userProfile.bookmarkedEvents
        // For now, we filter the mock data
        await new Promise(resolve => setTimeout(resolve, 500));

        const bookmarkedEventIds = userProfile?.bookmarkedEvents?.length ? userProfile.bookmarkedEvents : MOCK_BOOKMARKED_IDS;
        
        const events = MOCK_EVENTS.filter(event => bookmarkedEventIds.includes(event.id));

        setSavedEvents(events as Event[]);
        setLoading(false);
    }
    
    fetchSavedEvents();

  }, [user, userProfile, authLoading, router]);

  if (authLoading || (!user && !authLoading)) {
    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-headline font-semibold mb-8">My Saved Events</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {Array.from({ length: 3 }).map((_, index) => (
                    <div key={index} className="space-y-4">
                        <Skeleton className="h-48 w-full" />
                        <Skeleton className="h-6 w-3/4" />
                        <Skeleton className="h-4 w-1/2" />
                        <Skeleton className="h-4 w-1/2" />
                    </div>
                ))}
            </div>
        </div>
    );
  }


  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-headline font-semibold mb-8">My Saved Events</h1>
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="space-y-4">
                    <Skeleton className="h-48 w-full" />
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-4 w-1/2" />
                </div>
            ))}
        </div>
      ) : savedEvents.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {savedEvents.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 text-muted-foreground bg-card rounded-lg flex flex-col items-center justify-center">
            <Bookmark className="w-16 h-16 mb-4 text-muted-foreground/50" />
            <h3 className="text-xl font-semibold mb-2">No Saved Events Yet</h3>
            <p>Your saved events will appear here. Start exploring and save some!</p>
        </div>
      )}
    </div>
  );
}
