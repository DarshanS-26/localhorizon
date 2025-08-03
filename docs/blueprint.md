# **App Name**: Local Horizon

## Core Features:

- Location Detection: Auto-detect user location using the Geolocation API in the browser.
- Reverse Geocoding: Convert coordinates to city/state using OpenCage API.
- Event Fetching: Fetch events from Ticketmaster or Eventbrite APIs.
- Tourist Attractions: List local tourist attractions manually curated within Firebase.
- Admin Panel: Admin panel for adding new events/places (Firebase-authenticated).
- Comment System: Comment system for each event/place using Firebase Firestore subcollections.
- Theme Toggle: Dark/light theme toggle using next-themes.
- Live Updates: Live updates from Firestore using real-time listeners.
- Responsive UI: Fully responsive UI with TailwindCSS and shadcn/ui components.
- Client-Side Routing: Client-side routing using react-router-dom.
- Form Validation: Form validation using react-hook-form + zod.
- Data Fetching Optimization: Optimized data fetching & caching with @tanstack/react-query.

## Style Guidelines:

- Primary color: Muted indigo (#7784B0) to evoke a sense of calm and sophistication.
- Background color: Very light grey (#F0F2F5) for a clean, modern look.
- Accent color: Soft orange (#E59554) to highlight interactive elements and CTAs.
- Headline font: 'Poppins' (sans-serif) for a contemporary, fashionable feel.
- Body font: 'PT Sans' (sans-serif) to support longer text blocks
- Use minimalist, line-style icons to represent event categories.
- Implement subtle transitions and animations for a smooth user experience.