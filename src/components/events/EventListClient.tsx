
"use client";

import { useState, useEffect } from "react";
import { Timestamp } from "firebase/firestore";
import type { Event } from "@/lib/types";
import EventCard from "./EventCard";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/context/AuthContext";
import { Button } from "../ui/button";
import Link from "next/link";
import { LogIn } from "lucide-react";

// Mock data to simulate fetching from Firestore
const MOCK_EVENTS: Event[] = [
  {
    id: "1",
    title: "Summer Music Festival",
    description: "A fantastic weekend of live music from various artists.",
    date: Timestamp.fromDate(new Date("2024-08-15T18:00:00")),
    location: "Central Park, New York, NY",
    imageUrl: "https://placehold.co/600x400.png",
    tags: ["Music", "Outdoor", "Festival"],
    createdBy: "admin1",
    createdAt: Timestamp.now(),
    ticketPrice: 75,
    ticketLimit: 500,
    ticketsBooked: 125,
  },
  {
    id: "2",
    title: "Tech Conference 2024",
    description: "The biggest tech conference of the year.",
    date: Timestamp.fromDate(new Date("2024-09-10T09:00:00")),
    location: "Moscone Center, San Francisco, CA",
    imageUrl: "https://placehold.co/600x400.png",
    tags: ["Technology", "Conference", "Networking"],
    createdBy: "admin2",
    createdAt: Timestamp.now(),
    ticketPrice: 299,
    ticketLimit: 1000,
    ticketsBooked: 450,
  },
  {
    id: "3",
    title: "Local Art Exhibition",
    description: "Featuring works from talented local artists.",
    date: Timestamp.fromDate(new Date("2024-07-20T11:00:00")),
    location: "Downtown Art Gallery",
    imageUrl: "https://placehold.co/600x400.png",
    tags: ["Arts", "Exhibition", "Community"],
    createdBy: "admin1",
    createdAt: Timestamp.now(),
    ticketPrice: 0,
    ticketLimit: 200,
    ticketsBooked: 88,
  },
  {
    id: "4",
    title: "Charity 5K Run",
    description: "Run for a good cause!",
    date: Timestamp.fromDate(new Date("2024-08-03T08:00:00")),
    location: "Riverside Park",
    imageUrl: "https://placehold.co/600x400.png",
    tags: ["Sports", "Charity", "Health"],
    createdBy: "admin3",
    createdAt: Timestamp.now(),
    ticketPrice: 25,
    ticketLimit: 1500,
    ticketsBooked: 980,
  },
   {
    id: "5",
    title: "Gourmet Food Fair",
    description: "Taste the best food from local and international chefs.",
    date: Timestamp.fromDate(new Date("2024-09-01T12:00:00")),
    location: "Exhibition Hall",
    imageUrl: "https://placehold.co/600x400.png",
    tags: ["Food", "Community", "Family"],
    createdBy: "admin2",
    createdAt: Timestamp.now(),
    ticketPrice: 50,
    ticketLimit: 800,
    ticketsBooked: 750,
  },
  {
    id: "6",
    title: "Outdoor Movie Night: Classic Cinema",
    description: "Watch a classic movie under the stars.",
    date: Timestamp.fromDate(new Date("2024-07-25T20:30:00")),
    location: "Community Green",
    imageUrl: "https://placehold.co/600x400.png",
    tags: ["Movie", "Outdoor", "Community"],
    createdBy: "admin1",
    createdAt: Timestamp.now(),
    ticketPrice: 10,
    ticketLimit: 300,
    ticketsBooked: 295,
  },
];

type EventListClientProps = {
  searchTerm?: string;
};

export default function EventListClient({ searchTerm = "" }: EventListClientProps) {
  const { user, loading: authLoading } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      setLoading(false);
      setEvents([]);
      return;
    }

    const fetchEvents = async () => {
      setLoading(true);
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const filteredEvents = MOCK_EVENTS.filter(event => {
        const categoryMatch = filter === 'all' || event.tags.map(t => t.toLowerCase()).includes(filter);
        const searchMatch = searchTerm.trim() === "" ||
            event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            event.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
            event.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
        
        return categoryMatch && searchMatch;
      });

      setEvents(filteredEvents as Event[]);
      setLoading(false);
    };

    fetchEvents();
  }, [filter, searchTerm, user, authLoading]);

  const categories = ["all", "music", "technology", "arts", "sports", "food"];

  if (authLoading) {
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
      {loading ? (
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
