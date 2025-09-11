'use server';

/**
 * @fileOverview A Genkit flow for sending a booking confirmation email.
 *
 * - sendBookingConfirmation - A function that generates and sends a booking confirmation email.
 * - SendBookingConfirmationInput - The input type for the sendBookingConfirmation function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { sendEmail } from '@/services/email';

export const SendBookingConfirmationInputSchema = z.object({
  userEmail: z.string().email().describe('The email address of the user who made the booking.'),
  userName: z.string().describe('The name of the user.'),
  eventTitle: z.string().describe('The title of the event.'),
  eventDate: z.string().describe('The date and time of the event.'),
  eventLocation: z.string().describe('The location of the event.'),
});
export type SendBookingConfirmationInput = z.infer<typeof SendBookingConfirmationInputSchema>;

export async function sendBookingConfirmation(input: SendBookingConfirmationInput): Promise<void> {
  return sendBookingConfirmationFlow(input);
}

const confirmationPrompt = ai.definePrompt({
    name: 'bookingConfirmationPrompt',
    input: { schema: SendBookingConfirmationInputSchema },
    prompt: `You are a friendly and helpful event assistant for "Local Horizon". Your task is to generate the body content for a booking confirmation email.

The user, {{{userName}}}, has just booked a ticket for the event "{{{eventTitle}}}".

The event details are:
- Date: {{{eventDate}}}
- Location: {{{eventLocation}}}

Start the email with a warm and enthusiastic confirmation. Mention the event name.
Then, clearly state the event details (date and location).
Conclude with a friendly closing, like expressing excitement about seeing them there.
Keep the tone positive and conversational. Do not include a subject line or any headers/footers, only the email body content.`,
});


const sendBookingConfirmationFlow = ai.defineFlow(
  {
    name: 'sendBookingConfirmationFlow',
    inputSchema: SendBookingConfirmationInputSchema,
    outputSchema: z.void(),
  },
  async (input) => {
    
    const { output: emailBody } = await confirmationPrompt(input);

    if (!emailBody) {
        console.error("Failed to generate email body.");
        // We can choose to fail silently or throw an error.
        // For now, we'll just log it and not send the email.
        return;
    }

    try {
        await sendEmail({
            to: input.userEmail,
            subject: `🎉 Your booking for ${input.eventTitle} is confirmed!`,
            html: emailBody,
        });
    } catch (error) {
        console.error("Failed to send booking confirmation email:", error);
        // This won't fail the entire booking process, but we should log it.
    }
  }
);
