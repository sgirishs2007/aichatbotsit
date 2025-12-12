import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Users, Plus, LogOut, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import LogoutDialog from "@/components/LogoutDialog";

const MemberDashboard = () => {
  const navigate = useNavigate();
  const [showLogout, setShowLogout] = useState(false);
  const [clubInfo, setClubInfo] = useState("");
  const [myUpdates, setMyUpdates] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const memberName = sessionStorage.getItem("memberName") || "Member";
  const clubName = sessionStorage.getItem("memberClub") || "Club";
  const memberId = sessionStorage.getItem("memberId");

  useEffect(() => {
    if (!memberId) {
      navigate("/member-login");
      return;
    }
    fetchMyUpdates();
  }, [memberId, navigate]);

  const fetchMyUpdates = async () => {
    const { data } = await supabase
      .from("club_updates")
      .select("*")
      .eq("submitted_by_id", memberId)
      .order("created_at", { ascending: false });
    
    if (data) setMyUpdates(data);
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
        submitted_by_type: "member",
        submitted_by_id: memberId,
        status: "pending", // Member updates need leader approval
      });

      if (error) throw error;

      toast.success("Information submitted! Waiting for club leader approval.");
      setClubInfo("");
      fetchMyUpdates();
    } catch (error) {
      console.error("Error:", error);
      toast.error("Failed to submit information");
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem("memberId");
    sessionStorage.removeItem("memberName");
    sessionStorage.removeItem("memberClub");
    sessionStorage.removeItem("memberEmail");
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-[#0a0a1a]">
      {/* Header */}
      <header className="bg-[#12122a]/80 backdrop-blur-xl border-b border-white/5 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-violet-500 rounded-xl flex items-center justify-center">
              <Users className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-semibold text-xl text-white">Member Dashboard</h1>
              <p className="text-sm text-muted-foreground">{memberName} • {clubName}</p>
            </div>
          </div>
          <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-white" onClick={() => setShowLogout(true)}>
            <LogOut className="w-5 h-5" />
          </Button>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-4xl mx-auto p-6 space-y-6">
        {/* Add Information Card */}
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-purple-500/20 rounded-lg">
              <FileText className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-white">Add Club Information</h2>
              <p className="text-sm text-muted-foreground">Your submission will be reviewed by the club leader</p>
            </div>
          </div>
          
          <Textarea
            placeholder="Enter information about your club (achievements, events, news, etc.)"
            value={clubInfo}
            onChange={(e) => setClubInfo(e.target.value)}
            className="min-h-[120px] bg-[#1a1a3a] border-white/10 text-white placeholder:text-muted-foreground mb-4"
          />
          
          <Button
            onClick={handleAddInfo}
            disabled={isLoading}
            className="bg-gradient-to-r from-purple-500 to-violet-500 hover:opacity-90"
          >
            <Plus className="w-4 h-4 mr-2" />
            {isLoading ? "Submitting..." : "Submit Information"}
          </Button>
        </div>

        {/* My Submissions */}
        <div className="glass-card rounded-2xl p-6">
          <h2 className="text-xl font-semibold text-white mb-4">My Submissions</h2>
          
          {myUpdates.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">No submissions yet</p>
          ) : (
            <div className="space-y-3">
              {myUpdates.map((update) => (
                <div key={update.id} className="bg-[#1a1a3a] rounded-xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      update.status === "approved" 
                        ? "bg-green-500/20 text-green-400" 
                        : update.status === "pending"
                        ? "bg-yellow-500/20 text-yellow-400"
                        : "bg-red-500/20 text-red-400"
                    }`}>
                      {update.status.charAt(0).toUpperCase() + update.status.slice(1)}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(update.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-white text-sm">{update.content}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <LogoutDialog open={showLogout} onOpenChange={setShowLogout} onConfirm={handleLogout} />
    </div>
  );
};

export default MemberDashboard;
