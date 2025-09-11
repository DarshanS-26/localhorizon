
"use client";

import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, User, Mail, Shield, Bookmark, Ticket } from "lucide-react";
import { Separator } from "@/components/ui/separator";

export default function ProfilePage() {
    const { user, userProfile, loading } = useAuth();
    const router = useRouter();

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    if (!user || !userProfile) {
        router.push('/login');
        return null;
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

             <div className="mt-12">
                <h2 className="text-2xl font-headline font-semibold mb-6">Saved Events</h2>
                 <Card>
                    <CardContent className="p-10 text-center text-muted-foreground">
                        <Bookmark className="w-12 h-12 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold">No Saved Events</h3>
                        <p>You haven't saved any events yet. Start exploring and save the ones you like!</p>
                    </CardContent>
                </Card>
            </div>
            
            <div className="mt-12">
                <h2 className="text-2xl font-headline font-semibold mb-6">My Bookings</h2>
                 <Card>
                    <CardContent className="p-10 text-center text-muted-foreground">
                        <Ticket className="w-12 h-12 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold">No Booked Tickets</h3>
                        <p>You haven't booked any tickets yet. Find an event and book your spot!</p>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
