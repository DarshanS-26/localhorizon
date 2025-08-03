'use server';

/**
 * @fileOverview Suggests relevant event tags based on the event description.
 *
 * - suggestEventTags - A function that suggests event tags.
 * - SuggestEventTagsInput - The input type for the suggestEventTags function.
 * - SuggestEventTagsOutput - The return type for the suggestEventTags function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestEventTagsInputSchema = z.object({
  description: z.string().describe('The description of the event.'),
});
export type SuggestEventTagsInput = z.infer<typeof SuggestEventTagsInputSchema>;

const SuggestEventTagsOutputSchema = z.object({
  tags: z.array(z.string()).describe('An array of suggested tags for the event.'),
});
export type SuggestEventTagsOutput = z.infer<typeof SuggestEventTagsOutputSchema>;

export async function suggestEventTags(input: SuggestEventTagsInput): Promise<SuggestEventTagsOutput> {
  return suggestEventTagsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestEventTagsPrompt',
  input: {schema: SuggestEventTagsInputSchema},
  output: {schema: SuggestEventTagsOutputSchema},
  prompt: `You are an event tag suggestion expert. Given an event description, you will suggest relevant tags for the event.

Description: {{{description}}}

Please provide ONLY an array of relevant tags. Do not include any additional text.`,
});

const suggestEventTagsFlow = ai.defineFlow(
  {
    name: 'suggestEventTagsFlow',
    inputSchema: SuggestEventTagsInputSchema,
    outputSchema: SuggestEventTagsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
