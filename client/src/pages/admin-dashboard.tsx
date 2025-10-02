import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { Plus, LogOut, Users, CheckCircle, Clock, Hotel, Copy, Edit, Trash2, Filter, Search, Link2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { getCurrentUser, logout } from "@/lib/auth";
import { createInvitationUrl } from "@/lib/crypto";
import { apiRequest } from "@/lib/queryClient";

interface InviteeWithRsvp {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  relationship?: string;
  allowStay: boolean;
  encryptedId: string;
  rsvpStatus: "confirmed" | "pending";
  rsvp?: {
    attending: boolean;
    guestCount: number;
    needsStay: boolean;
  };
}

interface DashboardStats {
  totalInvitees: number;
  rsvpConfirmed: number;
  pending: number;
  stayRequests: number;
}

export default function AdminDashboard() {
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();

  const { data: user, isLoading: isUserLoading } = useQuery({
    queryKey: ["/api/auth/me"],
    queryFn: getCurrentUser,
  });

  const { data: invitees = [] } = useQuery<InviteeWithRsvp[]>({
    queryKey: ["/api/invitees"],
    enabled: !!user,
  });

  const { data: stats } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
    enabled: !!user,
  });

  const logoutMutation = useMutation({
    mutationFn: logout,
    onSuccess: () => {
      setLocation("/admin/login");
      toast({
        title: "Logged out successfully",
      });
    },
  });

  const deleteInviteeMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/invitees/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/invitees"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      toast({
        title: "Invitee deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Failed to delete invitee",
        variant: "destructive",
      });
    },
  });

  const copyInvitationLink = (encryptedId: string) => {
    const url = createInvitationUrl(encryptedId);
    navigator.clipboard.writeText(url);
    toast({
      title: "Link copied to clipboard",
      description: "Share this link with your guest",
    });
  };

  const filteredInvitees = invitees.filter(invitee =>
    invitee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    invitee.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getInitials = (name: string) => {
    return name.split(" ").map(n => n[0]).join("").toUpperCase();
  };

  if (isUserLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    setLocation("/admin/login");
    return null;
  }

  return (
    <div className="min-h-screen py-12 px-4 bg-background">
      <div className="max-w-7xl mx-auto">
        {/* Dashboard Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="font-serif text-3xl md:text-4xl font-bold text-primary mb-2">
              {user.role === "groom" ? "Groom" : "Bride"} Dashboard
            </h1>
            <p className="text-muted-foreground">Welcome back, {user.name}</p>
          </div>
          <div className="flex gap-3">
            <Button 
              onClick={() => setLocation("/admin/add-invitee")}
              className="bg-primary hover:bg-primary/90"
              data-testid="add-invitee-button"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Invitee
            </Button>
            <Button 
              variant="outline"
              onClick={() => logoutMutation.mutate()}
              disabled={logoutMutation.isPending}
              data-testid="logout-button"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-muted-foreground">Total Invitees</p>
                <Users className="w-5 h-5 text-primary" />
              </div>
              <p className="text-3xl font-bold text-foreground" data-testid="stat-total">
                {stats?.totalInvitees || 0}
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-muted-foreground">RSVP Confirmed</p>
                <CheckCircle className="w-5 h-5 text-success" />
              </div>
              <p className="text-3xl font-bold text-foreground" data-testid="stat-confirmed">
                {stats?.rsvpConfirmed || 0}
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-muted-foreground">Pending Response</p>
                <Clock className="w-5 h-5 text-secondary" />
              </div>
              <p className="text-3xl font-bold text-foreground" data-testid="stat-pending">
                {stats?.pending || 0}
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-muted-foreground">Stay Requests</p>
                <Hotel className="w-5 h-5 text-primary" />
              </div>
              <p className="text-3xl font-bold text-foreground" data-testid="stat-stay">
                {stats?.stayRequests || 0}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* General Public URL */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <h3 className="font-semibold text-lg mb-2 flex items-center gap-2">
                  <Link2 className="w-5 h-5 text-primary" />
                  General Public URL
                </h3>
                <p className="text-sm text-muted-foreground mb-3">
                  Share this link with guests whose names you don't have. This link shows the wedding details without personalization or RSVP options.
                </p>
                <div className="flex items-center gap-3 bg-accent/30 p-3 rounded-md">
                  <code className="text-sm flex-1 break-all">
                    {typeof window !== 'undefined' ? window.location.origin : ''}/invite/public
                  </code>
                  <Button 
                    size="sm" 
                    onClick={() => {
                      if (typeof window !== 'undefined') {
                        navigator.clipboard.writeText(`${window.location.origin}/invite/public`);
                        toast({
                          title: "Public URL copied",
                          description: "Share this link with the general public",
                        });
                      }
                    }}
                    data-testid="copy-public-url"
                  >
                    <Copy className="w-4 h-4 mr-1" />
                    Copy
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Invitees Table */}
        <Card className="shadow-xl">
          <CardContent className="p-0">
            <div className="p-6 border-b border-border">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <h2 className="font-serif text-2xl font-bold text-foreground">Invitees List</h2>
                <div className="flex gap-3 w-full md:w-auto">
                  <div className="relative flex-1 md:w-64">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <Input 
                      placeholder="Search guests..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                      data-testid="search-input"
                    />
                  </div>
                  <Button variant="outline" size="icon" data-testid="filter-button">
                    <Filter className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="text-left px-6 py-4 text-sm font-semibold text-foreground">Guest Name</th>
                    <th className="text-left px-6 py-4 text-sm font-semibold text-foreground">RSVP Status</th>
                    <th className="text-left px-6 py-4 text-sm font-semibold text-foreground">Stay Request</th>
                    <th className="text-left px-6 py-4 text-sm font-semibold text-foreground">Guest Count</th>
                    <th className="text-left px-6 py-4 text-sm font-semibold text-foreground">Invitation Link</th>
                    <th className="text-left px-6 py-4 text-sm font-semibold text-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredInvitees.map((invitee) => (
                    <tr key={invitee.id} className="hover:bg-accent/50 transition" data-testid={`invitee-row-${invitee.id}`}>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <Avatar>
                            <AvatarFallback className="bg-primary/10 text-primary">
                              {getInitials(invitee.name)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium text-foreground">{invitee.name}</p>
                            {invitee.email && (
                              <p className="text-sm text-muted-foreground">{invitee.email}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <Badge 
                          variant={invitee.rsvpStatus === "confirmed" ? "default" : "secondary"}
                          className={invitee.rsvpStatus === "confirmed" ? "bg-success/10 text-success hover:bg-success/20" : ""}
                        >
                          {invitee.rsvpStatus === "confirmed" ? (
                            <>
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Confirmed
                            </>
                          ) : (
                            <>
                              <Clock className="w-3 h-3 mr-1" />
                              Pending
                            </>
                          )}
                        </Badge>
                      </td>
                      <td className="px-6 py-4">
                        <Badge 
                          variant={invitee.rsvp?.needsStay ? "default" : "outline"}
                          className={invitee.rsvp?.needsStay ? "bg-primary/10 text-primary" : ""}
                        >
                          <Hotel className="w-3 h-3 mr-1" />
                          {invitee.rsvp?.needsStay ? "Yes" : "No"}
                        </Badge>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-medium">{invitee.rsvp?.guestCount || "-"}</span>
                      </td>
                      <td className="px-6 py-4">
                        <Button 
                          variant="ghost"
                          size="sm"
                          onClick={() => copyInvitationLink(invitee.encryptedId)}
                          className="text-primary hover:text-primary/80"
                          data-testid={`copy-link-${invitee.id}`}
                        >
                          <Copy className="w-3 h-3 mr-1" />
                          Copy Link
                        </Button>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <Button variant="ghost" size="icon" data-testid={`edit-${invitee.id}`}>
                            <Edit className="w-4 h-4 text-primary" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => deleteInviteeMutation.mutate(invitee.id)}
                            disabled={deleteInviteeMutation.isPending}
                            data-testid={`delete-${invitee.id}`}
                          >
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {filteredInvitees.length === 0 && (
              <div className="text-center py-12">
                <p className="text-muted-foreground">No invitees found</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
