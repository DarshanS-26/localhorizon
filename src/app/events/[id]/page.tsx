
"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { format } from "date-fns";
import { doc, getDoc, runTransaction, collection, addDoc, serverTimestamp } from "firebase/firestore";
import type { Event, UserProfile } from "@/lib/types";
import { Calendar, MapPin, Tag, ArrowLeft, Ticket, Users, ShieldAlert, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import CommentSection from "@/components/events/CommentSection";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/context/AuthContext";
import { useRouter, useParams } from "next/navigation";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { sendBookingConfirmation } from "@/ai/flows/send-booking-confirmation-flow";


export default function EventPage() {
  const { user, userProfile, setUserProfile, loading: authLoading, db } = useAuth();
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const eventId = params.id as string;
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [isBooking, setIsBooking] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push('/login');
      return;
    }
     if (!db) {
      setLoading(false);
      return;
    }

    const fetchEvent = async () => {
      setLoading(true);
      const eventDocRef = doc(db, "events", eventId);
      const eventDocSnap = await getDoc(eventDocRef);

      if (eventDocSnap.exists()) {
        setEvent({ id: eventDocSnap.id, ...eventDocSnap.data() } as Event);
      } else {
        setNotFound(true);
      }
      setLoading(false);
    };
    fetchEvent();
  }, [eventId, user, authLoading, router, db]);

  const handleBookNow = async () => {
    if (!db || !user || !userProfile || !event) return;
    setIsBooking(true);

    try {
      await runTransaction(db, async (transaction) => {
        const eventRef = doc(db, "events", eventId);
        const userRef = doc(db, "users", user.uid);
        
        const userDoc = await transaction.get(userRef);
        const eventDoc = await transaction.get(eventRef);

        if (!userDoc.exists()) {
          throw "User does not exist!";
        }
        if (!eventDoc.exists()) {
          throw "Event does not exist!";
        }

        const currentUserData = userDoc.data() as UserProfile;
        const currentEventData = eventDoc.data() as Event;
        
        // **Critical Check**: See if user already booked this event first.
        if (currentUserData.bookedEvents?.includes(eventId)) {
            throw "You have already booked this event.";
        }

        const newTicketsBooked = (currentEventData.ticketsBooked || 0) + 1;
        if (newTicketsBooked > currentEventData.ticketLimit) {
          throw "Sorry, this event is sold out!";
        }

        // Update event with new booking count
        transaction.update(eventRef, { ticketsBooked: newTicketsBooked });

        // Update user's bookedEvents list
        const newBookedEvents = [...(currentUserData.bookedEvents || []), eventId];
        transaction.update(userRef, { bookedEvents: newBookedEvents });
        
        // Create a booking record
        const bookingRef = doc(collection(db, "bookings"));
        transaction.set(bookingRef, {
          userId: user.uid,
          eventId: eventId,
          eventTitle: currentEventData.title,
          eventDate: currentEventData.date,
          quantity: 1,
          amountPaid: currentEventData.ticketPrice,
          paymentStatus: 'success',
          timestamp: serverTimestamp(),
        });
      });
      
      // Update local state to reflect the changes
      setEvent(prev => prev ? { ...prev, ticketsBooked: prev.ticketsBooked + 1 } : null);
      setUserProfile(prev => prev ? { ...prev, bookedEvents: [...(prev.bookedEvents || []), eventId] } : null);

      toast({
        title: "Booking Successful!",
        description: `Your ticket for "${event.title}" has been confirmed.`,
      });

      // Asynchronously send confirmation email, no need to await
      sendBookingConfirmation({
          userEmail: user.email!,
          userName: userProfile.displayName || 'Valued Customer',
          eventTitle: event.title,
          eventDate: format(event.date.toDate(), "EEEE, MMMM d, yyyy 'at' h:mm a"),
          eventLocation: event.location
      }).catch(err => console.error("Email sending failed:", err));


    } catch (error: any) {
      console.error("Booking failed:", error);
      toast({
        title: "Booking Failed",
        description: typeof error === 'string' ? error : "Could not complete your booking. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsBooking(false);
    }
  };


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
  const eventDate = event.date && 'toDate' in event.date ? event.date.toDate() : new Date();
  const isAlreadyBooked = userProfile?.bookedEvents?.includes(eventId) ?? false;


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
                                <span>{format(eventDate, "EEEE, MMMM d, yyyy 'at' h:mm a")}</span>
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
                                            {event.ticketPrice > 0 ? `₹${event.ticketPrice.toFixed(2)}` : "Free"}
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
                                <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                        <Button size="lg" className="w-full mt-6" disabled={ticketsAvailable <= 0 || !isUser || isAlreadyBooked}>
                                             {isAdmin && <ShieldAlert className="mr-2 h-4 w-4" />}
                                              {isBooking && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                             {isAdmin ? "Admin View" : 
                                                 isAlreadyBooked ? "Already Booked" :
                                                 ticketsAvailable > 0 ? "Book Now" : "Sold Out"}
                                        </Button>
                                    </AlertDialogTrigger>
                                     <AlertDialogContent>
                                        <AlertDialogHeader>
                                        <AlertDialogTitle>Confirm Your Booking</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            You are about to book a ticket for <span className="font-bold">{event.title}</span>.
                                            The total amount is <span className="font-bold">₹{event.ticketPrice.toFixed(2)}</span>.
                                        </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                        <AlertDialogAction onClick={handleBookNow}>
                                            Confirm & Book
                                        </AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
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
            <CommentSection eventId={eventId} />
        </div>
      </div>
    </div>
  );
}
