import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Heart, MapPin, Calendar, Clock, Camera, Send, Hotel, Phone, Mail, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { StickyHeader } from "@/components/sticky-header";
import { Carousel } from "@/components/carousel";
import { insertRsvpSchema } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";

// Import couple images
import image1 from "@assets/114A9081_1759400814123.jpg";
import image2 from "@assets/PDP_3447_1759400814135.jpg";
import image3 from "@assets/PDP_3518_1759400814136.jpg";

interface InvitationData {
  invitee: {
    name: string;
    allowStay: boolean;
    invitedBy: "groom" | "bride";
  };
  weddingData: {
    groomName: string;
    groomFather: string;
    brideName: string;
    brideMother: string;
    haldiDate: string;
    haldiTime: string;
    weddingDate: string;
    weddingTime: string;
    groomHaldiAddress: string;
    brideHaldiAddress: string;
    weddingVenue: string;
  };
  inviteeId: string;
}

type RsvpFormData = {
  attending: boolean;
  guestCount: number;
  phone: string;
  email?: string;
  message?: string;
  needsStay: boolean;
  stayDetails?: {
    checkIn: string;
    checkOut: string;
    roomType: string;
    specialRequirements?: string;
  };
};

export default function WeddingInvitation() {
  const [location] = useLocation();
  const [showStayDetails, setShowStayDetails] = useState(false);
  const { toast } = useToast();

  // Extract encrypted ID from URL
  const encryptedId = location.split("/invite/")[1];

  const { data: invitationData, isLoading } = useQuery<InvitationData>({
    queryKey: ["/api/invitation", encryptedId],
    enabled: !!encryptedId,
  });

  const rsvpFormSchema = insertRsvpSchema.omit({ inviteeId: true }).extend({
    phone: z.string().min(1, "Phone number is required"),
  });

  const form = useForm<RsvpFormData>({
    resolver: zodResolver(rsvpFormSchema),
    defaultValues: {
      attending: true,
      guestCount: 1,
      phone: "",
      email: "",
      message: "",
      needsStay: false,
    },
  });

  const rsvpMutation = useMutation({
    mutationFn: async (data: RsvpFormData) => {
      const rsvpData = {
        ...data,
        inviteeId: invitationData!.inviteeId,
      };
      const response = await apiRequest("POST", "/api/rsvp", rsvpData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "RSVP Submitted Successfully",
        description: "Thank you for confirming your attendance!",
      });
    },
    onError: () => {
      toast({
        title: "Failed to submit RSVP",
        description: "Please try again or contact us directly",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: RsvpFormData) => {
    rsvpMutation.mutate(data);
  };

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  // Gallery images
  const galleryImages = [
    { src: image1, alt: "Couple in outdoor setting" },
    { src: image2, alt: "Couple in traditional attire under banyan tree" },
    { src: image3, alt: "Couple in traditional attire on tree-lined path" },
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading invitation...</p>
        </div>
      </div>
    );
  }

  if (!invitationData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card>
          <CardContent className="p-8 text-center">
            <h1 className="text-2xl font-bold text-destructive mb-2">Invitation Not Found</h1>
            <p className="text-muted-foreground">This invitation link is invalid or has expired.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { invitee, weddingData } = invitationData;
  
  // Determine names order based on inviter
  const primaryName = invitee.invitedBy === "bride" ? weddingData.brideName : weddingData.groomName;
  const secondaryName = invitee.invitedBy === "bride" ? weddingData.groomName : weddingData.brideName;
  const haldiAddress = invitee.invitedBy === "groom" ? weddingData.groomHaldiAddress : weddingData.brideHaldiAddress;

  return (
    <div className="min-h-screen bg-background">
      <StickyHeader coupleInitials="V & S" />

      {/* Hero Section */}
      <div id="hero" className="relative h-screen">
        <img 
          src={image3}
          alt="Couple in traditional Indian attire" 
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 to-black/50"></div>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center text-white px-4 animate-fade-in">
            <p className="text-lg md:text-xl mb-4 tracking-widest uppercase">You're Invited to the Wedding of</p>
            
            <h1 className="font-serif text-5xl md:text-7xl lg:text-8xl font-bold mb-6">
              {primaryName}
              <span className="text-secondary mx-4">&</span>
              {secondaryName}
            </h1>
            
            {/* Personalized greeting */}
            <div className="bg-white/10 backdrop-blur-md rounded-lg px-8 py-4 inline-block mb-8">
              <p className="text-xl md:text-2xl font-script">
                Dear <span className="text-secondary font-bold">{invitee.name}</span>,
              </p>
              <p className="text-base mt-2">We would be honored by your presence</p>
            </div>
            
            <div className="flex items-center justify-center mb-8">
              <div className="h-px w-24 bg-white/50"></div>
              <Heart className="w-6 h-6 text-secondary mx-4" />
              <div className="h-px w-24 bg-white/50"></div>
            </div>
            
            <div className="font-script text-3xl md:text-5xl mb-2">Save the Date</div>
            <div className="text-2xl md:text-4xl font-bold">{weddingData.weddingDate}</div>
            <div className="text-lg md:text-xl mt-2">Dahanu, Maharashtra</div>
          </div>
        </div>
        
        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 text-white animate-bounce">
          <button onClick={() => scrollToSection("story")} data-testid="scroll-indicator">
            <ChevronDown className="w-8 h-8" />
          </button>
        </div>
      </div>

      {/* Our Story Section */}
      <div id="story" className="py-20 px-4 bg-gradient-to-b from-background to-accent/30">
        <div className="max-w-4xl mx-auto text-center">
          <div className="mb-6">
            <Heart className="w-12 h-12 text-secondary mx-auto" />
          </div>
          <h2 className="font-serif text-4xl md:text-5xl font-bold text-primary mb-6">Our Love Story</h2>
          <div className="flex items-center justify-center mb-8">
            <div className="h-px w-16 bg-secondary"></div>
            <span className="text-secondary text-2xl mx-4">∞</span>
            <div className="h-px w-16 bg-secondary"></div>
          </div>
          
          <div className="prose prose-lg max-w-3xl mx-auto text-foreground">
            <p className="text-lg leading-relaxed mb-6">
              Our journey began in the most unexpected way, when two hearts found each other amidst the chaos of everyday life. 
              What started as a friendship blossomed into a love story that we're excited to celebrate with all of you.
            </p>
            <p className="text-lg leading-relaxed">
              Through countless memories, shared dreams, and unwavering support, we've built a foundation of love and trust. 
              Now, we're ready to embark on this beautiful journey of marriage, and we couldn't imagine celebrating without you by our side.
            </p>
          </div>
        </div>
      </div>

      {/* Wedding Events Section */}
      <div id="events" className="py-20 px-4 bg-card">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-serif text-4xl md:text-5xl font-bold text-primary mb-4">Wedding Events</h2>
            <div className="flex items-center justify-center">
              <div className="h-px w-16 bg-secondary"></div>
              <span className="text-secondary text-2xl mx-4">🕉</span>
              <div className="h-px w-16 bg-secondary"></div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Haldi Ceremony */}
            <Card className="bg-gradient-to-br from-secondary/10 to-secondary/5 border-2 border-secondary/20 shadow-lg hover:shadow-xl transition">
              <CardContent className="p-8">
                <div className="text-center mb-6">
                  <div className="w-16 h-16 bg-secondary/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-3xl">🌿</span>
                  </div>
                  <h3 className="font-serif text-2xl font-bold text-foreground mb-2">Haldi Ceremony</h3>
                  <p className="text-sm text-muted-foreground uppercase tracking-wide">Traditional Celebration</p>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-foreground">
                    <Calendar className="w-4 h-4 text-primary" />
                    <span>{weddingData.haldiDate}</span>
                  </div>
                  <div className="flex items-center gap-3 text-foreground">
                    <Clock className="w-4 h-4 text-primary" />
                    <span>{weddingData.haldiTime}</span>
                  </div>
                  <div className="flex items-start gap-3 text-foreground">
                    <MapPin className="w-4 h-4 text-primary mt-1" />
                    <span className="text-sm">{haldiAddress}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Wedding Ceremony */}
            <Card className="bg-gradient-to-br from-primary/20 to-primary/10 border-2 border-primary shadow-lg hover:shadow-xl transition md:col-span-2 lg:col-span-1">
              <CardContent className="p-8">
                <div className="text-center mb-6">
                  <div className="w-16 h-16 bg-primary/30 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-3xl">💍</span>
                  </div>
                  <h3 className="font-serif text-2xl font-bold text-foreground mb-2">Wedding Ceremony</h3>
                  <p className="text-sm text-muted-foreground uppercase tracking-wide">Main Event</p>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-foreground">
                    <Calendar className="w-4 h-4 text-primary" />
                    <span>{weddingData.weddingDate}</span>
                  </div>
                  <div className="flex items-center gap-3 text-foreground">
                    <Clock className="w-4 h-4 text-primary" />
                    <span>{weddingData.weddingTime}</span>
                  </div>
                  <div className="flex items-start gap-3 text-foreground">
                    <MapPin className="w-4 h-4 text-primary mt-1" />
                    <span className="text-sm">{weddingData.weddingVenue}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Photo Gallery Section */}
      <div id="gallery" className="py-20 px-4 bg-gradient-to-b from-accent/30 to-background">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-serif text-4xl md:text-5xl font-bold text-primary mb-4">Our Gallery</h2>
            <div className="flex items-center justify-center">
              <div className="h-px w-16 bg-secondary"></div>
              <Camera className="w-6 h-6 text-secondary mx-4" />
              <div className="h-px w-16 bg-secondary"></div>
            </div>
            <p className="text-muted-foreground mt-4">Captured moments of our journey together</p>
          </div>

          <Carousel images={galleryImages} />
        </div>
      </div>

      {/* RSVP Section */}
      <div id="rsvp" className="py-20 px-4 bg-card">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="font-serif text-4xl md:text-5xl font-bold text-primary mb-4">RSVP</h2>
            <div className="flex items-center justify-center mb-6">
              <div className="h-px w-16 bg-secondary"></div>
              <Send className="w-6 h-6 text-secondary mx-4" />
              <div className="h-px w-16 bg-secondary"></div>
            </div>
            <p className="text-lg text-muted-foreground">Please confirm your attendance by November 1, 2025</p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="bg-gradient-to-br from-accent/30 to-background rounded-xl p-8 md:p-10 shadow-xl border border-border space-y-8">
              {/* Guest Information */}
              <div>
                <h3 className="font-serif text-2xl font-bold text-foreground mb-6 flex items-center gap-2">
                  <Heart className="w-5 h-5 text-primary" />
                  Guest Information
                </h3>
                
                {/* Pre-filled guest name */}
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-2 text-foreground">Your Name</label>
                  <Input 
                    value={invitee.name}
                    disabled
                    className="bg-muted"
                    data-testid="guest-name"
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone Number *</FormLabel>
                        <FormControl>
                          <Input 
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
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email Address</FormLabel>
                        <FormControl>
                          <Input 
                            type="email" 
                            placeholder="your@email.com"
                            {...field}
                            data-testid="input-email"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Attendance Confirmation */}
              <FormField
                control={form.control}
                name="attending"
                render={({ field }) => (
                  <FormItem className="space-y-3">
                    <FormLabel className="font-serif text-2xl font-bold text-foreground flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-primary" />
                      Attendance Confirmation
                    </FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={(value) => field.onChange(value === "true")}
                        defaultValue={field.value ? "true" : "false"}
                        className="space-y-4"
                      >
                        <div className="flex items-center space-x-4 p-4 border border-border rounded-md bg-background hover:border-primary transition cursor-pointer">
                          <RadioGroupItem value="true" id="attending-yes" />
                          <label htmlFor="attending-yes" className="flex-1 cursor-pointer">
                            <span className="font-medium text-foreground">Yes, I will be attending</span>
                            <p className="text-sm text-muted-foreground mt-1">Looking forward to celebrating with you!</p>
                          </label>
                        </div>
                        
                        <div className="flex items-center space-x-4 p-4 border border-border rounded-md bg-background hover:border-destructive transition cursor-pointer">
                          <RadioGroupItem value="false" id="attending-no" />
                          <label htmlFor="attending-no" className="flex-1 cursor-pointer">
                            <span className="font-medium text-foreground">Sorry, I can't make it</span>
                            <p className="text-sm text-muted-foreground mt-1">Will be there in spirit</p>
                          </label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Guest Count */}
              <FormField
                control={form.control}
                name="guestCount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Number of Guests *</FormLabel>
                    <Select onValueChange={(value) => field.onChange(parseInt(value))}>
                      <FormControl>
                        <SelectTrigger data-testid="select-guest-count">
                          <SelectValue placeholder="Select number of guests" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="1">1 Guest</SelectItem>
                        <SelectItem value="2">2 Guests</SelectItem>
                        <SelectItem value="3">3 Guests</SelectItem>
                        <SelectItem value="4">4 Guests</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Conditional Stay Booking Section */}
              {invitee.allowStay && (
                <div className="bg-primary/5 rounded-lg p-6 border-2 border-primary/20">
                  <h3 className="font-serif text-2xl font-bold text-foreground mb-4 flex items-center gap-2">
                    <Hotel className="w-5 h-5 text-primary" />
                    Accommodation Request
                  </h3>
                  <p className="text-sm text-muted-foreground mb-6">
                    We've arranged accommodation for out-of-town guests. Please let us know if you need a room.
                  </p>
                  
                  <FormField
                    control={form.control}
                    name="needsStay"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={(checked) => {
                              field.onChange(checked);
                              setShowStayDetails(!!checked);
                            }}
                            data-testid="checkbox-needs-stay"
                          />
                        </FormControl>
                        <div className="space-y-1 leading-none">
                          <FormLabel className="font-medium">
                            Yes, I need accommodation
                          </FormLabel>
                        </div>
                      </FormItem>
                    )}
                  />

                  {showStayDetails && (
                    <div className="mt-6 space-y-4 pl-6 border-l-2 border-primary/20">
                      <div className="grid md:grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="stayDetails.checkIn"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Check-in Date</FormLabel>
                              <Select onValueChange={field.onChange}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-checkin">
                                    <SelectValue placeholder="Select date" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="2025-11-14">November 14, 2025</SelectItem>
                                  <SelectItem value="2025-11-15">November 15, 2025</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="stayDetails.checkOut"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Check-out Date</FormLabel>
                              <Select onValueChange={field.onChange}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-checkout">
                                    <SelectValue placeholder="Select date" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="2025-11-15">November 15, 2025</SelectItem>
                                  <SelectItem value="2025-11-16">November 16, 2025</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <FormField
                        control={form.control}
                        name="stayDetails.roomType"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Room Type</FormLabel>
                            <Select onValueChange={field.onChange}>
                              <FormControl>
                                <SelectTrigger data-testid="select-room-type">
                                  <SelectValue placeholder="Select room type" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="single">Single Room</SelectItem>
                                <SelectItem value="double">Double Room</SelectItem>
                                <SelectItem value="family">Family Room</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="stayDetails.specialRequirements"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Special Requirements</FormLabel>
                            <FormControl>
                              <Textarea 
                                rows={2}
                                placeholder="Any dietary restrictions, accessibility needs, etc."
                                {...field}
                                data-testid="textarea-special-requirements"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Additional Message */}
              <FormField
                control={form.control}
                name="message"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Message for the Couple (Optional)</FormLabel>
                    <FormControl>
                      <Textarea 
                        rows={4}
                        placeholder="Share your wishes, memories, or any message..."
                        {...field}
                        data-testid="textarea-message"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Submit Button */}
              <Button 
                type="submit"
                className="w-full bg-primary hover:bg-primary/90 py-4 text-lg"
                disabled={rsvpMutation.isPending}
                data-testid="submit-rsvp"
              >
                {rsvpMutation.isPending ? "Submitting..." : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Submit RSVP
                  </>
                )}
              </Button>

              <p className="text-sm text-muted-foreground text-center mt-4 flex items-center justify-center gap-1">
                <Heart className="w-3 h-3" />
                Your information is secure and will only be used for wedding planning purposes
              </p>
            </form>
          </Form>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-primary text-primary-foreground py-12 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="mb-6">
            <h3 className="font-script text-4xl mb-2">Vaibhav & Swapnali</h3>
            <p className="text-primary-foreground/80">{weddingData.weddingDate}</p>
          </div>
          
          <div className="flex items-center justify-center mb-6">
            <div className="h-px w-24 bg-primary-foreground/30"></div>
            <Heart className="w-6 h-6 text-secondary mx-4" />
            <div className="h-px w-24 bg-primary-foreground/30"></div>
          </div>

          <p className="text-sm text-primary-foreground/70">
            Made with <Heart className="w-4 h-4 text-secondary mx-1 inline" /> for our special day
          </p>
          <p className="text-xs text-primary-foreground/50 mt-2">
            © 2025 Vaibhav & Swapnali Wedding. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
