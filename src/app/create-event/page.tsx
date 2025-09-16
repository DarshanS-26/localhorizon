
"use client";

import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Timestamp, GeoPoint, addDoc, collection } from 'firebase/firestore';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import SuggestTags from "@/components/events/SuggestTags";
import { Badge } from "@/components/ui/badge";
import { Calendar as CalendarIcon, Loader2, X as XIcon } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/context/AuthContext";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormField, FormItem, FormControl, FormMessage } from "@/components/ui/form";

const eventSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  date: z.date({ required_error: "A date is required." }),
  time: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, { message: "Invalid time format. Use HH:MM" }),
  location: z.string().min(3, "Location is required"),
  imageUrl: z.string().url("Please enter a valid URL"),
  category: z.string({ required_error: "Please select a category." }),
  tags: z.array(z.string()).min(1, "At least one tag is required"),
  ticketPrice: z.coerce.number().min(0, "Price must be a positive number"),
  ticketLimit: z.coerce.number().int().min(1, "Ticket limit must be at least 1"),
});

const categories = ["music", "technology", "arts", "sports", "food", "community", "festival", "conference"];

export default function CreateEventPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { user, db } = useAuth();
  const [tags, setTags] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<z.infer<typeof eventSchema>>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      title: "",
      description: "",
      date: new Date(),
      time: "18:00",
      location: "",
      imageUrl: "",
      tags: [],
      ticketPrice: 0,
      ticketLimit: 100,
    },
  });

  const description = form.watch("description");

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
  
  const handleCategoryChange = (category: string) => {
      form.setValue("category", category, { shouldValidate: true });
      if (category && !tags.includes(category)) {
          const otherTags = tags.filter(t => !categories.includes(t));
          const newTags = [category, ...otherTags];
          setTags(newTags);
          form.setValue("tags", newTags, { shouldValidate: true });
      }
  }

  async function onSubmit(values: z.infer<typeof eventSchema>) {
    if (!user || !db) {
        toast({ title: "Not authenticated", description: "You must be logged in to create an event.", variant: "destructive" });
        return;
    }
    setIsLoading(true);
    try {
        const [hours, minutes] = values.time.split(':').map(Number);
        const combinedDateTime = new Date(values.date);
        combinedDateTime.setHours(hours);
        combinedDateTime.setMinutes(minutes);

        const { time, ...valuesToSubmit } = values;

        await addDoc(collection(db, "events"), {
            ...valuesToSubmit,
            date: Timestamp.fromDate(combinedDateTime),
            ticketsBooked: 0,
            createdBy: user.uid,
            createdAt: Timestamp.now(),
            coordinates: new GeoPoint(0,0) // Placeholder for now
        });
        toast({
            title: "Event Created!",
            description: `"${values.title}" has been successfully created.`,
        });
        router.push("/admin/dashboard");
    } catch(error) {
        console.error("Error creating event:", error);
        toast({ title: "Error", description: "Could not create event. Please try again.", variant: "destructive" });
    } finally {
        setIsLoading(false);
    }
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Card className="max-w-3xl mx-auto">
        <CardHeader>
          <CardTitle className="font-headline text-3xl">Create a New Event</CardTitle>
          <CardDescription>Fill out the details below to post a new event for the community.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <div className="space-y-2">
                <Label htmlFor="title">Event Title</Label>
                <Input id="title" {...form.register("title")} placeholder="e.g. Summer Music Festival" />
                {form.formState.errors.title && <p className="text-sm text-destructive">{form.formState.errors.title.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Event Description</Label>
                <Textarea id="description" {...form.register("description")} placeholder="Describe your event..." rows={5} />
                {form.formState.errors.description && <p className="text-sm text-destructive">{form.formState.errors.description.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="imageUrl">Event Image URL</Label>
                <Input id="imageUrl" {...form.register("imageUrl")} placeholder="https://example.com/image.png" />
                {form.formState.errors.imageUrl && <p className="text-sm text-destructive">{form.formState.errors.imageUrl.message}</p>}
              </div>

              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <Label>Event Category</Label>
                    <Select onValueChange={handleCategoryChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a category for your event" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {categories.map(category => (
                          <SelectItem key={category} value={category}>
                            {category.charAt(0).toUpperCase() + category.slice(1)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="space-y-4">
                <Label>Tags</Label>
                <SuggestTags description={description} onSuggest={handleSetTags} />
                <div className="flex flex-wrap gap-2">
                  {tags.map(tag => (
                    <Badge key={tag} variant={categories.includes(tag) ? "default" : "secondary"} className="pl-3 pr-1 py-1 text-sm">
                      {tag}
                      <button type="button" onClick={() => removeTag(tag)} className="ml-2 rounded-full hover:bg-muted-foreground/20 p-0.5">
                        <XIcon className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
                <Input 
                  placeholder="Add more tags and press enter..."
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
                  <Input id="location" {...form.register("location")} placeholder="e.g. Central Park, New York" />
                  {form.formState.errors.location && <p className="text-sm text-destructive">{form.formState.errors.location.message}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                      <Label htmlFor="ticketPrice">Ticket Price (₹)</Label>
                      <Input id="ticketPrice" type="number" {...form.register("ticketPrice")} placeholder="e.g. 500" />
                      {form.formState.errors.ticketPrice && <p className="text-sm text-destructive">{form.formState.errors.ticketPrice.message}</p>}
                  </div>
                  <div className="space-y-2">
                      <Label htmlFor="ticketLimit">Ticket Limit</Label>
                      <Input id="ticketLimit" type="number" {...form.register("ticketLimit")} placeholder="e.g. 100"/>
                      {form.formState.errors.ticketLimit && <p className="text-sm text-destructive">{form.formState.errors.ticketLimit.message}</p>}
                  </div>
              </div>

              <div className="flex justify-end">
                <Button type="submit" size="lg" disabled={isLoading}>
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Create Event
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}

    