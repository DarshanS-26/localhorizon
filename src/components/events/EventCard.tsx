
"use client";

import Image from "next/image";
import Link from "next/link";
import { Calendar, MapPin, Tag, Bookmark } from "lucide-react";
import { format } from "date-fns";
import type { Event } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../ui/tooltip";

type EventCardProps = {
  event: Omit<Event, 'id' | 'coordinates' | 'createdAt' | 'createdBy' | 'description'> & { id: string };
  isBookmarked: boolean;
  onBookmarkToggle: (eventId: string) => void;
  isLoggedIn: boolean;
};

export default function EventCard({ event, isBookmarked, onBookmarkToggle, isLoggedIn }: EventCardProps) {
  
  const handleBookmarkClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if(isLoggedIn) {
      onBookmarkToggle(event.id);
    }
  };

  return (
    <Card className="flex flex-col h-full overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
      <Link href={`/events/${event.id}`} className="block">
        <div className="relative aspect-video">
          <Image
            src={event.imageUrl}
            alt={event.title}
            fill
            className="object-cover"
            data-ai-hint="event photo"
          />
        </div>
      </Link>
      <div className="flex flex-col flex-grow p-6">
        <CardHeader className="p-0 mb-4">
          <Link href={`/events/${event.id}`} className="block">
            <CardTitle className="font-headline text-xl leading-snug truncate hover:text-primary transition-colors">
              {event.title}
            </CardTitle>
          </Link>
        </CardHeader>
        <CardContent className="p-0 flex-grow space-y-3 text-sm text-muted-foreground">
          <div className="flex items-center">
            <Calendar className="w-4 h-4 mr-2" />
            <span>{format(event.date.toDate(), "eee, MMM d, yyyy 'at' h:mm a")}</span>
          </div>
          <div className="flex items-center">
            <MapPin className="w-4 h-4 mr-2" />
            <span className="truncate">{event.location}</span>
          </div>
          {event.tags && event.tags.length > 0 && (
            <div className="flex items-start">
              <Tag className="w-4 h-4 mr-2 mt-0.5 shrink-0" />
              <div className="flex flex-wrap gap-1">
                {event.tags.slice(0, 3).map((tag) => (
                  <Badge key={tag} variant="secondary">{tag}</Badge>
                ))}
              </div>
            </div>
          )}
        </CardContent>
        <CardFooter className="p-0 mt-4">
          {isLoggedIn && (
            <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="ml-auto text-muted-foreground hover:text-primary"
                          onClick={handleBookmarkClick}
                        >
                            <Bookmark className={`w-5 h-5 transition-colors ${isBookmarked ? 'fill-primary text-primary' : ''}`} />
                            <span className="sr-only">Save Event</span>
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>{isBookmarked ? 'Unsave Event' : 'Save Event'}</p>
                    </TooltipContent>
                </Tooltip>
            </TooltipProvider>
          )}
        </CardFooter>
      </div>
    </Card>
  );
}
