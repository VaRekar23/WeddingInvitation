import { useState } from "react";
import { useLocation } from "wouter";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import { Bus, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { login, type LoginCredentials } from "@/lib/auth";
import { loginSchema } from "@shared/schema";

export default function AdminLogin() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const loginMutation = useMutation({
    mutationFn: login,
    onSuccess: () => {
      setLocation("/admin/dashboard");
      toast({
        title: "Login Successful",
        description: "Welcome to the admin dashboard",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Login Failed",
        description: error.message || "Invalid credentials",
        variant: "destructive",
      });
    },
  });

  const groromForm = useForm<LoginCredentials>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const brideForm = useForm<LoginCredentials>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const onGroomSubmit = (data: LoginCredentials) => {
    loginMutation.mutate(data);
  };

  const onBrideSubmit = (data: LoginCredentials) => {
    loginMutation.mutate(data);
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 bg-background">
      <div className="max-w-6xl w-full">
        {/* Header */}
        <div className="text-center mb-12 animate-fade-in">
          <h1 className="font-serif text-4xl md:text-5xl font-bold text-primary mb-2">
            Wedding Invitation
          </h1>
          <p className="text-lg text-muted-foreground">Admin Portal</p>
          <div className="flex items-center justify-center mt-4">
            <div className="h-px w-16 bg-secondary"></div>
            <span className="text-secondary text-2xl mx-4">♥</span>
            <div className="h-px w-16 bg-secondary"></div>
          </div>
        </div>

        {/* Login Cards */}
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Groom Login */}
          <Card className="shadow-xl border-border">
            <CardContent className="p-8">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Bus className="w-8 h-8 text-primary" />
                </div>
                <h2 className="font-serif text-2xl font-bold text-foreground mb-2">
                  Groom Portal
                </h2>
                <p className="text-sm text-muted-foreground">
                  Login to manage your guest list
                </p>
              </div>

              <Form {...groromForm}>
                <form onSubmit={groromForm.handleSubmit(onGroomSubmit)} className="space-y-4">
                  <FormField
                    control={groromForm.control}
                    name="username"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Username</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Enter username" 
                            {...field} 
                            data-testid="groom-username"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={groromForm.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Password</FormLabel>
                        <FormControl>
                          <Input 
                            type="password" 
                            placeholder="Enter password" 
                            {...field}
                            data-testid="groom-password"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button 
                    type="submit" 
                    className="w-full bg-primary hover:bg-primary/90"
                    disabled={loginMutation.isPending}
                    data-testid="groom-login-button"
                  >
                    {loginMutation.isPending ? "Logging in..." : "Login as Groom"}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>

          {/* Bride Login */}
          <Card className="shadow-xl border-border">
            <CardContent className="p-8">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-secondary/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <User className="w-8 h-8 text-secondary" />
                </div>
                <h2 className="font-serif text-2xl font-bold text-foreground mb-2">
                  Bride Portal
                </h2>
                <p className="text-sm text-muted-foreground">
                  Login to manage your guest list
                </p>
              </div>

              <Form {...brideForm}>
                <form onSubmit={brideForm.handleSubmit(onBrideSubmit)} className="space-y-4">
                  <FormField
                    control={brideForm.control}
                    name="username"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Username</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Enter username" 
                            {...field}
                            data-testid="bride-username"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={brideForm.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Password</FormLabel>
                        <FormControl>
                          <Input 
                            type="password" 
                            placeholder="Enter password" 
                            {...field}
                            data-testid="bride-password"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button 
                    type="submit" 
                    className="w-full bg-secondary hover:bg-secondary/90 text-secondary-foreground"
                    disabled={loginMutation.isPending}
                    data-testid="bride-login-button"
                  >
                    {loginMutation.isPending ? "Logging in..." : "Login as Bride"}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
