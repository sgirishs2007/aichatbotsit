import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Crown, Plus, Calendar, FileText, LogOut, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import LogoutDialog from "@/components/LogoutDialog";
import ConfirmDialog from "@/components/ConfirmDialog";

const LeaderDashboard = () => {
  const navigate = useNavigate();
  const [showLogout, setShowLogout] = useState(false);
  const [clubInfo, setClubInfo] = useState("");
  const [eventTitle, setEventTitle] = useState("");
  const [eventDesc, setEventDesc] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [pendingMembers, setPendingMembers] = useState<any[]>([]);
  const [pendingUpdates, setPendingUpdates] = useState<any[]>([]);
  const [confirmAction, setConfirmAction] = useState<{ type: string; id: string; action: string } | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const leaderName = sessionStorage.getItem("leaderName") || "Leader";
  const clubName = sessionStorage.getItem("leaderClub") || "Club";
  const leaderId = sessionStorage.getItem("leaderId");

  useEffect(() => {
    if (!leaderId) {
      navigate("/leader-login");
      return;
    }
    fetchPendingItems();
  }, [leaderId, navigate]);

  const fetchPendingItems = async () => {
    // Fetch pending member requests for this club
    const { data: members } = await supabase
      .from("club_members")
      .select("*")
      .eq("club_name", clubName)
      .eq("status", "pending");
    
    if (members) setPendingMembers(members);

    // Fetch pending updates from members
    const { data: updates } = await supabase
      .from("club_updates")
      .select("*")
      .eq("club_name", clubName)
      .eq("submitted_by_type", "member")
      .eq("status", "pending");
    
    if (updates) setPendingUpdates(updates);
  };

  const handleAddInfo = async () => {
    if (!clubInfo.trim()) {
      toast.error("Please enter club information");
      return;
    }

    setIsLoading(true);
    try {
      const { error } = await supabase.from("club_updates").insert({
        club_name: clubName,
        update_type: "info",
        content: clubInfo.trim(),
        submitted_by_type: "leader",
        submitted_by_id: leaderId,
        status: "approved", // Leader updates are auto-approved
      });

      if (error) throw error;

      toast.success("Club information added successfully!");
      setClubInfo("");
    } catch (error) {
      console.error("Error:", error);
      toast.error("Failed to add information");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddEvent = async () => {
    if (!eventTitle.trim()) {
      toast.error("Please enter event title");
      return;
    }

    setIsLoading(true);
    try {
      const { error } = await supabase.from("upcoming_events").insert({
        club_name: clubName,
        title: eventTitle.trim(),
        description: eventDesc.trim() || null,
        event_date: eventDate || null,
        created_by: leaderId,
      });

      if (error) throw error;

      toast.success("Event added! Students will see it in notifications.");
      setEventTitle("");
      setEventDesc("");
      setEventDate("");
    } catch (error) {
      console.error("Error:", error);
      toast.error("Failed to add event");
    } finally {
      setIsLoading(false);
    }
  };

  const handleMemberAction = async (memberId: string, action: "approve" | "reject") => {
    try {
      if (action === "approve") {
        await supabase
          .from("club_members")
          .update({ status: "approved" })
          .eq("id", memberId);
        toast.success("Member approved!");
      } else {
        await supabase
          .from("club_members")
          .update({ status: "rejected" })
          .eq("id", memberId);
        toast.success("Member rejected");
      }
      fetchPendingItems();
    } catch (error) {
      toast.error("Action failed");
    }
    setConfirmAction(null);
  };

  const handleUpdateAction = async (updateId: string, action: "approve" | "reject") => {
    try {
      if (action === "approve") {
        await supabase
          .from("club_updates")
          .update({ status: "approved" })
          .eq("id", updateId);
        toast.success("Update approved! Chatbot will now include this information.");
      } else {
        await supabase
          .from("club_updates")
          .delete()
          .eq("id", updateId);
        toast.success("Update rejected");
      }
      fetchPendingItems();
    } catch (error) {
      toast.error("Action failed");
    }
    setConfirmAction(null);
  };

  const handleLogout = () => {
    sessionStorage.removeItem("leaderEmail");
    sessionStorage.removeItem("leaderId");
    sessionStorage.removeItem("leaderName");
    sessionStorage.removeItem("leaderClub");
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="glass-card border-b border-border/50 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 login-card-leader rounded-full flex items-center justify-center">
              <Crown className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-display font-bold text-xl text-foreground">Club Leader Dashboard</h1>
              <p className="text-sm text-muted-foreground">{leaderName} • {clubName}</p>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={() => setShowLogout(true)}>
            <LogOut className="w-5 h-5" />
          </Button>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-6xl mx-auto p-6">
        <Tabs defaultValue="info" className="space-y-6">
          <TabsList className="glass-card p-1">
            <TabsTrigger value="info" className="data-[state=active]:login-card-leader data-[state=active]:text-white">
              <FileText className="w-4 h-4 mr-2" />
              Add Info
            </TabsTrigger>
            <TabsTrigger value="events" className="data-[state=active]:login-card-leader data-[state=active]:text-white">
              <Calendar className="w-4 h-4 mr-2" />
              Add Event
            </TabsTrigger>
            <TabsTrigger value="members" className="data-[state=active]:login-card-leader data-[state=active]:text-white">
              Member Requests ({pendingMembers.length})
            </TabsTrigger>
            <TabsTrigger value="updates" className="data-[state=active]:login-card-leader data-[state=active]:text-white">
              Pending Updates ({pendingUpdates.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="info" className="glass-card rounded-2xl p-6">
            <h2 className="text-xl font-display font-bold mb-4">Add Club Information</h2>
            <p className="text-muted-foreground mb-4">
              Add new information about your club. This will be included in the chatbot's knowledge base.
            </p>
            <div className="space-y-4">
              <Textarea
                placeholder="Enter information about your club (achievements, upcoming plans, new initiatives, etc.)"
                value={clubInfo}
                onChange={(e) => setClubInfo(e.target.value)}
                className="input-glass min-h-[150px]"
              />
              <Button
                onClick={handleAddInfo}
                disabled={isLoading}
                className="login-card-leader hover:opacity-90"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Information
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="events" className="glass-card rounded-2xl p-6">
            <h2 className="text-xl font-display font-bold mb-4">Add Upcoming Event</h2>
            <p className="text-muted-foreground mb-4">
              Add an upcoming event. Students will see this in their notifications.
            </p>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Event Title</Label>
                <Input
                  placeholder="Enter event title"
                  value={eventTitle}
                  onChange={(e) => setEventTitle(e.target.value)}
                  className="input-glass"
                />
              </div>
              <div className="space-y-2">
                <Label>Description (Optional)</Label>
                <Textarea
                  placeholder="Enter event description"
                  value={eventDesc}
                  onChange={(e) => setEventDesc(e.target.value)}
                  className="input-glass"
                />
              </div>
              <div className="space-y-2">
                <Label>Event Date (Optional)</Label>
                <Input
                  type="datetime-local"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="input-glass"
                />
              </div>
              <Button
                onClick={handleAddEvent}
                disabled={isLoading}
                className="login-card-leader hover:opacity-90"
              >
                <Calendar className="w-4 h-4 mr-2" />
                Add Event
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="members" className="glass-card rounded-2xl p-6">
            <h2 className="text-xl font-display font-bold mb-4">Pending Member Requests</h2>
            {pendingMembers.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No pending member requests</p>
            ) : (
              <div className="space-y-4">
                {pendingMembers.map((member) => (
                  <div key={member.id} className="bg-muted/30 rounded-xl p-4 flex items-center justify-between">
                    <div>
                      <p className="font-semibold">{member.name}</p>
                      <p className="text-sm text-muted-foreground">{member.email} • Year {member.year}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        className="bg-accent hover:bg-accent/90"
                        onClick={() => setConfirmAction({ type: "member", id: member.id, action: "approve" })}
                      >
                        <Check className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => setConfirmAction({ type: "member", id: member.id, action: "reject" })}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="updates" className="glass-card rounded-2xl p-6">
            <h2 className="text-xl font-display font-bold mb-4">Pending Member Updates</h2>
            <p className="text-muted-foreground mb-4">
              Review information submitted by club members. Approved updates will be added to the chatbot.
            </p>
            {pendingUpdates.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No pending updates</p>
            ) : (
              <div className="space-y-4">
                {pendingUpdates.map((update) => (
                  <div key={update.id} className="bg-muted/30 rounded-xl p-4">
                    <p className="mb-3">{update.content}</p>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        className="bg-accent hover:bg-accent/90"
                        onClick={() => setConfirmAction({ type: "update", id: update.id, action: "approve" })}
                      >
                        <Check className="w-4 h-4 mr-1" /> Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => setConfirmAction({ type: "update", id: update.id, action: "reject" })}
                      >
                        <X className="w-4 h-4 mr-1" /> Reject
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>

      <LogoutDialog open={showLogout} onOpenChange={setShowLogout} onConfirm={handleLogout} />
      
      <ConfirmDialog
        open={!!confirmAction}
        onOpenChange={() => setConfirmAction(null)}
        title={`Confirm ${confirmAction?.action === "approve" ? "Approval" : "Rejection"}`}
        description={`Are you sure you want to ${confirmAction?.action} this ${confirmAction?.type}?`}
        onConfirm={() => {
          if (confirmAction?.type === "member") {
            handleMemberAction(confirmAction.id, confirmAction.action as "approve" | "reject");
          } else if (confirmAction?.type === "update") {
            handleUpdateAction(confirmAction.id, confirmAction.action as "approve" | "reject");
          }
        }}
      />
    </div>
  );
};

export default LeaderDashboard;
