
import type { Timestamp, GeoPoint } from 'firebase/firestore';
import { z } from 'zod';

export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string | null;
  role: 'user' | 'admin';
  bookmarkedEvents?: string[];
  bookedEvents?: string[];
}

export interface Event {
  id: string;
  title: string;
  description: string;
  date: Timestamp;
  location: string;
  coordinates?: GeoPoint;
  imageUrl: string;
  createdBy: string;
  createdAt: Timestamp;
  tags: string[];
  ticketPrice: number;
  ticketLimit: number;
  ticketsBooked: number;
}

export interface Comment {
  id: string;
  eventId: string;
  text: string;
  authorId: string;
  authorName: string;
  authorImage?: string | null;
  timestamp: Timestamp;
}

export interface Booking {
    id: string;
    userId: string;
    eventId: string;
    eventTitle: string;
    eventDate: Timestamp;
    quantity: number;
    amountPaid: number;
    paymentStatus: 'pending' | 'success' | 'failed';
    timestamp: Timestamp;
}

export const SendBookingConfirmationInputSchema = z.object({
  userEmail: z.string().email().describe('The email address of the user who made the booking.'),
  userName: z.string().describe('The name of the user.'),
  eventTitle: z.string().describe('The title of the event.'),
  eventDate: z.string().describe('The date and time of the event.'),
  eventLocation: z.string().describe('The location of the event.'),
});
export type SendBookingConfirmationInput = z.infer<typeof SendBookingConfirmationInputSchema>;
