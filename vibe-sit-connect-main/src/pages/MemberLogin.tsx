import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Users, Mail, Lock, User, BookOpen, Hash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

// Validation helpers
const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validatePassword = (password: string): boolean => {
  return password.length >= 8;
};

// USN format: first digit 1 or 4, then SI, then 10-99, then 2 letters, then 3 digits
// Example: 4SI25CS142
const validateUSN = (usn: string): boolean => {
  const usnRegex = /^[14]SI[1-9][0-9][A-Z]{2}[0-9]{3}$/i;
  return usnRegex.test(usn);
};

const MemberLogin = () => {
  const navigate = useNavigate();
  const [isRegistering, setIsRegistering] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [clubs, setClubs] = useState<{ id: string; name: string }[]>([]);
  const [errors, setErrors] = useState<{ email?: string; password?: string; usn?: string }>({});

  // Login fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Register fields
  const [clubName, setClubName] = useState("");
  const [name, setName] = useState("");
  const [usn, setUsn] = useState("");
  const [year, setYear] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");

  useEffect(() => {
    fetchClubs();
  }, []);

  const fetchClubs = async () => {
    const { data } = await supabase.from("clubs").select("id, name").order("name");
    if (data) setClubs(data);
  };

  const clearErrors = () => setErrors({});

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    clearErrors();

    if (!email || !password) {
      toast.error("Please fill in all fields");
      return;
    }

    if (!validateEmail(email)) {
      setErrors({ email: "Please enter a valid email address" });
      return;
    }

    setIsLoading(true);
    try {
      const { data: member, error } = await supabase
        .from("club_members")
        .select("*")
        .eq("email", email.toLowerCase())
        .eq("status", "approved")
        .maybeSingle();

      if (error) throw error;

      if (!member) {
        toast.error("Invalid credentials or account not approved yet");
        return;
      }

      // Simple password check (in production, use proper hashing)
      if (member.password_hash !== password) {
        toast.error("Invalid credentials");
        return;
      }

      sessionStorage.setItem("memberId", member.id);
      sessionStorage.setItem("memberName", member.name);
      sessionStorage.setItem("memberClub", member.club_name);
      sessionStorage.setItem("memberEmail", member.email);

      toast.success("Login successful!");
      navigate("/member-dashboard");
    } catch (error) {
      console.error("Login error:", error);
      toast.error("Login failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    clearErrors();

    if (!clubName || !name || !usn || !year || !regEmail || !regPassword) {
      toast.error("Please fill in all fields");
      return;
    }

    // Validate email
    if (!validateEmail(regEmail)) {
      setErrors(prev => ({ ...prev, email: "Please enter a valid email address" }));
      return;
    }

    // Validate USN format
    if (!validateUSN(usn)) {
      setErrors(prev => ({ ...prev, usn: "Invalid USN format. Example: 4SI25CS142" }));
      return;
    }

    // Validate password
    if (!validatePassword(regPassword)) {
      setErrors(prev => ({ ...prev, password: "Password must be at least 8 characters" }));
      return;
    }

    setIsLoading(true);
    try {
      // Check if email already exists
      const { data: existing } = await supabase
        .from("club_members")
        .select("id")
        .eq("email", regEmail.toLowerCase())
        .maybeSingle();

      if (existing) {
        toast.error("Email already registered");
        return;
      }

      const { error } = await supabase.from("club_members").insert({
        club_name: clubName,
        name: name,
        usn: usn.toUpperCase(),
        year: year,
        email: regEmail.toLowerCase(),
        password_hash: regPassword,
        status: "pending",
      });

      if (error) throw error;

      toast.success("Registration submitted! Wait for club leader approval.");
      setIsRegistering(false);
      setClubName("");
      setName("");
      setUsn("");
      setYear("");
      setRegEmail("");
      setRegPassword("");
    } catch (error) {
      console.error("Register error:", error);
      toast.error("Registration failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-[#0a0a1a]">
      {/* Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-md">
        <Button
          variant="ghost"
          className="absolute -top-12 left-0 text-muted-foreground hover:text-white"
          onClick={() => navigate("/")}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>

        <div className="glass-card rounded-3xl p-8">
          <div className="w-16 h-16 mx-auto mb-6 bg-gradient-to-br from-purple-500 to-violet-500 rounded-2xl flex items-center justify-center">
            <Users className="w-8 h-8 text-white" />
          </div>

          <h1 className="text-2xl font-bold font-display text-center text-white mb-2">
            {isRegistering ? "Member Registration" : "Club Member Login"}
          </h1>
          <p className="text-muted-foreground text-center mb-6">
            {isRegistering ? "Register to join your club" : "Access member-exclusive features"}
          </p>

          {!isRegistering ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label className="text-muted-foreground">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10 bg-[#1a1a3a] border-white/10 text-white"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-muted-foreground">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 bg-[#1a1a3a] border-white/10 text-white"
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-purple-500 to-violet-500 hover:opacity-90"
              >
                {isLoading ? "Logging in..." : "Login"}
              </Button>

              <p className="text-center text-muted-foreground text-sm">
                Don't have an account?{" "}
                <button
                  type="button"
                  onClick={() => setIsRegistering(true)}
                  className="text-purple-400 hover:underline"
                >
                  Register
                </button>
              </p>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="space-y-2">
                <Label className="text-muted-foreground">Club Name</Label>
                <Select value={clubName} onValueChange={setClubName}>
                  <SelectTrigger className="bg-[#1a1a3a] border-white/10 text-white">
                    <SelectValue placeholder="Select your club" />
                  </SelectTrigger>
                  <SelectContent>
                    {clubs.map((club) => (
                      <SelectItem key={club.id} value={club.name}>
                        {club.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-muted-foreground">Your Name</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Enter your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="pl-10 bg-[#1a1a3a] border-white/10 text-white"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-muted-foreground">USN</Label>
                <div className="relative">
                  <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="e.g., 4SI25CS142"
                    value={usn}
                    onChange={(e) => { setUsn(e.target.value); setErrors(prev => ({ ...prev, usn: undefined })); }}
                    className={`pl-10 bg-[#1a1a3a] border-white/10 text-white uppercase ${errors.usn ? 'border-red-500' : ''}`}
                  />
                </div>
                {errors.usn && <p className="text-red-400 text-xs mt-1">{errors.usn}</p>}
              </div>

              <div className="space-y-2">
                <Label className="text-muted-foreground">Year</Label>
                <Select value={year} onValueChange={setYear}>
                  <SelectTrigger className="bg-[#1a1a3a] border-white/10 text-white">
                    <SelectValue placeholder="Select your year" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1st Year</SelectItem>
                    <SelectItem value="2">2nd Year</SelectItem>
                    <SelectItem value="3">3rd Year</SelectItem>
                    <SelectItem value="4">4th Year</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-muted-foreground">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    type="email"
                    placeholder="Enter your email"
                    value={regEmail}
                    onChange={(e) => { setRegEmail(e.target.value); setErrors(prev => ({ ...prev, email: undefined })); }}
                    className={`pl-10 bg-[#1a1a3a] border-white/10 text-white ${errors.email ? 'border-red-500' : ''}`}
                  />
                </div>
                {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
              </div>

              <div className="space-y-2">
                <Label className="text-muted-foreground">Create Password (min 8 characters)</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    type="password"
                    placeholder="Create a password"
                    value={regPassword}
                    onChange={(e) => { setRegPassword(e.target.value); setErrors(prev => ({ ...prev, password: undefined })); }}
                    className={`pl-10 bg-[#1a1a3a] border-white/10 text-white ${errors.password ? 'border-red-500' : ''}`}
                  />
                </div>
                {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password}</p>}
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-purple-500 to-violet-500 hover:opacity-90"
              >
                {isLoading ? "Submitting..." : "Submit Registration"}
              </Button>

              <p className="text-center text-muted-foreground text-sm">
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => setIsRegistering(false)}
                  className="text-purple-400 hover:underline"
                >
                  Login
                </button>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default MemberLogin;
