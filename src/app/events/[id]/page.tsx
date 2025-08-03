
"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { format } from "date-fns";
import { Timestamp } from "firebase/firestore";
import type { Event } from "@/lib/types";
import { Calendar, MapPin, Tag, ArrowLeft, Ticket, Users, ShieldAlert, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import CommentSection from "@/components/events/CommentSection";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

// Mock data to simulate fetching from Firestore
const MOCK_EVENTS: Event[] = [
    {
        id: "1",
        title: "Summer Music Festival",
        description: "Join us for a fantastic weekend of live music from a diverse lineup of artists. Enjoy the summer sun, great food, and unforgettable performances. This is a family-friendly event with activities for all ages. Don't forget your sunscreen!",
        date: Timestamp.fromDate(new Date("2024-08-15T18:00:00")),
        location: "Central Park, New York, NY",
        imageUrl: "https://placehold.co/1200x600.png",
        tags: ["Music", "Outdoor", "Festival", "Family Friendly", "Live Music"],
        createdBy: "admin1",
        createdAt: Timestamp.now(),
        ticketPrice: 75,
        ticketLimit: 500,
        ticketsBooked: 125,
    },
    {
        id: "2",
        title: "Tech Conference 2024",
        description: "The biggest tech conference of the year, featuring keynote speakers from industry giants, hands-on workshops, and unparalleled networking opportunities. Learn about the latest trends in AI, blockchain, and software development.",
        date: Timestamp.fromDate(new Date("2024-09-10T09:00:00")),
        location: "Moscone Center, San Francisco, CA",
        imageUrl: "https://placehold.co/1200x600.png",
        tags: ["Technology", "Conference", "Networking", "AI", "Software"],
        createdBy: "admin2",
        createdAt: Timestamp.now(),
        ticketPrice: 299,
        ticketLimit: 1000,
        ticketsBooked: 450,
    },
    {
        id: "3",
        title: "Local Art Exhibition",
        description: "Discover the vibrant art scene of our community. This exhibition features works from over 50 talented local artists, spanning painting, sculpture, photography, and mixed media. Meet the artists and purchase unique pieces.",
        date: Timestamp.fromDate(new Date("2024-07-20T11:00:00")),
        location: "Downtown Art Gallery",
        imageUrl: "https://placehold.co/1200x600.png",
        tags: ["Arts", "Exhibition", "Community", "Local Artists"],
        createdBy: "admin1",
        createdAt: Timestamp.now(),
        ticketPrice: 0, // Free event
        ticketLimit: 200,
        ticketsBooked: 88,
    },
    {
        id: "4",
        title: "Charity 5K Run",
        description: "Lace up your running shoes and run for a good cause! All proceeds from the event will go to support local children's charities. A fun and healthy way to give back to the community. All skill levels are welcome.",
        date: Timestamp.fromDate(new Date("2024-08-03T08:00:00")),
        location: "Riverside Park",
        imageUrl: "https://placehold.co/1200x600.png",
        tags: ["Sports", "Charity", "Health", "Running", "Community"],
        createdBy: "admin3",
        createdAt: Timestamp.now(),
        ticketPrice: 25,
        ticketLimit: 1500,
        ticketsBooked: 980,
    },
    {
        id: "5",
        title: "Gourmet Food Fair",
        description: "A paradise for food lovers! Taste the best dishes from local and international chefs. From street food to fine dining, there's something to satisfy every palate. Live cooking demonstrations and workshops available.",
        date: Timestamp.fromDate(new Date("2024-09-01T12:00:00")),
        location: "Exhibition Hall",
        imageUrl: "https://placehold.co/1200x600.png",
        tags: ["Food", "Community", "Family", "Gourmet"],
        createdBy: "admin2",
        createdAt: Timestamp.now(),
        ticketPrice: 50,
        ticketLimit: 800,
        ticketsBooked: 750,
    },
    {
        id: "6",
        title: "Outdoor Movie Night: Classic Cinema",
        description: "Enjoy a magical evening watching a classic film under the stars. Bring your blankets and snacks for a cozy movie experience in the park. A perfect night out for families, couples, and friends.",
        date: Timestamp.fromDate(new Date("2024-07-25T20:30:00")),
        location: "Community Green",
        imageUrl: "https://placehold.co/1200x600.png",
        tags: ["Movie", "Outdoor", "Community", "Classic Film"],
        createdBy: "admin1",
        createdAt: Timestamp.now(),
        ticketPrice: 10,
        ticketLimit: 300,
        ticketsBooked: 295,
    },
];

type EventPageProps = {
  params: { id: string };
};

export default function EventPage({ params }: EventPageProps) {
  const { user, userProfile, loading: authLoading } = useAuth();
  const router = useRouter();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push('/login');
      return;
    }

    const fetchEvent = async () => {
      setLoading(true);
      await new Promise(resolve => setTimeout(resolve, 500));
      const foundEvent = MOCK_EVENTS.find(e => e.id === params.id);
      if (foundEvent) {
        setEvent(foundEvent);
      } else {
        setNotFound(true);
      }
      setLoading(false);
    };
    fetchEvent();
  }, [params.id, user, authLoading, router]);

  if (loading || authLoading) {
    return (
        <div className="container mx-auto px-4 py-8 max-w-4xl">
            <Skeleton className="h-10 w-48 mb-8" />
            <Skeleton className="aspect-video w-full rounded-lg mb-8" />
            <div className="space-y-4">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-20 w-full" />
            </div>
        </div>
    );
  }

  if (notFound) {
    return (
      <div className="text-center py-20">
        <h1 className="text-4xl font-bold">404 - Event Not Found</h1>
        <p className="text-muted-foreground mt-4">The event you are looking for does not exist.</p>
        <Button asChild className="mt-8">
            <Link href="/">Back to Home</Link>
        </Button>
      </div>
    );
  }

  if (!event) return null;

  const ticketsAvailable = event.ticketLimit - event.ticketsBooked;
  const isUser = userProfile?.role === 'user';
  const isAdmin = userProfile?.role === 'admin';

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <Button asChild variant="ghost" className="mb-4">
            <Link href="/">
                <ArrowLeft className="mr-2 h-4 w-4"/>
                Back to all events
            </Link>
        </Button>
        <Card className="overflow-hidden">
            <div className="relative aspect-video w-full">
                <Image
                    src={event.imageUrl}
                    alt={event.title}
                    fill
                    className="object-cover"
                    data-ai-hint="event detail photo"
                />
            </div>
            <div className="p-6 md:p-8">
                <div className="grid md:grid-cols-3 gap-8">
                    <div className="md:col-span-2">
                        <h1 className="font-headline text-3xl md:text-4xl font-bold mb-4">{event.title}</h1>
                        
                        <div className="flex flex-wrap gap-x-6 gap-y-3 text-muted-foreground mb-6">
                            <div className="flex items-center">
                                <Calendar className="w-4 h-4 mr-2" />
                                <span>{format(event.date.toDate(), "EEEE, MMMM d, yyyy 'at' h:mm a")}</span>
                            </div>
                            <div className="flex items-center">
                                <MapPin className="w-4 h-4 mr-2" />
                                <span className="truncate">{event.location}</span>
                            </div>
                        </div>

                        <div className="prose prose-lg max-w-none text-foreground mb-8">
                            <p>{event.description}</p>
                        </div>

                        {event.tags && event.tags.length > 0 && (
                          <div className="flex items-start">
                             <Tag className="w-5 h-5 mr-3 mt-1 shrink-0 text-muted-foreground" />
                            <div className="flex flex-wrap gap-2">
                              {event.tags.map((tag) => (
                                <Badge key={tag} variant="secondary">{tag}</Badge>
                              ))}
                            </div>
                          </div>
                        )}
                    </div>
                    <div className="md:col-span-1">
                      {user ? (
                        <Card className="bg-secondary/50">
                            <CardContent className="p-6">
                                <h3 className="font-headline text-xl font-semibold mb-4">Book Your Spot</h3>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center text-foreground">
                                            <Ticket className="w-5 h-5 mr-2 text-primary" />
                                            <span className="font-medium">Price</span>
                                        </div>
                                        <span className="font-bold text-lg">
                                            {event.ticketPrice > 0 ? `$${event.ticketPrice.toFixed(2)}` : "Free"}
                                        </span>
                                    </div>
                                    <Separator />
                                     <div className="flex items-center justify-between">
                                        <div className="flex items-center text-foreground">
                                            <Users className="w-5 h-5 mr-2 text-primary" />
                                            <span className="font-medium">Tickets Left</span>
                                        </div>
                                        <span className={`font-bold text-lg ${ticketsAvailable < 20 ? 'text-destructive' : ''}`}>
                                            {ticketsAvailable > 0 ? `${ticketsAvailable}` : "Sold Out"}
                                        </span>
                                    </div>
                                </div>
                                <Button size="lg" className="w-full mt-6" disabled={ticketsAvailable <= 0 || !isUser}>
                                    {isAdmin && <ShieldAlert className="mr-2 h-4 w-4" />}
                                    {isAdmin ? "Admin View" : (ticketsAvailable > 0 ? "Book Now" : "Sold Out")}
                                </Button>
                                {!isUser && !isAdmin && (
                                  <p className="text-xs text-center mt-2 text-muted-foreground">
                                      Login as a user to book.
                                  </p>
                                )}
                                 {isAdmin && (
                                  <p className="text-xs text-center mt-2 text-muted-foreground">
                                      Admins cannot book tickets.
                                  </p>
                                )}
                            </CardContent>
                        </Card>
                      ) : (
                        <Card className="bg-secondary/50 text-center p-6">
                           <h3 className="font-headline text-xl font-semibold mb-2">Join This Event!</h3>
                           <p className="text-muted-foreground mb-4">Please log in to book your ticket and join the fun.</p>
                           <Button asChild>
                               <Link href="/login">Login to Book</Link>
                           </Button>
                        </Card>
                      )}
                    </div>
                </div>
            </div>
        </Card>

        <div className="mt-12">
            <h2 className="text-2xl font-headline font-semibold mb-6">Community Discussion</h2>
            <CommentSection eventId={event.id} />
        </div>
      </div>
    </div>
  );
}
