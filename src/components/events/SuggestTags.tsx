"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { suggestEventTags } from '@/ai/flows/suggest-event-tags';
import { useToast } from '@/hooks/use-toast';
import { Wand2, Loader2 } from 'lucide-react';

type SuggestTagsProps = {
  description: string;
  onSuggest: (tags: string[]) => void;
};

export default function SuggestTags({ description, onSuggest }: SuggestTagsProps) {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleSuggest = async () => {
    if (!description || description.length < 20) {
      toast({
        title: 'Description too short',
        description: 'Please provide a longer description (at least 20 characters) for better tag suggestions.',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);
    try {
      const result = await suggestEventTags({ description });
      if (result.tags && result.tags.length > 0) {
        onSuggest(result.tags);
        toast({
          title: 'Tags suggested!',
          description: 'We\'ve added some suggested tags based on your description.',
        });
      } else {
         toast({
          title: 'No tags found',
          description: 'We couldn\'t find any specific tags. Feel free to add your own!',
        });
      }
    } catch (error) {
      console.error('Error suggesting tags:', error);
      toast({
        title: 'Error',
        description: 'Could not suggest tags at this time.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button type="button" variant="outline" onClick={handleSuggest} disabled={loading || !description}>
      {loading ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <Wand2 className="mr-2 h-4 w-4" />
      )}
      Suggest Tags with AI
    </Button>
  );
}
