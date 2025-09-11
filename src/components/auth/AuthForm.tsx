
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  sendPasswordResetEmail,
} from "firebase/auth";
import { doc, setDoc, getDoc, serverTimestamp, updateDoc } from "firebase/firestore";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { Separator } from "@/components/ui/separator";

const formSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type AuthFormProps = {
  mode: "login" | "signup";
};

export default function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const { auth, db, user, loading: authLoading } = useAuth();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });
  
  // Redirect if user is already logged in
  useEffect(() => {
    if (!authLoading && user) {
        router.replace('/');
    }
  }, [user, authLoading, router])


  const title = mode === "login" ? "Welcome Back" : "Create an Account";
  const description =
    mode === "login"
      ? "Sign in to continue to Local Horizon."
      : "Enter your email and password to get started.";
  const buttonText = mode === "login" ? "Login" : "Create Account";
  const linkText =
    mode === "login"
      ? "Don't have an account?"
      : "Already have an account?";
  const linkHref = mode === "login" ? "/signup" : "/login";
  
  const updateUserRole = async (uid: string, email: string) => {
      if (!db) return;
      const userDocRef = doc(db, "users", uid);
      const role = email.endsWith('@localhorizon.com') ? "admin" : "user";
      
      const userDoc = await getDoc(userDocRef);
      if (userDoc.exists()) {
          const currentRole = userDoc.data().role;
          if (currentRole !== role) {
              await updateDoc(userDocRef, { role: role });
          }
      }
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!auth || !db) {
        toast({ title: "Error", description: "Authentication service is not ready. Please try again.", variant: "destructive" });
        return;
    }
    setIsLoading(true);
    try {
      if (mode === "signup") {
        const userCredential = await createUserWithEmailAndPassword(
          auth,
          values.email,
          values.password
        );
        const user = userCredential.user;
        const role = values.email.endsWith('@localhorizon.com') ? "admin" : "user";
        
        await setDoc(doc(db, "users", user.uid), {
          uid: user.uid,
          email: user.email,
          displayName: user.email?.split('@')[0] || 'New User',
          role: role,
          createdAt: serverTimestamp(),
          bookmarkedEvents: [],
          bookedEvents: [],
        });
        toast({
            title: 'Account created!',
            description: `Welcome to Local Horizon!`,
        });
      } else { // Login mode
        const userCredential = await signInWithEmailAndPassword(
          auth,
          values.email,
          values.password
        );
        // Check and update role on login
        await updateUserRole(userCredential.user.uid, values.email);

         toast({
            title: 'Logged in successfully!',
            description: `Welcome back!`,
         });
      }
      router.push('/');
    } catch (error: any) {
      toast({
        title: "Authentication Error",
        description: error.message || "An unexpected error occurred.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }

  async function handleGoogleSignIn() {
    if (!auth || !db) {
        toast({ title: "Error", description: "Authentication service is not ready. Please try again.", variant: "destructive" });
        return;
    }
    setIsGoogleLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      const userEmail = user.email || "";

      const userDocRef = doc(db, "users", user.uid);
      const userDoc = await getDoc(userDocRef);
      const role = userEmail.endsWith('@localhorizon.com') ? "admin" : "user";
      
      if (!userDoc.exists()) {
        await setDoc(userDocRef, {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName || user.email?.split('@')[0],
          photoURL: user.photoURL,
          role: role,
          createdAt: serverTimestamp(),
          bookmarkedEvents: [],
          bookedEvents: [],
        });
      } else {
         // If user exists, check and update their role
         if (userDoc.data().role !== role) {
             await updateDoc(userDocRef, { role: role });
         }
      }

      toast({
        title: 'Logged in successfully!',
        description: `Welcome back, ${user.displayName || user.email}!`,
      });
      router.push('/');
    } catch (error: any) {
      toast({
        title: "Google Sign-In Error",
        description: error.message || "Could not sign in with Google.",
        variant: "destructive",
      });
    } finally {
      setIsGoogleLoading(false);
    }
  }

  const handleForgotPassword = async () => {
    if (!auth) return;
    const email = form.getValues("email");
    if (!email) {
      toast({
        title: "Email required",
        description: "Please enter your email address to reset your password.",
        variant: "destructive",
      });
      return;
    }
    setIsLoading(true);
    try {
      await sendPasswordResetEmail(auth, email);
      toast({
        title: "Password Reset Email Sent",
        description: "Check your inbox for a link to reset your password.",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Could not send password reset email.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl font-headline">{title}</CardTitle>
        <CardDescription>
          {description}
          {mode === 'signup' && (
            <p className="text-xs text-muted-foreground mt-2">
              (Emails ending in <code className="p-1 bg-muted rounded-sm">@localhorizon.com</code> will be made admins)
            </p>
          )}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" {...form.register("email")} disabled={isLoading || isGoogleLoading} />
            {form.formState.errors.email && (
              <p className="text-sm text-destructive">
                {form.formState.errors.email.message}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
               <Label htmlFor="password">Password</Label>
               {mode === 'login' && (
                 <Button
                    type="button"
                    variant="link"
                    className="p-0 h-auto text-xs text-primary"
                    onClick={handleForgotPassword}
                  >
                    Forgot password?
                  </Button>
               )}
            </div>
            <Input
              id="password"
              type="password"
              {...form.register("password")}
              disabled={isLoading || isGoogleLoading}
            />
            {form.formState.errors.password && (
              <p className="text-sm text-destructive">
                {form.formState.errors.password.message}
              </p>
            )}
          </div>
          <Button type="submit" className="w-full" disabled={isLoading || isGoogleLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {buttonText}
          </Button>
        </form>
        <Separator className="my-6" />
        <Button
          variant="outline"
          className="w-full"
          onClick={handleGoogleSignIn}
          disabled={isGoogleLoading || isLoading}
        >
          {isGoogleLoading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <svg
              className="mr-2 h-4 w-4"
              aria-hidden="true"
              focusable="false"
              data-prefix="fab"
              data-icon="google"
              role="img"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 488 512"
            >
              <path
                fill="currentColor"
                d="M488 261.8C488 403.3 381.5 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 126 23.4 172.9 62.3l-66.5 64.6C305.5 102.6 279.1 96 248 96c-88.8 0-160.1 72.1-160.1 160.1s71.3 160.1 160.1 160.1c98.2 0 135-70.4 140.8-106.9H248v-85.3h236.1c2.3 12.7 3.9 24.9 3.9 41.4z"
              ></path>
            </svg>
          )}
          Sign in with Google
        </Button>
      </CardContent>
      <CardFooter className="justify-center">
        <p className="text-sm text-muted-foreground">
          {linkText}{" "}
          <Link href={linkHref} className="font-semibold text-primary hover:underline">
            {mode === 'login' ? 'Sign up' : 'Login'}
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}

  

    