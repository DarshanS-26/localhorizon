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
};

export default function EventCard({ event }: EventCardProps) {
  return (
    <Card className="flex flex-col h-full overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
      <Link href={`/events/${event.id}`} className="block">
        <div className="aspect-w-16 aspect-h-9 overflow-hidden">
          <Image
            src={event.imageUrl}
            alt={event.title}
            width={400}
            height={225}
            className="object-cover w-full h-full"
            data-ai-hint="event photo"
          />
        </div>
      </Link>
      <CardHeader>
        <Link href={`/events/${event.id}`} className="block">
          <CardTitle className="font-headline text-xl leading-snug truncate hover:text-primary transition-colors">
            {event.title}
          </CardTitle>
        </Link>
      </CardHeader>
      <CardContent className="flex-grow space-y-3 text-sm text-muted-foreground">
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
      <CardFooter>
        <TooltipProvider>
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" className="ml-auto text-muted-foreground hover:text-primary">
                        <Bookmark className="w-5 h-5" />
                        <span className="sr-only">Save Event</span>
                    </Button>
                </TooltipTrigger>
                <TooltipContent>
                    <p>Save Event</p>
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
      </CardFooter>
    </Card>
  );
}
