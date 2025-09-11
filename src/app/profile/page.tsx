
"use client";

import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, User, Mail, Shield, Bookmark, Ticket, CalendarPlus } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { useState, useEffect } from "react";
import type { Event, Booking } from "@/lib/types";
import { collection, query, where, getDocs } from "firebase/firestore";
import Link from "next/link";
import { format } from "date-fns";

function UserEvents({ userId }: { userId: string }) {
    const { db, userProfile } = useAuth();
    const [savedEvents, setSavedEvents] = useState<Event[]>([]);
    const [bookedTickets, setBookedTickets] = useState<Booking[]>([]);
    const [loadingSaved, setLoadingSaved] = useState(true);
    const [loadingBooked, setLoadingBooked] = useState(true);

    useEffect(() => {
        if (!db || !userProfile) {
            setLoadingSaved(false);
            setLoadingBooked(false);
            return;
        }

        // Fetch Saved Events
        const fetchSavedEvents = async () => {
            setLoadingSaved(true);
            const eventIds = userProfile.bookmarkedEvents || [];
            if (eventIds.length > 0) {
                const eventsQuery = query(collection(db, "events"), where("__name__", "in", eventIds));
                const snapshot = await getDocs(eventsQuery);
                const eventData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Event));
                setSavedEvents(eventData);
            } else {
                setSavedEvents([]);
            }
            setLoadingSaved(false);
        };
        
        // Fetch Booked Tickets
        const fetchBookedTickets = async () => {
            setLoadingBooked(true);
            const bookingsQuery = query(collection(db, "bookings"), where("userId", "==", userId));
            const snapshot = await getDocs(bookingsQuery);
            const bookingData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Booking));
            setBookedTickets(bookingData);
            setLoadingBooked(false);
        };
        
        fetchSavedEvents();
        fetchBookedTickets();

    }, [db, userProfile, userId]);

    return (
        <>
            <div className="mt-12">
                <h2 className="text-2xl font-headline font-semibold mb-6">Saved Events</h2>
                <Card>
                    {loadingSaved ? (
                         <CardContent className="p-10 text-center text-muted-foreground">
                            <Loader2 className="w-12 h-12 mx-auto mb-4 animate-spin" />
                            <h3 className="text-lg font-semibold">Loading Saved Events...</h3>
                        </CardContent>
                    ) : savedEvents.length > 0 ? (
                        <CardContent className="p-4">
                            <ul className="space-y-4">
                                {savedEvents.map(event => (
                                    <li key={event.id} className="flex justify-between items-center p-3 rounded-lg hover:bg-muted/50">
                                        <div>
                                            <Link href={`/events/${event.id}`} className="font-semibold hover:underline">{event.title}</Link>
                                            <p className="text-sm text-muted-foreground">{format(event.date.toDate(), "PPp")}</p>
                                        </div>
                                        <Badge variant="secondary">Saved</Badge>
                                    </li>
                                ))}
                            </ul>
                        </CardContent>
                    ) : (
                        <CardContent className="p-10 text-center text-muted-foreground">
                            <Bookmark className="w-12 h-12 mx-auto mb-4" />
                            <h3 className="text-lg font-semibold">No Saved Events</h3>
                            <p>You haven't saved any events yet. Start exploring and save the ones you like!</p>
                        </CardContent>
                    )}
                </Card>
            </div>
            
            <div className="mt-12">
                <h2 className="text-2xl font-headline font-semibold mb-6">My Bookings</h2>
                <Card>
                   {loadingBooked ? (
                         <CardContent className="p-10 text-center text-muted-foreground">
                            <Loader2 className="w-12 h-12 mx-auto mb-4 animate-spin" />
                            <h3 className="text-lg font-semibold">Loading Your Bookings...</h3>
                        </CardContent>
                    ) : bookedTickets.length > 0 ? (
                        <CardContent className="p-4">
                            <ul className="space-y-4">
                                {bookedTickets.map(booking => (
                                    <li key={booking.id} className="flex justify-between items-center p-3 rounded-lg hover:bg-muted/50">
                                        <div>
                                            <Link href={`/events/${booking.eventId}`} className="font-semibold hover:underline">{booking.eventTitle}</Link>
                                            <p className="text-sm text-muted-foreground">{format(booking.eventDate.toDate(), "PPp")}</p>
                                        </div>
                                        <Badge variant="default">Booked</Badge>
                                    </li>
                                ))}
                            </ul>
                        </CardContent>
                    ) : (
                        <CardContent className="p-10 text-center text-muted-foreground">
                            <Ticket className="w-12 h-12 mx-auto mb-4" />
                            <h3 className="text-lg font-semibold">No Booked Tickets</h3>
                            <p>You haven't booked any tickets yet. Find an event and book your spot!</p>
                        </CardContent>
                    )}
                </Card>
            </div>
        </>
    );
}

function AdminEvents({ userId }: { userId: string }) {
    const { db } = useAuth();
    const [events, setEvents] = useState<Event[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!db || !userId) return;

        const fetchAdminEvents = async () => {
            setLoading(true);
            const eventsQuery = query(collection(db, "events"), where("createdBy", "==", userId));
            const snapshot = await getDocs(eventsQuery);
            const eventData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Event));
            setEvents(eventData);
            setLoading(false);
        };

        fetchAdminEvents();
    }, [db, userId]);

    return (
         <div className="mt-12">
            <h2 className="text-2xl font-headline font-semibold mb-6">Events Created</h2>
            <Card>
                {loading ? (
                    <CardContent className="p-10 text-center text-muted-foreground">
                        <Loader2 className="w-12 h-12 mx-auto mb-4 animate-spin" />
                        <h3 className="text-lg font-semibold">Loading Your Events...</h3>
                    </CardContent>
                ) : events.length > 0 ? (
                     <CardContent className="p-4">
                        <ul className="space-y-4">
                            {events.map(event => (
                                <li key={event.id} className="flex justify-between items-center p-3 rounded-lg hover:bg-muted/50">
                                    <div>
                                        <Link href={`/events/${event.id}`} className="font-semibold hover:underline">{event.title}</Link>
                                        <p className="text-sm text-muted-foreground">{format(event.date.toDate(), "PPp")}</p>
                                    </div>
                                    <Badge variant="outline">{event.ticketsBooked} / {event.ticketLimit} booked</Badge>
                                </li>
                            ))}
                        </ul>
                    </CardContent>
                ) : (
                    <CardContent className="p-10 text-center text-muted-foreground">
                        <CalendarPlus className="w-12 h-12 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold">No Events Created Yet</h3>
                        <p>You haven't created any events. Go to the dashboard to create one!</p>
                    </CardContent>
                )}
            </Card>
        </div>
    );
}


export default function ProfilePage() {
    const { user, userProfile, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && !user) {
            router.push('/login');
        }
    }, [user, loading, router]);


    if (loading || !user || !userProfile) {
        return (
            <div className="flex justify-center items-center h-64">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }
    
    const getInitials = (name?: string | null) => {
        if (!name) return 'U';
        return name.split(' ').map((n) => n[0]).join('').substring(0, 2).toUpperCase();
    };

    return (
        <div className="container mx-auto px-4 py-8 max-w-4xl">
            <h1 className="text-3xl font-headline font-semibold mb-8">My Profile</h1>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-1">
                    <Card>
                        <CardContent className="p-6 flex flex-col items-center text-center">
                            <Avatar className="h-24 w-24 mb-4">
                                <AvatarImage src={userProfile.photoURL ?? ''} alt={userProfile.displayName ?? ''} />
                                <AvatarFallback className="text-3xl">{getInitials(userProfile.displayName)}</AvatarFallback>
                            </Avatar>
                            <h2 className="text-xl font-semibold">{userProfile.displayName}</h2>
                            <p className="text-muted-foreground text-sm">{user.email}</p>
                            <Badge variant={userProfile.role === 'admin' ? 'destructive' : 'secondary'} className="mt-4 capitalize">
                                {userProfile.role}
                            </Badge>
                        </CardContent>
                    </Card>
                </div>
                <div className="md:col-span-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>Account Details</CardTitle>
                            <CardDescription>Your personal information.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                           <div className="flex items-center">
                               <User className="w-5 h-5 mr-3 text-muted-foreground" />
                               <span>{userProfile.displayName}</span>
                           </div>
                           <Separator />
                           <div className="flex items-center">
                               <Mail className="w-5 h-5 mr-3 text-muted-foreground" />
                               <span>{user.email}</span>
                           </div>
                           <Separator />
                           <div className="flex items-center">
                               <Shield className="w-5 h-5 mr-3 text-muted-foreground" />
                               <span className="capitalize">{userProfile.role} Account</span>
                           </div>
                        </CardContent>
                    </Card>
                </div>
            </div>

            {userProfile.role === 'admin' ? <AdminEvents userId={user.uid} /> : <UserEvents userId={user.uid} />}
        </div>
    );
}
