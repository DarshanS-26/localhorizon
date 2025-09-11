
"use client";

import { useState, useEffect } from "react";
import { collection, query, where, getDocs, orderBy, doc, updateDoc, arrayUnion, arrayRemove } from "firebase/firestore";
import type { Event, UserProfile } from "@/lib/types";
import EventCard from "./EventCard";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/context/AuthContext";
import { Button } from "../ui/button";
import Link from "next/link";
import { LogIn } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type EventListClientProps = {
  searchTerm?: string;
};

export default function EventListClient({ searchTerm = "" }: EventListClientProps) {
  const { user, userProfile, loading: authLoading, db } = useAuth();
  const { toast } = useToast();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [localUserProfile, setLocalUserProfile] = useState<UserProfile | null>(userProfile);

  useEffect(() => {
    setLocalUserProfile(userProfile);
  }, [userProfile]);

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
  
  const handleBookmarkToggle = async (eventId: string) => {
    if (!user || !db || !localUserProfile) {
        toast({ title: "Please log in", description: "You need to be logged in to save events.", variant: "destructive" });
        return;
    }

    const userDocRef = doc(db, "users", user.uid);
    const isBookmarked = localUserProfile.bookmarkedEvents?.includes(eventId);

    try {
        if (isBookmarked) {
            await updateDoc(userDocRef, {
                bookmarkedEvents: arrayRemove(eventId)
            });
            setLocalUserProfile(prev => ({
              ...prev!,
              bookmarkedEvents: prev!.bookmarkedEvents?.filter(id => id !== eventId)
            }));
            toast({ title: "Event Unsaved", description: "Removed from your saved events." });
        } else {
            await updateDoc(userDocRef, {
                bookmarkedEvents: arrayUnion(eventId)
            });
             setLocalUserProfile(prev => ({
              ...prev!,
              bookmarkedEvents: [...(prev!.bookmarkedEvents || []), eventId]
            }));
            toast({ title: "Event Saved!", description: "You can find it in your saved events." });
        }
    } catch (error) {
        console.error("Error updating bookmarks:", error);
        toast({ title: "Error", description: "Could not update your saved events.", variant: "destructive" });
    }
  };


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
            <EventCard 
              key={event.id} 
              event={event} 
              isBookmarked={localUserProfile?.bookmarkedEvents?.includes(event.id) ?? false}
              onBookmarkToggle={handleBookmarkToggle}
              isLoggedIn={!!user}
            />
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
