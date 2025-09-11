
"use client";

import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { Timestamp, doc, getDoc, updateDoc } from 'firebase/firestore';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Calendar as CalendarIcon, Loader2, X as XIcon, ArrowLeft, Image as ImageIcon } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/context/AuthContext";
import { Skeleton } from "@/components/ui/skeleton";
import type { Event } from "@/lib/types";
import Link from "next/link";
import NextImage from 'next/image';

const eventSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  date: z.date({ required_error: "A date is required." }),
  time: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, { message: "Invalid time format. Use HH:MM" }),
  location: z.string().min(3, "Location is required"),
  tags: z.array(z.string()).min(1, "At least one tag is required"),
  ticketPrice: z.coerce.number().min(0, "Price must be a positive number"),
  ticketLimit: z.coerce.number().int().min(1, "Ticket limit must be at least 1"),
});

export default function EditEventPage() {
  const router = useRouter();
  const params = useParams();
  const eventId = params.id as string;
  const { toast } = useToast();
  const { db } = useAuth();
  const [tags, setTags] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [imageUrl, setImageUrl] = useState<string>("");

  const form = useForm<z.infer<typeof eventSchema>>({
    resolver: zodResolver(eventSchema),
  });

  useEffect(() => {
    if (!eventId || !db) return;

    const fetchEvent = async () => {
        setIsFetching(true);
        const eventDocRef = doc(db, "events", eventId);
        const eventDocSnap = await getDoc(eventDocRef);

        if (eventDocSnap.exists()) {
            const eventData = eventDocSnap.data() as Event;
            const date = eventData.date.toDate();
            form.reset({
                ...eventData,
                date: date,
                time: format(date, "HH:mm"),
            });
            setTags(eventData.tags);
            setImageUrl(eventData.imageUrl);
        } else {
            toast({ title: "Error", description: "Event not found.", variant: "destructive" });
            router.push('/admin/dashboard');
        }
        setIsFetching(false);
    };

    fetchEvent();
  }, [eventId, db, form, router, toast]);


  const handleSetTags = (newTags: string[]) => {
    const updatedTags = Array.from(new Set([...tags, ...newTags]));
    setTags(updatedTags);
    form.setValue("tags", updatedTags, { shouldValidate: true });
  };
  
  const removeTag = (tagToRemove: string) => {
    const updatedTags = tags.filter(tag => tag !== tagToRemove);
    setTags(updatedTags);
    form.setValue("tags", updatedTags, { shouldValidate: true });
  }

  async function onSubmit(values: z.infer<typeof eventSchema>) {
    if (!db) {
        toast({ title: "Error", description: "Database not available.", variant: "destructive" });
        return;
    }
    setIsLoading(true);
    try {
        const eventRef = doc(db, "events", eventId);
        
        const [hours, minutes] = values.time.split(':').map(Number);
        const combinedDateTime = new Date(values.date);
        combinedDateTime.setHours(hours);
        combinedDateTime.setMinutes(minutes);

        const { time, ...valuesToSubmit } = values;
        
        await updateDoc(eventRef, {
            ...valuesToSubmit,
            date: Timestamp.fromDate(combinedDateTime),
        });

        toast({
            title: "Event Updated!",
            description: `"${values.title}" has been successfully updated.`,
        });
        router.push("/admin/dashboard");

    } catch(error) {
        console.error("Error updating event:", error);
        toast({ title: "Error", description: "Could not update event. Please try again.", variant: "destructive" });
    } finally {
        setIsLoading(false);
    }
  }
  
  if (isFetching) {
    return (
      <div className="container mx-auto px-4 py-8">
         <div className="max-w-3xl mx-auto space-y-8">
            <Skeleton className="h-6 w-48 mb-4" />
            <Skeleton className="h-10 w-1/2" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-12 w-full" />
            <div className="grid grid-cols-2 gap-8">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
            </div>
             <Skeleton className="h-12 w-32 ml-auto" />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
        <Button asChild variant="ghost" className="mb-4">
            <Link href="/admin/dashboard">
                <ArrowLeft className="mr-2 h-4 w-4"/>
                Back to Dashboard
            </Link>
        </Button>
      <Card className="max-w-3xl mx-auto">
        <CardHeader>
          <CardTitle className="font-headline text-3xl">Edit Event</CardTitle>
          <CardDescription>Update the details for this event.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="space-y-2">
              <Label htmlFor="title">Event Title</Label>
              <Input id="title" {...form.register("title")} />
              {form.formState.errors.title && <p className="text-sm text-destructive">{form.formState.errors.title.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Event Description</Label>
              <Textarea id="description" {...form.register("description")} rows={5} />
               {form.formState.errors.description && <p className="text-sm text-destructive">{form.formState.errors.description.message}</p>}
            </div>

            <div className="space-y-2">
                <Label>Event Image</Label>
                {imageUrl ? (
                    <div className="relative">
                        <NextImage src={imageUrl} alt="Current event image" width={800} height={450} className="rounded-lg object-cover w-full aspect-video" />
                    </div>
                ) : (
                    <div className="border-2 border-dashed border-muted-foreground/50 rounded-lg p-10 flex flex-col items-center justify-center text-center">
                        <ImageIcon className="h-12 w-12 text-muted-foreground mb-4" />
                        <p className="text-muted-foreground text-sm">No image was provided for this event.</p>
                    </div>
                )}
                 <p className="text-xs text-muted-foreground">To change the image, please create a new event.</p>
            </div>
            
            <div className="space-y-4">
              <Label>Tags</Label>
              <div className="flex flex-wrap gap-2">
                {tags.map(tag => (
                  <Badge key={tag} variant="secondary" className="pl-3 pr-1 py-1 text-sm">
                    {tag}
                    <button type="button" onClick={() => removeTag(tag)} className="ml-2 rounded-full hover:bg-muted-foreground/20 p-0.5">
                      <XIcon className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
              <Input 
                placeholder="Add a tag and press enter"
                onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        const newTag = e.currentTarget.value.trim();
                        if (newTag) {
                           handleSetTags([newTag]);
                           e.currentTarget.value = "";
                        }
                    }
                }}
              />
              {form.formState.errors.tags && <p className="text-sm text-destructive">{form.formState.errors.tags.message}</p>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2 col-span-2 sm:col-span-1">
                    <Label htmlFor="date">Date</Label>
                     <Controller
                        control={form.control}
                        name="date"
                        render={({ field }) => (
                         <Popover>
                            <PopoverTrigger asChild>
                              <Button
                                variant={"outline"}
                                className={cn(
                                  "w-full justify-start text-left font-normal",
                                  !field.value && "text-muted-foreground"
                                )}
                              >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                              <Calendar
                                mode="single"
                                selected={field.value}
                                onSelect={field.onChange}
                                initialFocus
                              />
                            </PopoverContent>
                          </Popover>
                        )}
                      />
                      {form.formState.errors.date && <p className="text-sm text-destructive">{form.formState.errors.date.message}</p>}
                  </div>
                   <div className="space-y-2 col-span-2 sm:col-span-1">
                    <Label htmlFor="time">Time</Label>
                    <Input id="time" {...form.register("time")} placeholder="HH:MM" />
                    {form.formState.errors.time && <p className="text-sm text-destructive">{form.formState.errors.time.message}</p>}
                  </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <Input id="location" {...form.register("location")} />
                {form.formState.errors.location && <p className="text-sm text-destructive">{form.formState.errors.location.message}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                    <Label htmlFor="ticketPrice">Ticket Price ($)</Label>
                    <Input id="ticketPrice" type="number" {...form.register("ticketPrice")} />
                    {form.formState.errors.ticketPrice && <p className="text-sm text-destructive">{form.formState.errors.ticketPrice.message}</p>}
                </div>
                <div className="space-y-2">
                    <Label htmlFor="ticketLimit">Ticket Limit</Label>
                    <Input id="ticketLimit" type="number" {...form.register("ticketLimit")} />
                    {form.formState.errors.ticketLimit && <p className="text-sm text-destructive">{form.formState.errors.ticketLimit.message}</p>}
                </div>
            </div>

            <div className="flex justify-end">
              <Button type="submit" size="lg" disabled={isLoading}>
                 {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Update Event
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
