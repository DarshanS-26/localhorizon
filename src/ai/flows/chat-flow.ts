
'use server';

/**
 * @fileOverview A simple chatbot flow for user queries.
 *
 * - chat - A function that responds to a user's message.
 * - ChatInput - The input type for the chat function.
 * - ChatOutput - The return type for the chat function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ChatInputSchema = z.object({
  message: z.string().describe('The user\'s message to the chatbot.'),
});
export type ChatInput = z.infer<typeof ChatInputSchema>;

const ChatOutputSchema = z.object({
  response: z.string().describe('The chatbot\'s response to the user.'),
});
export type ChatOutput = z.infer<typeof ChatOutputSchema>;

export async function chat(input: ChatInput): Promise<ChatOutput> {
  return chatFlow(input);
}

const prompt = ai.definePrompt({
  name: 'chatPrompt',
  input: {schema: ChatInputSchema},
  output: {schema: ChatOutputSchema},
  prompt: `You are a friendly and helpful chatbot for an event discovery platform called "Local Horizon".

Your goal is to answer user questions about the platform.

Here is some information about the platform to help you answer:
- **Platform Name**: Local Horizon
- **Purpose**: A platform for discovering, booking, and discussing local events.
- **User Roles**: 
  - **Users**: Can browse events, book tickets, save events, and comment.
  - **Admins**: Can create, update, and delete events.
- **Key Features**: Event discovery, ticket booking, saved events, user profiles, and event discussion sections.
- **Technology**: Built with Next.js, Firebase, and Genkit for AI features.

When a user asks a question, provide a concise and helpful response based on this information. Be friendly and conversational.

User's message: {{{message}}}
`,
});

const chatFlow = ai.defineFlow(
  {
    name: 'chatFlow',
    inputSchema: ChatInputSchema,
    outputSchema: ChatOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
