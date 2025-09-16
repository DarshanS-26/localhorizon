
"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { MessageSquare, X, Send, Bot, User, Loader2 } from 'lucide-react';
import { chat } from '@/ai/flows/chat-flow';
import { ScrollArea } from '../ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';

type Message = {
    sender: 'user' | 'bot';
    text: string;
};

export default function Chatbot() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([
        { sender: 'bot', text: "Hello! I'm the Local Horizon assistant. How can I help you today?" }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSend = async () => {
        if (input.trim() === '') return;

        const userMessage: Message = { sender: 'user', text: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            const result = await chat({ message: input });
            const botMessage: Message = { sender: 'bot', text: result.response };
            setMessages(prev => [...prev, botMessage]);
        } catch (error) {
            const errorMessage: Message = { sender: 'bot', text: "Sorry, I'm having trouble connecting. Please try again later." };
            setMessages(prev => [...prev, errorMessage]);
            console.error('Chatbot error:', error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            <div className="fixed bottom-6 right-6 z-50">
                <Button size="icon" className="rounded-full w-14 h-14 shadow-lg" onClick={() => setIsOpen(!isOpen)}>
                    {isOpen ? <X className="w-6 h-6" /> : <MessageSquare className="w-6 h-6" />}
                </Button>
            </div>

            {isOpen && (
                <div className="fixed bottom-24 right-6 z-50">
                    <Card className="w-80 h-[28rem] flex flex-col shadow-2xl">
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle className="text-lg font-headline">Local Horizon Helper</CardTitle>
                             <Bot className="w-6 h-6 text-primary" />
                        </CardHeader>
                        <ScrollArea className="flex-grow p-4">
                            <div className="space-y-4">
                                {messages.map((message, index) => (
                                    <div key={index} className={`flex items-start gap-3 ${message.sender === 'user' ? 'justify-end' : ''}`}>
                                        {message.sender === 'bot' && (
                                            <Avatar className="w-8 h-8 border-2 border-primary">
                                                <AvatarFallback><Bot size={20}/></AvatarFallback>
                                            </Avatar>
                                        )}
                                        <div className={`rounded-lg px-3 py-2 max-w-[80%] text-sm ${message.sender === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                                            {message.text}
                                        </div>
                                         {message.sender === 'user' && (
                                            <Avatar className="w-8 h-8">
                                                <AvatarFallback><User size={20}/></AvatarFallback>
                                            </Avatar>
                                        )}
                                    </div>
                                ))}
                                {isLoading && (
                                     <div className="flex items-start gap-3">
                                        <Avatar className="w-8 h-8 border-2 border-primary">
                                            <AvatarFallback><Bot size={20}/></AvatarFallback>
                                        </Avatar>
                                        <div className="rounded-lg px-3 py-2 bg-muted flex items-center">
                                            <Loader2 className="w-4 h-4 animate-spin"/>
                                        </div>
                                     </div>
                                )}
                            </div>
                        </ScrollArea>
                        <div className="p-4 border-t">
                            <div className="relative">
                                <Input
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    placeholder="Ask a question..."
                                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                                    disabled={isLoading}
                                />
                                <Button size="icon" variant="ghost" className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8" onClick={handleSend} disabled={isLoading}>
                                    <Send className="w-4 h-4" />
                                </Button>
                            </div>
                        </div>
                    </Card>
                </div>
            )}
        </>
    );
}
