
"use client";

import { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import type { Comment } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { formatDistanceToNow } from 'date-fns';
import { MessageSquare, Send } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Textarea } from '../ui/textarea';
import { Button } from '../ui/button';
import { useToast } from '@/hooks/use-toast';

type CommentSectionProps = {
  eventId: string;
};

export default function CommentSection({ eventId }: CommentSectionProps) {
  const { user, userProfile, db, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!db || !eventId) return;

    const commentsQuery = query(collection(db, 'events', eventId, 'comments'), orderBy('timestamp', 'desc'));
    
    const unsubscribe = onSnapshot(commentsQuery, (querySnapshot) => {
      const fetchedComments = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Comment));
      setComments(fetchedComments);
    });

    return () => unsubscribe();
  }, [eventId, db]);

  const getInitials = (name?: string | null) => {
    if (!name) return 'U';
    return name.split(' ').map((n) => n[0]).join('').substring(0, 2).toUpperCase();
  };
  
  const handlePostComment = async () => {
      if (!user || !userProfile || !db || newComment.trim() === "" || !eventId) return;
      
      setLoading(true);
      try {
        await addDoc(collection(db, 'events', eventId, 'comments'), {
            text: newComment,
            authorId: user.uid,
            authorName: userProfile.displayName,
            authorImage: userProfile.photoURL || null,
            timestamp: serverTimestamp(),
        });
        setNewComment("");
      } catch (error) {
          console.error("Error posting comment:", error);
          toast({
              title: "Error",
              description: "Could not post comment. Please try again.",
              variant: "destructive",
          });
      } finally {
          setLoading(false);
      }
  }

  return (
    <Card>
      <CardContent className="p-6">
        { user && (
            <div className="flex items-start space-x-4 mb-8">
                <Avatar>
                    <AvatarImage src={userProfile?.photoURL ?? undefined} />
                    <AvatarFallback>{getInitials(userProfile?.displayName)}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                    <Textarea 
                        placeholder="Add a public comment..."
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        rows={2}
                        disabled={authLoading}
                    />
                    <div className="flex justify-end mt-2">
                        <Button onClick={handlePostComment} disabled={loading || newComment.trim() === "" || authLoading}>
                           <Send className="mr-2 h-4 w-4" /> Post Comment
                        </Button>
                    </div>
                </div>
            </div>
        )}
        <div className="space-y-6">
            {comments.length > 0 ? (
                 comments.map(comment => (
                    <div key={comment.id} className="flex items-start space-x-4">
                        <Avatar>
                            <AvatarImage src={comment.authorImage ?? undefined} />
                            <AvatarFallback>{getInitials(comment.authorName)}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                            <div className="flex items-center space-x-2">
                                <p className="font-semibold text-sm">{comment.authorName}</p>
                                <p className="text-xs text-muted-foreground">
                                    {comment.timestamp ? formatDistanceToNow(comment.timestamp.toDate(), { addSuffix: true }) : 'just now'}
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
