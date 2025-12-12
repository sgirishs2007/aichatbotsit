import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowLeft, Crown, Eye, EyeOff, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import nightCityBg from "@/assets/night-city-bg.jpg";

// Validation helpers
const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validatePassword = (password: string): boolean => {
  return password.length >= 8;
};

const LeaderRegister = () => {
  const navigate = useNavigate();
  const [clubs, setClubs] = useState<{ id: string; name: string }[]>([]);
  const [formData, setFormData] = useState({
    clubName: "",
    name: "",
    mobile: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    fetchClubs();
  }, []);

  const fetchClubs = async () => {
    const { data } = await supabase.from("clubs").select("id, name").order("name");
    if (data) setClubs(data);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    
    if (!formData.clubName || !formData.name || !formData.mobile || !formData.email || !formData.password) {
      toast.error("Please fill in all fields");
      return;
    }

    // Validate email
    if (!validateEmail(formData.email)) {
      setErrors(prev => ({ ...prev, email: "Please enter a valid email address" }));
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    // Validate password (8+ characters)
    if (!validatePassword(formData.password)) {
      setErrors(prev => ({ ...prev, password: "Password must be at least 8 characters" }));
      return;
    }

    setIsLoading(true);
    try {
      // Check if email already exists
      const { data: existing } = await supabase
        .from("club_leaders")
        .select("id")
        .eq("email", formData.email.toLowerCase())
        .single();

      if (existing) {
        toast.error("Email already registered");
        setIsLoading(false);
        return;
      }

      // Get club ID
      const club = clubs.find(c => c.name === formData.clubName);

      const { error } = await supabase.from("club_leaders").insert({
        club_id: club?.id || null,
        club_name: formData.clubName,
        name: formData.name,
        mobile_number: formData.mobile,
        email: formData.email.toLowerCase(),
        password_hash: formData.password,
        status: "pending",
      });

      if (error) throw error;

      setSubmitted(true);
    } catch (error) {
      console.error("Registration error:", error);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  if (submitted) {
    return (
      <div 
        className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
        style={{
          backgroundImage: `url(${nightCityBg})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" />
        
        <div className="relative z-10 w-full max-w-md">
          <div className="glass-card rounded-3xl p-8 text-center animate-scale-in">
            <div className="w-20 h-20 mx-auto mb-6 bg-accent rounded-full flex items-center justify-center">
              <Check className="w-10 h-10 text-accent-foreground" />
            </div>
            <h2 className="text-2xl font-bold font-display text-foreground mb-4">
              Request Submitted!
            </h2>
            <p className="text-muted-foreground mb-6">
              Your request to become a club leader has been submitted to the admin. 
              You will be able to login once your request is approved.
            </p>
            <Button
              onClick={() => navigate("/leader-login")}
              className="w-full login-card-leader hover:opacity-90"
            >
              Return to Login
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="min-h-screen flex items-center justify-center p-4 py-12 relative overflow-hidden"
      style={{
        backgroundImage: `url(${nightCityBg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" />

      <div className="relative z-10 w-full max-w-md">
        <Button
          variant="ghost"
          className="absolute -top-12 left-0 text-muted-foreground hover:text-foreground"
          onClick={() => navigate("/leader-login")}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Login
        </Button>

        <div className="glass-card rounded-3xl p-8 animate-scale-in">
          <div className="text-center mb-6">
            <div className="w-16 h-16 mx-auto mb-4 login-card-leader rounded-full flex items-center justify-center shadow-lg">
              <Crown className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold font-display text-foreground">Register as Club Leader</h1>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Club Name</Label>
              <Select value={formData.clubName} onValueChange={(v) => setFormData({...formData, clubName: v})}>
                <SelectTrigger className="input-glass h-12">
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
              <Label>Your Name</Label>
              <Input
                placeholder="Enter your full name"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="input-glass h-12"
              />
            </div>

            <div className="space-y-2">
              <Label>Mobile Number</Label>
              <Input
                type="tel"
                placeholder="Enter your mobile number"
                value={formData.mobile}
                onChange={(e) => setFormData({...formData, mobile: e.target.value})}
                className="input-glass h-12"
              />
            </div>

            <div className="space-y-2">
              <Label>Email</Label>
              <Input
                type="email"
                placeholder="your.email@example.com"
                value={formData.email}
                onChange={(e) => { setFormData({...formData, email: e.target.value}); setErrors(prev => ({ ...prev, email: undefined })); }}
                className={`input-glass h-12 ${errors.email ? 'border-red-500' : ''}`}
              />
              {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
            </div>

            <div className="space-y-2">
              <Label>Create Password (min 8 characters)</Label>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="Create a strong password"
                  value={formData.password}
                  onChange={(e) => { setFormData({...formData, password: e.target.value}); setErrors(prev => ({ ...prev, password: undefined })); }}
                  className={`input-glass h-12 pr-12 ${errors.password ? 'border-red-500' : ''}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password}</p>}
            </div>

            <div className="space-y-2">
              <Label>Confirm Password</Label>
              <Input
                type="password"
                placeholder="Confirm your password"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                className="input-glass h-12"
              />
            </div>

            <Button
              type="submit"
              className="w-full h-12 text-lg font-semibold login-card-leader hover:opacity-90"
              disabled={isLoading}
            >
              {isLoading ? "Submitting..." : "Submit Request"}
            </Button>
          </form>

          <p className="text-center text-muted-foreground text-sm mt-4">
            Already have an account?{" "}
            <Link to="/leader-login" className="text-accent hover:underline">
              Login here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LeaderRegister;
