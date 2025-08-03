import { Button } from "@/components/ui/button";
import EventListClient from "@/components/events/EventListClient";
import Link from "next/link";

export default function Home() {
  return (
    <div className="container mx-auto px-4 py-8">
      <section className="text-center py-16 md:py-24 bg-card rounded-lg shadow-md mb-12">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-4xl md:text-6xl font-headline font-bold text-primary mb-4">
            Discover What's Next
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground mb-8">
            Local Horizon helps you find local happenings and connect with your community. Your next adventure is just around the corner.
          </p>
          <Button asChild size="lg">
            <Link href="/create-event">Create an Event</Link>
          </Button>
        </div>
      </section>

      <section>
        <h2 className="text-3xl font-headline font-semibold mb-6">Nearby Events</h2>
        <EventListClient />
      </section>
    </div>
  );
}
