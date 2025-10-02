import { useLocation } from "wouter";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { z } from "zod";
import { ArrowLeft, UserPlus, User, Settings, Hotel, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { insertInviteeSchema } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { createInvitationUrl } from "@/lib/crypto";

type FormData = {
  name: string;
  email?: string;
  phone?: string;
  relationship?: string;
  allowStay: boolean;
  allowPlusOne: boolean;
  maxGuestCount: number;
  notes?: string;
};

export default function AddInvitee() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const inviteeFormSchema = insertInviteeSchema.omit({ invitedBy: true }).extend({
    name: z.string().min(1, "Name is required"),
  });

  const form = useForm<FormData>({
    resolver: zodResolver(inviteeFormSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      relationship: "",
      allowStay: false,
      allowPlusOne: false,
      maxGuestCount: 2,
      notes: "",
    },
  });

  const createInviteeMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const response = await apiRequest("POST", "/api/invitees", data);
      return response.json();
    },
    onSuccess: (invitee) => {
      queryClient.invalidateQueries({ queryKey: ["/api/invitees"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      
      toast({
        title: "Invitee created successfully",
        description: `Invitation link generated for ${invitee.name}`,
      });
      
      setLocation("/admin/dashboard");
    },
    onError: () => {
      toast({
        title: "Failed to create invitee",
        description: "Please check the form and try again",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: FormData) => {
    createInviteeMutation.mutate(data);
  };

  return (
    <div className="min-h-screen py-12 px-4 bg-background">
      <div className="max-w-3xl mx-auto">
        {/* Back Button */}
        <Button 
          variant="ghost"
          onClick={() => setLocation("/admin/dashboard")}
          className="mb-6 text-primary hover:text-primary/80"
          data-testid="back-button"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Dashboard
        </Button>

        {/* Form Card */}
        <Card className="shadow-xl">
          <CardContent className="p-8">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <UserPlus className="w-8 h-8 text-primary" />
              </div>
              <h1 className="font-serif text-3xl font-bold text-primary mb-2">Add New Invitee</h1>
              <p className="text-muted-foreground">Fill in the details to create a personalized invitation</p>
            </div>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                {/* Personal Information */}
                <div>
                  <h3 className="font-serif text-xl font-bold text-foreground mb-4 flex items-center gap-2">
                    <User className="w-5 h-5 text-primary" />
                    Personal Information
                  </h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Full Name *</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Enter full name" 
                              {...field} 
                              data-testid="input-name"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email Address</FormLabel>
                          <FormControl>
                            <Input 
                              type="email" 
                              placeholder="email@example.com" 
                              {...field}
                              data-testid="input-email"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <div className="grid md:grid-cols-2 gap-4 mt-4">
                    <FormField
                      control={form.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Phone Number</FormLabel>
                          <FormControl>
                            <Input 
                              type="tel" 
                              placeholder="+91 98765 43210" 
                              {...field}
                              data-testid="input-phone"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="relationship"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Relationship</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-relationship">
                                <SelectValue placeholder="Select relationship" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="family">Family</SelectItem>
                              <SelectItem value="friend">Friend</SelectItem>
                              <SelectItem value="colleague">Colleague</SelectItem>
                              <SelectItem value="relative">Relative</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                {/* Invitation Settings */}
                <div>
                  <h3 className="font-serif text-xl font-bold text-foreground mb-4 flex items-center gap-2">
                    <Settings className="w-5 h-5 text-primary" />
                    Invitation Settings
                  </h3>
                  
                  <div className="space-y-6">
                    {/* Allow Stay Request Toggle */}
                    <FormField
                      control={form.control}
                      name="allowStay"
                      render={({ field }) => (
                        <FormItem className="flex items-center justify-between p-4 border border-border rounded-md bg-accent/30">
                          <div className="flex-1">
                            <FormLabel className="font-medium text-foreground flex items-center gap-2 cursor-pointer">
                              <Hotel className="w-4 h-4 text-primary" />
                              Allow Stay Request
                            </FormLabel>
                            <FormDescription>
                              Enable guest to request accommodation
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              data-testid="switch-allow-stay"
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    {/* Plus One Toggle */}
                    <FormField
                      control={form.control}
                      name="allowPlusOne"
                      render={({ field }) => (
                        <FormItem className="flex items-center justify-between p-4 border border-border rounded-md bg-accent/30">
                          <div className="flex-1">
                            <FormLabel className="font-medium text-foreground flex items-center gap-2 cursor-pointer">
                              <Users className="w-4 h-4 text-primary" />
                              Allow Plus One
                            </FormLabel>
                            <FormDescription>
                              Guest can bring additional attendees
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              data-testid="switch-allow-plus-one"
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    {/* Max Guest Count */}
                    <FormField
                      control={form.control}
                      name="maxGuestCount"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Maximum Guest Count</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              min="1"
                              max="10"
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value) || 1)}
                              data-testid="input-max-guest-count"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                {/* Additional Notes */}
                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Additional Notes</FormLabel>
                      <FormControl>
                        <Textarea 
                          rows={3}
                          placeholder="Any special instructions or notes..."
                          {...field}
                          data-testid="textarea-notes"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Submit Buttons */}
                <div className="flex gap-4 pt-4">
                  <Button 
                    type="submit"
                    className="flex-1 bg-primary hover:bg-primary/90"
                    disabled={createInviteeMutation.isPending}
                    data-testid="submit-button"
                  >
                    {createInviteeMutation.isPending ? "Creating..." : "Create Invitation"}
                  </Button>
                  <Button 
                    type="button"
                    variant="outline"
                    onClick={() => setLocation("/admin/dashboard")}
                    data-testid="cancel-button"
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>

        {/* Preview Card */}
        <Card className="mt-8 bg-accent/50">
          <CardContent className="p-6">
            <h3 className="font-medium text-foreground mb-2 flex items-center gap-2">
              <Settings className="w-4 h-4 text-primary" />
              Invitation Link Preview
            </h3>
            <p className="text-sm text-muted-foreground mb-3">Generated link will be in this format:</p>
            <div className="bg-background p-4 rounded border border-border font-mono text-sm break-all">
              {window.location.origin}/invite/encrypted_guest_id
            </div>
            <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
              <Settings className="w-3 h-3" />
              The URL contains encrypted guest information for security
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
