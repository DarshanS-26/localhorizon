
"use client";

import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Timestamp, GeoPoint, addDoc, collection } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import SuggestTags from "@/components/events/SuggestTags";
import { Badge } from "@/components/ui/badge";
import { Calendar as CalendarIcon, Loader2, X as XIcon, Image as ImageIcon, Upload } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/context/AuthContext";
import { getStorageInstance } from "@/lib/firebase-client";
import { Progress } from "@/components/ui/progress";
import Image from 'next/image';

const eventSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  date: z.date({ required_error: "A date is required." }),
  time: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, { message: "Invalid time format. Use HH:MM" }),
  location: z.string().min(3, "Location is required"),
  imageUrl: z.string().min(1, "An image is required"), // Validated by presence of imageFile
  tags: z.array(z.string()).min(1, "At least one tag is required"),
  ticketPrice: z.coerce.number().min(0, "Price must be a positive number"),
  ticketLimit: z.coerce.number().int().min(1, "Ticket limit must be at least 1"),
});

type FormValues = z.infer<typeof eventSchema>;

export default function CreateEventPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { user, db } = useAuth();
  const storage = getStorageInstance();
  const [tags, setTags] = useState<string[]>([]);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'uploading' | 'creating'>('idle');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<FormValues>({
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

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const previewUrl = URL.createObjectURL(file);
      setImagePreview(previewUrl);
      form.setValue("imageUrl", file.name, { shouldValidate: true });
    }
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview(null);
    form.setValue("imageUrl", "", { shouldValidate: true });
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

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

  const handleImageUpload = (): Promise<string> => {
    if (!imageFile) return Promise.reject("No image file selected.");
    if (!storage) return Promise.reject("Firebase Storage is not available.");
    
    return new Promise((resolve, reject) => {
      const storageRef = ref(storage, `events/${Date.now()}_${imageFile.name}`);
      const uploadTask = uploadBytesResumable(storageRef, imageFile);

      uploadTask.on(
        'state_changed',
        (snapshot) => {
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          setUploadProgress(progress);
        },
        (error) => {
          console.error("Upload failed:", error);
          setUploadProgress(null);
          reject(new Error("Image upload failed. Please try again."));
        },
        async () => {
          try {
            const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
            setUploadProgress(null);
            resolve(downloadURL);
          } catch (error) {
            reject(new Error("Could not get image URL. Please try again."));
          }
        }
      );
    });
  };

  async function onSubmit(values: FormValues) {
    if (!user || !db) {
        toast({ title: "Not authenticated", description: "You must be logged in to create an event.", variant: "destructive" });
        return;
    }
    if (!imageFile) {
        form.setError("imageUrl", { type: "manual", message: "An image is required" });
        return;
    }

    try {
      setSubmitStatus('uploading');
      const imageUrl = await handleImageUpload();
      
      setSubmitStatus('creating');
      const [hours, minutes] = values.time.split(':').map(Number);
      const combinedDateTime = new Date(values.date);
      combinedDateTime.setHours(hours);
      combinedDateTime.setMinutes(minutes);

      const { time, ...valuesToSubmit } = values;

      await addDoc(collection(db, "events"), {
          ...valuesToSubmit,
          imageUrl: imageUrl, // Use the uploaded image URL
          date: Timestamp.fromDate(combinedDateTime),
          ticketsBooked: 0,
          createdBy: user.uid,
          createdAt: Timestamp.now(),
          coordinates: new GeoPoint(0,0), // Placeholder
      });

      toast({
          title: "Event Created!",
          description: `"${values.title}" has been successfully created.`,
      });
      router.push("/admin/dashboard");

    } catch(error: any) {
        console.error("Error creating event:", error);
        toast({ title: "Error", description: error.message || "Could not create event. Please try again.", variant: "destructive" });
    } finally {
        setSubmitStatus('idle');
    }
  }

  const isSubmitting = form.formState.isSubmitting || submitStatus !== 'idle';

  const getButtonText = () => {
    if (submitStatus === 'uploading') return `Uploading... ${uploadProgress ? Math.round(uploadProgress) : 0}%`;
    if (submitStatus === 'creating') return 'Creating Event...';
    return 'Create Event';
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Card className="max-w-3xl mx-auto">
        <CardHeader>
          <CardTitle className="font-headline text-3xl">Create a New Event</CardTitle>
          <CardDescription>Fill out the details below to post a new event for the community.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <fieldset disabled={isSubmitting} className="space-y-8">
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
                 
                <div className="space-y-4">
                  <Label>Event Image</Label>
                    {!imagePreview ? (
                        <div className="border-2 border-dashed border-muted-foreground/50 rounded-lg p-10 flex flex-col items-center justify-center text-center">
                            <ImageIcon className="h-12 w-12 text-muted-foreground mb-4" />
                            <h3 className="font-semibold mb-2">Upload an Image</h3>
                            <p className="text-muted-foreground text-sm mb-4">Click below to select an image for your event.</p>
                            <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()}>
                               <Upload className="mr-2 h-4 w-4" /> Select Image
                            </Button>
                            <Input
                                type="file"
                                className="hidden"
                                ref={fileInputRef}
                                onChange={handleImageChange}
                                accept="image/png, image/jpeg, image/gif, image/webp"
                            />
                        </div>
                    ) : (
                        <div className="relative group">
                            <Image src={imagePreview} alt="Event preview" width={800} height={450} className="rounded-lg object-cover w-full aspect-video" />
                            <div className="absolute top-2 right-2">
                                 <Button type="button" variant="destructive" size="icon" onClick={handleRemoveImage}>
                                    <XIcon className="h-4 w-4"/>
                                    <span className="sr-only">Remove Image</span>
                                </Button>
                            </div>
                        </div>
                    )}
                    {uploadProgress !== null && <Progress value={uploadProgress} className="w-full" />}
                    {form.formState.errors.imageUrl && <p className="text-sm text-destructive">{form.formState.errors.imageUrl.message}</p>}
                </div>

                <div className="space-y-4">
                  <Label>Tags</Label>
                  <SuggestTags description={description} onSuggest={handleSetTags} />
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
                    placeholder="Add tags and press enter..."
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
                          {form.formState.errors.date && <p className="text-sm text-destructive">{form.form_state.errors.date.message}</p>}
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
                        <Label htmlFor="ticketPrice">Ticket Price ($)</Label>
                        <Input id="ticketPrice" type="number" {...form.register("ticketPrice")} placeholder="e.g. 25" />
                        {form.formState.errors.ticketPrice && <p className="text-sm text-destructive">{form.formState.errors.ticketPrice.message}</p>}
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="ticketLimit">Ticket Limit</Label>
                        <Input id="ticketLimit" type="number" {...form.register("ticketLimit")} placeholder="e.g. 100"/>
                        {form.formState.errors.ticketLimit && <p className="text-sm text-destructive">{form.formState.errors.ticketLimit.message}</p>}
                    </div>
                </div>
            </fieldset>

            <div className="flex justify-end">
              <Button type="submit" size="lg" disabled={isSubmitting}>
                 {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                 {getButtonText()}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
