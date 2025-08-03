import type { Timestamp, GeoPoint } from 'firebase/firestore';

export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  role: 'user' | 'admin';
  bookmarkedEvents?: string[];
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
}

export interface Comment {
  id: string;
  eventId: string;
  text: string;
  authorId: string;
  authorName: string;
  authorImage?: string;
  timestamp: Timestamp;
}
