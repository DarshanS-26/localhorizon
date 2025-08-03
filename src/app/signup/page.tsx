import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DoorClosed } from "lucide-react";

export default function SignupPage() {
  return (
    <div className="container flex min-h-[calc(100vh-4rem)] items-center justify-center py-12">
      <Card className="w-full max-w-md mx-auto">
        <CardHeader className="text-center">
          <div className="flex justify-center items-center mb-4">
            <DoorClosed className="h-8 w-8 text-primary" />
          </div>
          <CardTitle className="text-2xl font-headline">Sign Up Temporarily Disabled</CardTitle>
          <CardDescription>
            We are currently working on our authentication system. Please check back later.
          </CardDescription>
        </CardHeader>
        <CardContent>
           <div className="text-center text-sm text-muted-foreground">
              We apologize for the inconvenience.
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
