"use client";

import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Timestamp, GeoPoint, addDoc, collection } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import SuggestTags from "@/components/events/SuggestTags";
import { Badge } from "@/components/ui/badge";
import { Calendar as CalendarIcon, Loader2, Upload, X as XIcon } from "lucide-react";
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
  location: z.string().min(3, "Location is required"),
  imageUrl: z.string().url().optional(), // ✅ no base64 required
  tags: z.array(z.string()).min(1, "At least one tag is required"),
  ticketPrice: z.coerce.number().min(0, "Price must be a positive number"),
  ticketLimit: z.coerce.number().int().min(1, "Ticket limit must be at least 1"),
});

export default function CreateEventPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { user, db } = useAuth();
  const [tags, setTags] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);

  const form = useForm<z.infer<typeof eventSchema>>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      title: "",
      description: "",
      location: "",
      imageUrl: "",
      tags: [],
      ticketPrice: 0,
      ticketLimit: 100,
    },
  });
  
  useEffect(() => {
    if (form.formState.isSubmitSuccessful) {
        setImageFile(null);
        setImagePreview(null);
    }
  }, [form.formState.isSubmitSuccessful]);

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

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setImagePreview(result); // ✅ only preview
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
      setImageFile(null);
      setImagePreview(null);
  }

  const handleImageUpload = async (file: File): Promise<string> => {
    const storage = getStorageInstance();
    const storageRef = ref(storage, `events/${user!.uid}/${Date.now()}_${file.name}`);
    const uploadTask = uploadBytesResumable(storageRef, file);

    return new Promise((resolve, reject) => {
      uploadTask.on('state_changed',
        (snapshot) => {
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          setUploadProgress(progress);
        },
        (error) => {
          console.error("Upload failed:", error);
          toast({ title: "Upload Failed", description: "Could not upload image. Please try again.", variant: "destructive" });
          setUploadProgress(null);
          reject(error);
        },
        () => {
          getDownloadURL(uploadTask.snapshot.ref).then((downloadURL) => {
            setUploadProgress(null);
            resolve(downloadURL);
          });
        }
      );
    });
  };

  async function onSubmit(values: z.infer<typeof eventSchema>) {
    if (!user || !db) {
        toast({ title: "Not authenticated", description: "You must be logged in to create an event.", variant: "destructive" });
        return;
    }
    if (!imageFile) {
        toast({ title: "Image Missing", description: "Please upload an event image.", variant: "destructive" });
        return;
    }

    setIsSubmitting(true);
    
    try {
      const finalImageUrl = await handleImageUpload(imageFile);
      
      await addDoc(collection(db, "events"), {
          ...values,
          imageUrl: finalImageUrl, // ✅ only use real URL
          date: Timestamp.fromDate(values.date),
          ticketsBooked: 0,
          createdBy: user.uid,
          createdAt: Timestamp.now(),
          coordinates: new GeoPoint(0,0), 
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
        setIsSubmitting(false);
        setUploadProgress(null);
    }
  }

  const isUploading = uploadProgress !== null;
  const isButtonDisabled = isSubmitting || isUploading;


  return (
    <div className="container mx-auto px-4 py-8">
      <Card className="max-w-3xl mx-auto">
        <CardHeader>
          <CardTitle className="font-headline text-3xl">Create a New Event</CardTitle>
          <CardDescription>Fill out the details below to post a new event for the community.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="space-y-2">
              <Label htmlFor="title">Event Title</Label>
              <Input id="title" {...form.register("title")} placeholder="e.g. Summer Music Festival" disabled={isButtonDisabled} />
              {form.formState.errors.title && <p className="text-sm text-destructive">{form.formState.errors.title.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Event Description</Label>
              <Textarea id="description" {...form.register("description")} placeholder="Describe your event..." rows={5} disabled={isButtonDisabled} />
               {form.formState.errors.description && <p className="text-sm text-destructive">{form.formState.errors.description.message}</p>}
            </div>

            <div className="space-y-2">
              <Label>Event Image</Label>
              {imagePreview ? (
                  <div className="relative">
                      <Image src={imagePreview} alt="Event preview" width={1200} height={600} className="w-full aspect-video rounded-md object-cover" />
                      {!isButtonDisabled && (
                        <Button type="button" variant="destructive" size="icon" className="absolute top-2 right-2" onClick={handleRemoveImage}>
                          <XIcon className="h-4 w-4" />
                          <span className="sr-only">Remove Image</span>
                        </Button>
                      )}
                  </div>
              ) : (
                <div className="flex items-center justify-center w-full">
                    <label htmlFor="dropzone-file" className={`flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg  bg-card transition-colors ${isButtonDisabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer hover:bg-secondary'}`}>
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                            <Upload className="w-8 h-8 mb-4 text-muted-foreground" />
                            <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                            <p className="text-xs text-muted-foreground">PNG, JPG (Recommended: 1200x600px)</p>
                        </div>
                        <Input id="dropzone-file" type="file" className="hidden" onChange={handleImageChange} accept="image/png, image/jpeg" disabled={isButtonDisabled} />
                    </label>
                </div> 
              )}
               {isUploading && <Progress value={uploadProgress} className="w-full mt-2" />}
            </div>
            
            <div className="space-y-4">
              <Label>Tags</Label>
              <SuggestTags description={description} onSuggest={handleSetTags} />
              <div className="flex flex-wrap gap-2">
                {tags.map(tag => (
                  <Badge key={tag} variant="secondary" className="pl-3 pr-1 py-1 text-sm">
                    {tag}
                    <button type="button" onClick={() => removeTag(tag)} className="ml-2 rounded-full hover:bg-muted-foreground/20 p-0.5" disabled={isButtonDisabled}>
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
                disabled={isButtonDisabled}
              />
              {form.formState.errors.tags && <p className="text-sm text-destructive">{form.formState.errors.tags.message}</p>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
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
                            disabled={isButtonDisabled}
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
              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <Input id="location" {...form.register("location")} placeholder="e.g. Central Park, New York" disabled={isButtonDisabled}/>
                {form.formState.errors.location && <p className="text-sm text-destructive">{form.formState.errors.location.message}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                    <Label htmlFor="ticketPrice">Ticket Price ($)</Label>
                    <Input id="ticketPrice" type="number" {...form.register("ticketPrice")} placeholder="e.g. 25" disabled={isButtonDisabled}/>
                    {form.formState.errors.ticketPrice && <p className="text-sm text-destructive">{form.formState.errors.ticketPrice.message}</p>}
                </div>
                <div className="space-y-2">
                    <Label htmlFor="ticketLimit">Ticket Limit</Label>
                    <Input id="ticketLimit" type="number" {...form.register("ticketLimit")} placeholder="e.g. 100" disabled={isButtonDisabled}/>
                    {form.formState.errors.ticketLimit && <p className="text-sm text-destructive">{form.formState.errors.ticketLimit.message}</p>}
                </div>
            </div>

            <div className="flex justify-end">
              <Button type="submit" size="lg" disabled={isButtonDisabled}>
                 {(isSubmitting || isUploading) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                 {isUploading ? `Uploading ${uploadProgress?.toFixed(0)}%` : (isSubmitting ? 'Creating Event...' : 'Create Event')}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
