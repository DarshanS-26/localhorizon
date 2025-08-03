
"use client";

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Timestamp } from 'firebase/firestore';
import type { Comment } from '@/lib/types';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { formatDistanceToNow } from 'date-fns';
import { Loader2, MessageSquare } from 'lucide-react';
import Link from 'next/link';

const MOCK_COMMENTS: Comment[] = [
    {
        id: 'c1',
        eventId: '1',
        authorId: 'user1',
        authorName: 'Alice',
        authorImage: 'https://placehold.co/40x40.png',
        text: 'So excited for this! The lineup is amazing.',
        timestamp: Timestamp.fromDate(new Date('2024-07-10T10:00:00')),
    },
    {
        id: 'c2',
        eventId: '1',
        authorId: 'user2',
        authorName: 'Bob',
        authorImage: 'https://placehold.co/40x40.png',
        text: 'Anyone know if we can bring our own chairs?',
        timestamp: Timestamp.fromDate(new Date('2024-07-10T11:30:00')),
    },
     {
        id: 'c3',
        eventId: '2',
        authorId: 'user3',
        authorName: 'Charlie',
        authorImage: 'https://placehold.co/40x40.png',
        text: 'Looking forward to the AI keynote!',
        timestamp: Timestamp.fromDate(new Date('2024-08-01T14:00:00')),
    },
];

const commentSchema = z.object({
  text: z.string().min(3, "Comment must be at least 3 characters").max(500, "Comment is too long"),
});

type CommentSectionProps = {
  eventId: string;
};

export default function CommentSection({ eventId }: CommentSectionProps) {
  const { user, userProfile } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // In a real app, this would be a Firestore real-time listener
    const eventComments = MOCK_COMMENTS.filter(c => c.eventId === eventId);
    setComments(eventComments);
  }, [eventId]);

  const form = useForm<z.infer<typeof commentSchema>>({
    resolver: zodResolver(commentSchema),
    defaultValues: { text: "" },
  });

  async function onSubmit(values: z.infer<typeof commentSchema>) {
    if (!user || !userProfile) return;
    setIsLoading(true);

    const newComment: Comment = {
        id: `c${Date.now()}`,
        eventId,
        authorId: user.uid,
        authorName: userProfile.displayName || 'Anonymous',
        authorImage: userProfile.photoURL || '',
        text: values.text,
        timestamp: Timestamp.now(),
    };

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    setComments(prev => [newComment, ...prev]);
    form.reset();
    setIsLoading(false);
  }

  const getInitials = (name?: string | null) => {
    if (!name) return 'U';
    return name.split(' ').map((n) => n[0]).join('').substring(0, 2).toUpperCase();
  };

  return (
    <Card>
      <CardContent className="p-6">
        {user ? (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="flex items-start space-x-4">
                <Avatar>
                    <AvatarImage src={userProfile?.photoURL ?? ''} />
                    <AvatarFallback>{getInitials(userProfile?.displayName)}</AvatarFallback>
                </Avatar>
              <div className="flex-1 space-y-2">
                <FormField
                    control={form.control}
                    name="text"
                    render={({ field }) => (
                        <FormItem>
                            <FormControl>
                                <Textarea
                                placeholder="Add a comment..."
                                className="w-full"
                                {...field}
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                 <div className="flex justify-end">
                    <Button type="submit" disabled={isLoading}>
                        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Post Comment
                    </Button>
                </div>
              </div>
            </form>
          </Form>
        ) : (
          <div className="text-center text-muted-foreground p-4 border rounded-md">
            <p><Link href="/login" className="text-primary underline">Log in</Link> or <Link href="/signup" className="text-primary underline">sign up</Link> to join the conversation.</p>
          </div>
        )}

        <div className="mt-8 space-y-6">
            {comments.length > 0 ? (
                 comments.map(comment => (
                    <div key={comment.id} className="flex items-start space-x-4">
                        <Avatar>
                            <AvatarImage src={comment.authorImage} />
                            <AvatarFallback>{getInitials(comment.authorName)}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                            <div className="flex items-center space-x-2">
                                <p className="font-semibold text-sm">{comment.authorName}</p>
                                <p className="text-xs text-muted-foreground">
                                    {formatDistanceToNow(comment.timestamp.toDate(), { addSuffix: true })}
                                </p>
                            </div>
                            <p className="text-foreground/90 mt-1">{comment.text}</p>
                        </div>
                    </div>
                 ))
            ) : (
                <div className="text-center py-10 text-muted-foreground">
                    <MessageSquare className="mx-auto h-12 w-12" />
                    <h3 className="mt-4 text-lg font-semibold">No comments yet</h3>
                    <p className="mt-1">Be the first to share your thoughts!</p>
                </div>
            )}
        </div>
      </CardContent>
    </Card>
  );
}
