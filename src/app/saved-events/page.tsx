
"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { Bookmark, Loader2 } from "lucide-react";
import { collection, query, where, getDocs, doc, onSnapshot, arrayRemove, updateDoc } from "firebase/firestore";
import type { Event, UserProfile } from "@/lib/types";
import EventCard from "@/components/events/EventCard";
import { useToast } from "@/hooks/use-toast";

export default function SavedEventsPage() {
  const { user, userProfile, loading, db } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const [savedEvents, setSavedEvents] = useState<Event[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [localUserProfile, setLocalUserProfile] = useState<UserProfile | null>(userProfile);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    setLocalUserProfile(userProfile);
  }, [userProfile]);

  useEffect(() => {
    if (!user || !db || !userProfile?.bookmarkedEvents || userProfile.bookmarkedEvents.length === 0) {
      setLoadingEvents(false);
      setSavedEvents([]);
      return;
    }
    
    setLoadingEvents(true);
    const eventCollection = collection(db, "events");
    // Firestore 'in' query is limited to 10 items. For more, we need multiple queries.
    // This implementation handles up to 30 bookmarks for simplicity.
    const bookmarkedIds = userProfile.bookmarkedEvents;
    const fetchPromises = [];
    for (let i = 0; i < bookmarkedIds.length; i += 10) {
        const chunk = bookmarkedIds.slice(i, i + 10);
        if (chunk.length > 0) {
            fetchPromises.push(getDocs(query(eventCollection, where("__name__", "in", chunk))));
        }
    }

    Promise.all(fetchPromises).then(snapshots => {
        const events: Event[] = [];
        snapshots.forEach(snapshot => {
            snapshot.docs.forEach(doc => {
                events.push({ id: doc.id, ...doc.data() } as Event);
            });
        });
        setSavedEvents(events);
        setLoadingEvents(false);
    }).catch(error => {
        console.error("Error fetching saved events:", error);
        toast({ title: "Error", description: "Could not fetch saved events.", variant: "destructive" });
        setLoadingEvents(false);
    });

  }, [user, db, userProfile?.bookmarkedEvents, toast]);
  
  const handleBookmarkToggle = async (eventId: string) => {
    if (!user || !db || !localUserProfile) return;
    const userDocRef = doc(db, "users", user.uid);
    try {
        await updateDoc(userDocRef, { bookmarkedEvents: arrayRemove(eventId) });
        // No need to update local state as the onSnapshot listener on AuthContext will do it.
        toast({ title: "Event Unsaved", description: "Removed from your saved events." });
    } catch (error) {
        console.error("Error unsaving event:", error);
        toast({ title: "Error", description: "Could not unsave event.", variant: "destructive" });
    }
  };

  const isLoading = loading || loadingEvents;

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-headline font-semibold mb-8">My Saved Events</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="space-y-4">
                    <div className="h-48 w-full bg-muted animate-pulse rounded-lg" />
                    <div className="h-6 w-3/4 bg-muted animate-pulse rounded-md" />
                    <div className="h-4 w-1/2 bg-muted animate-pulse rounded-md" />
                </div>
            ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-headline font-semibold mb-8">My Saved Events</h1>
        {savedEvents.length > 0 ? (
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
             {savedEvents.map(event => (
                <EventCard 
                    key={event.id}
                    event={event}
                    isBookmarked={true}
                    onBookmarkToggle={handleBookmarkToggle}
                    isLoggedIn={!!user}
                />
             ))}
           </div>
        ) : (
            <div className="text-center py-20 text-muted-foreground bg-card rounded-lg flex flex-col items-center justify-center">
                <Bookmark className="w-16 h-16 mb-4 text-muted-foreground/50" />
                <h3 className="text-xl font-semibold mb-2">No Saved Events Yet</h3>
                <p className="mb-6">When you save an event, it will appear here.</p>
            </div>
        )}
    </div>
  );
}
