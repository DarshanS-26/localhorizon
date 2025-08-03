
"use client";

import { useState, useEffect } from 'react';
import { Timestamp } from 'firebase/firestore';
import type { Comment } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { formatDistanceToNow } from 'date-fns';
import { MessageSquare } from 'lucide-react';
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

type CommentSectionProps = {
  eventId: string;
};

export default function CommentSection({ eventId }: CommentSectionProps) {
  const [comments, setComments] = useState<Comment[]>([]);

  useEffect(() => {
    // In a real app, this would be a Firestore real-time listener
    const eventComments = MOCK_COMMENTS.filter(c => c.eventId === eventId);
    setComments(eventComments);
  }, [eventId]);

  const getInitials = (name?: string | null) => {
    if (!name) return 'U';
    return name.split(' ').map((n) => n[0]).join('').substring(0, 2).toUpperCase();
  };

  return (
    <Card>
      <CardContent className="p-6">
        <div className="text-center text-muted-foreground p-4 border rounded-md">
            <p>Commenting is temporarily disabled. Please check back later!</p>
        </div>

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
