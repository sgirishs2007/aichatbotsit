import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Shield, Users, Crown, Check, X, Trash2, LogOut, Star, Plus, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import LogoutDialog from "@/components/LogoutDialog";
import ConfirmDialog from "@/components/ConfirmDialog";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState<any[]>([]);
  const [pendingLeaders, setPendingLeaders] = useState<any[]>([]);
  const [approvedLeaders, setApprovedLeaders] = useState<any[]>([]);
  const [feedback, setFeedback] = useState<any[]>([]);
  const [clubs, setClubs] = useState<any[]>([]);
  const [clubMembers, setClubMembers] = useState<any[]>([]);
  const [selectedClub, setSelectedClub] = useState<string>("");
  const [newClubName, setNewClubName] = useState("");
  const [showLogout, setShowLogout] = useState(false);
  const [confirmAction, setConfirmAction] = useState<any>(null);

  useEffect(() => {
    if (!sessionStorage.getItem("adminId")) {
      navigate("/admin-login");
      return;
    }
    fetchData();
    fetchAllClubMembers();
  }, [navigate]);

  const fetchData = async () => {
    const { data: usersData } = await supabase.from("users").select("*").order("last_active", { ascending: false });
    if (usersData) setUsers(usersData);

    const { data: pending } = await supabase.from("club_leaders").select("*").eq("status", "pending");
    if (pending) setPendingLeaders(pending);

    const { data: approved } = await supabase.from("club_leaders").select("*").eq("status", "approved");
    if (approved) setApprovedLeaders(approved);

    const { data: feedbackData } = await supabase.from("feedback").select("*").order("created_at", { ascending: false });
    if (feedbackData) setFeedback(feedbackData);

    const { data: clubsData } = await supabase.from("clubs").select("*").order("name");
    if (clubsData) setClubs(clubsData);
  };

  const fetchAllClubMembers = async () => {
    const { data } = await supabase
      .from("club_members")
      .select("*")
      .eq("status", "approved")
      .order("club_name")
      .order("name");
    
    if (data) setClubMembers(data);
  };

  const filterClubMembers = async (clubName: string) => {
    setSelectedClub(clubName);
    if (clubName === "all") {
      fetchAllClubMembers();
    } else {
      const { data } = await supabase
        .from("club_members")
        .select("*")
        .eq("club_name", clubName)
        .eq("status", "approved")
        .order("name");
      
      if (data) setClubMembers(data);
    }
  };

  const handleLeaderAction = async (id: string, action: "approve" | "reject") => {
    await supabase.from("club_leaders").update({ status: action === "approve" ? "approved" : "rejected" }).eq("id", id);
    toast.success(`Leader ${action}d`);
    fetchData();
    setConfirmAction(null);
  };

  const handleDeleteLeader = async (id: string) => {
    await supabase.from("club_leaders").delete().eq("id", id);
    toast.success("Leader removed");
    fetchData();
    setConfirmAction(null);
  };

  const handleAddClub = async () => {
    if (!newClubName.trim()) {
      toast.error("Please enter a club name");
      return;
    }

    const { error } = await supabase.from("clubs").insert({ name: newClubName.trim() });
    if (error) {
      toast.error("Failed to add club");
      return;
    }

    toast.success("Club added successfully");
    setNewClubName("");
    fetchData();
  };

  const handleDeleteClub = async (id: string) => {
    await supabase.from("clubs").delete().eq("id", id);
    toast.success("Club deleted");
    fetchData();
    setConfirmAction(null);
  };

  const avgRating = feedback.length > 0 
    ? (feedback.reduce((acc, f) => acc + f.rating, 0) / feedback.length).toFixed(1)
    : "N/A";

  return (
    <div className="min-h-screen bg-[#0a0a1a]">
      <header className="bg-[#12122a]/80 backdrop-blur-xl border-b border-white/5 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-amber-500 rounded-xl flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <h1 className="font-semibold text-xl text-white">Admin Dashboard</h1>
          </div>
          <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-white" onClick={() => setShowLogout(true)}>
            <LogOut className="w-5 h-5" />
          </Button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-6">
        <Tabs defaultValue="users" className="space-y-6">
          <TabsList className="glass-card p-1 flex-wrap h-auto">
            <TabsTrigger value="users" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-amber-500 data-[state=active]:text-white">
              <Users className="w-4 h-4 mr-2" />Users ({users.length})
            </TabsTrigger>
            <TabsTrigger value="pending" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-amber-500 data-[state=active]:text-white">
              <Crown className="w-4 h-4 mr-2" />Pending ({pendingLeaders.length})
            </TabsTrigger>
            <TabsTrigger value="leaders" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-amber-500 data-[state=active]:text-white">
              Approved Leaders ({approvedLeaders.length})
            </TabsTrigger>
            <TabsTrigger value="feedback" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-amber-500 data-[state=active]:text-white">
              <Star className="w-4 h-4 mr-2" />Feedback
            </TabsTrigger>
            <TabsTrigger value="clubs" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-amber-500 data-[state=active]:text-white">
              <Building2 className="w-4 h-4 mr-2" />Clubs ({clubs.length})
            </TabsTrigger>
            <TabsTrigger value="members" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-amber-500 data-[state=active]:text-white">
              Club Members
            </TabsTrigger>
          </TabsList>

          <TabsContent value="users" className="glass-card rounded-2xl p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Registered Users</h2>
            {users.length === 0 ? <p className="text-muted-foreground text-center py-8">No users yet</p> : (
              <div className="space-y-3">
                {users.map((user) => (
                  <div key={user.id} className="bg-[#1a1a3a] rounded-xl p-4 flex justify-between items-center">
                    <div>
                      <p className="font-semibold text-white">{user.name}</p>
                      <p className="text-sm text-muted-foreground">Last active: {new Date(user.last_active).toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="pending" className="glass-card rounded-2xl p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Pending Leader Requests</h2>
            {pendingLeaders.length === 0 ? <p className="text-muted-foreground text-center py-8">No pending requests</p> : (
              <div className="space-y-3">
                {pendingLeaders.map((leader) => (
                  <div key={leader.id} className="bg-[#1a1a3a] rounded-xl p-4 flex justify-between items-center">
                    <div>
                      <p className="font-semibold text-white">{leader.name}</p>
                      <p className="text-sm text-muted-foreground">{leader.club_name} • {leader.email}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" className="bg-green-500 hover:bg-green-600" onClick={() => setConfirmAction({ type: "approve", id: leader.id })}>
                        <Check className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="destructive" onClick={() => setConfirmAction({ type: "reject", id: leader.id })}>
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="leaders" className="glass-card rounded-2xl p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Approved Club Leaders</h2>
            {approvedLeaders.length === 0 ? <p className="text-muted-foreground text-center py-8">No approved leaders</p> : (
              <div className="space-y-3">
                {approvedLeaders.map((leader) => (
                  <div key={leader.id} className="bg-[#1a1a3a] rounded-xl p-4 flex justify-between items-center">
                    <div>
                      <p className="font-semibold text-white">{leader.name}</p>
                      <p className="text-sm text-muted-foreground">{leader.club_name} • {leader.email}</p>
                    </div>
                    <Button size="sm" variant="destructive" onClick={() => setConfirmAction({ type: "delete", id: leader.id })}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="feedback" className="glass-card rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-white">User Feedback</h2>
              <div className="flex items-center gap-2 bg-[#1a1a3a] px-4 py-2 rounded-lg">
                <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                <span className="text-white font-semibold">{avgRating}</span>
                <span className="text-muted-foreground">({feedback.length} reviews)</span>
              </div>
            </div>
            {feedback.length === 0 ? <p className="text-muted-foreground text-center py-8">No feedback yet</p> : (
              <div className="space-y-3">
                {feedback.map((f) => (
                  <div key={f.id} className="bg-[#1a1a3a] rounded-xl p-4">
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-semibold text-white">{f.user_name}</p>
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className={`w-4 h-4 ${i < f.rating ? "text-yellow-400 fill-yellow-400" : "text-muted-foreground"}`} />
                        ))}
                      </div>
                    </div>
                    {f.comment && <p className="text-muted-foreground text-sm">{f.comment}</p>}
                    <p className="text-xs text-muted-foreground mt-2">{new Date(f.created_at).toLocaleString()}</p>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="clubs" className="glass-card rounded-2xl p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Manage Clubs</h2>
            
            <div className="flex gap-3 mb-6">
              <Input
                placeholder="Enter new club name"
                value={newClubName}
                onChange={(e) => setNewClubName(e.target.value)}
                className="bg-[#1a1a3a] border-white/10 text-white"
              />
              <Button onClick={handleAddClub} className="bg-gradient-to-r from-orange-500 to-amber-500 hover:opacity-90">
                <Plus className="w-4 h-4 mr-2" />Add Club
              </Button>
            </div>

            <div className="space-y-3">
              {clubs.map((club) => (
                <div key={club.id} className="bg-[#1a1a3a] rounded-xl p-4 flex justify-between items-center">
                  <div>
                    <p className="font-semibold text-white">{club.name}</p>
                    {club.lead_name && <p className="text-sm text-muted-foreground">Lead: {club.lead_name}</p>}
                  </div>
                  <Button size="sm" variant="destructive" onClick={() => setConfirmAction({ type: "deleteClub", id: club.id, name: club.name })}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="members" className="glass-card rounded-2xl p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Club Members ({clubMembers.length})</h2>
            
            <div className="mb-6">
              <Select value={selectedClub || "all"} onValueChange={filterClubMembers}>
                <SelectTrigger className="bg-[#1a1a3a] border-white/10 text-white max-w-md">
                  <SelectValue placeholder="Filter by club" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Clubs</SelectItem>
                  {clubs.map((club) => (
                    <SelectItem key={club.id} value={club.name}>{club.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {clubMembers.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No members found</p>
            ) : (
              <div className="space-y-3">
                {clubMembers.map((member) => (
                  <div key={member.id} className="bg-[#1a1a3a] rounded-xl p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-semibold text-white">{member.name}</p>
                        <p className="text-sm text-muted-foreground">{member.email}</p>
                        <div className="flex gap-4 mt-1 text-xs text-muted-foreground">
                          <span className="text-purple-400">{member.club_name}</span>
                          {member.usn && <span>USN: {member.usn}</span>}
                          <span>Year: {member.year}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>

      <LogoutDialog open={showLogout} onOpenChange={setShowLogout} onConfirm={() => { sessionStorage.clear(); navigate("/"); }} />
      <ConfirmDialog
        open={!!confirmAction}
        onOpenChange={() => setConfirmAction(null)}
        title={`Confirm ${confirmAction?.type}`}
        description="Are you sure? This action cannot be undone."
        onConfirm={() => {
          if (confirmAction?.type === "delete") handleDeleteLeader(confirmAction.id);
          else if (confirmAction?.type === "deleteClub") handleDeleteClub(confirmAction.id);
          else handleLeaderAction(confirmAction?.id, confirmAction?.type);
        }}
      />
    </div>
  );
};

export default AdminDashboard;
