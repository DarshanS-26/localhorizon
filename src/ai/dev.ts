import { config } from 'dotenv';
config();

import '@/ai/flows/suggest-event-tags.ts';
import '@/ai/flows/send-booking-confirmation-flow.ts';
import '@/ai/flows/chat-flow.ts';
