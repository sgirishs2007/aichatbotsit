import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, User, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import nightCityBg from "@/assets/night-city-bg.jpg";

const StudentLogin = () => {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim()) {
      toast.error("Please enter your name");
      return;
    }

    setIsLoading(true);
    try {
      // Create or update user in database
      const { data, error } = await supabase
        .from("users")
        .insert({ name: name.trim() })
        .select()
        .single();

      if (error) throw error;

      // Store user info in session storage
      sessionStorage.setItem("studentName", name.trim());
      sessionStorage.setItem("studentId", data.id);
      
      toast.success(`Welcome, ${name}!`);
      navigate("/chatbot");
    } catch (error) {
      console.error("Error:", error);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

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
        <Button
          variant="ghost"
          className="absolute -top-12 left-0 text-muted-foreground hover:text-foreground"
          onClick={() => navigate("/")}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>

        <div className="glass-card rounded-3xl p-8 animate-scale-in">
          <div className="text-center mb-8">
            <div className="w-20 h-20 mx-auto mb-4 login-card-student rounded-full flex items-center justify-center shadow-lg">
              <User className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-2xl font-bold font-display text-foreground">Welcome, Student!</h1>
            <p className="text-muted-foreground mt-2">What should I call you?</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-foreground">Your Name</Label>
              <Input
                id="name"
                type="text"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input-glass h-12 text-lg"
                autoFocus
              />
            </div>

            <Button
              type="submit"
              className="w-full h-12 text-lg font-semibold login-card-student hover:opacity-90 transition-opacity"
              disabled={isLoading}
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <span className="animate-spin">⏳</span>
                  Please wait...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5" />
                  Start Exploring Clubs
                </span>
              )}
            </Button>
          </form>

          <p className="text-center text-muted-foreground text-sm mt-6">
            No registration required! Just enter your name to start chatting.
          </p>
        </div>
      </div>
    </div>
  );
};

export default StudentLogin;
