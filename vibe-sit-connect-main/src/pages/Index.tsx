import { useNavigate } from "react-router-dom";
import { GraduationCap, Users, Crown, Code, Sparkles } from "lucide-react";

interface LoginCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  iconBg: string;
  glowColor: string;
  onClick: () => void;
}

const LoginCard = ({ title, description, icon, iconBg, glowColor, onClick }: LoginCardProps) => {
  return (
    <button
      onClick={onClick}
      className="glass-card p-6 rounded-2xl transition-all duration-300 hover:scale-[1.02] hover:border-white/20 group text-left w-full relative overflow-hidden"
    >
      {/* Hover glow effect at bottom */}
      <div className={`absolute bottom-0 left-0 right-0 h-1 ${glowColor} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
      <div className={`absolute bottom-0 left-0 right-0 h-16 ${glowColor} opacity-0 group-hover:opacity-20 blur-xl transition-opacity duration-300`} />
      
      <div className="flex items-center gap-4 relative z-10">
        <div className={`${iconBg} p-4 rounded-xl`}>
          {icon}
        </div>
        <div>
          <h3 className="text-lg font-semibold text-foreground group-hover:text-white transition-colors">{title}</h3>
          <p className="text-muted-foreground text-sm mt-1">{description}</p>
        </div>
      </div>
    </button>
  );
};

const Index = () => {
  const navigate = useNavigate();

  const loginOptions = [
    {
      title: "Students / Users",
      description: "Ask anything about SIT clubs, events, and activities",
      icon: <GraduationCap className="w-6 h-6 text-white" />,
      iconBg: "bg-gradient-to-br from-pink-500 to-rose-500",
      glowColor: "bg-red-500",
      route: "/student-login",
    },
    {
      title: "Club Members",
      description: "Access member-exclusive features and updates",
      icon: <Users className="w-6 h-6 text-white" />,
      iconBg: "bg-gradient-to-br from-purple-500 to-violet-500",
      glowColor: "bg-purple-500",
      route: "/member-login",
    },
    {
      title: "Club Leaders",
      description: "Manage your club information and announcements",
      icon: <Crown className="w-6 h-6 text-white" />,
      iconBg: "bg-gradient-to-br from-pink-500 to-rose-400",
      glowColor: "bg-pink-500",
      route: "/leader-login",
    },
    {
      title: "Admin",
      description: "System administration and management portal",
      icon: <Code className="w-6 h-6 text-white" />,
      iconBg: "bg-gradient-to-br from-emerald-500 to-teal-500",
      glowColor: "bg-emerald-500",
      route: "/admin-login",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden bg-[#0a0a1a]">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-radial from-purple-900/20 to-transparent rounded-full" />
        
        {/* Star particles */}
        {[...Array(50)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-white/30 rounded-full animate-pulse"
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${2 + Math.random() * 2}s`,
            }}
          />
        ))}
      </div>

      {/* Content */}
      <div className="relative z-10 w-full max-w-4xl mx-auto">
        {/* Badge */}
        <div className="flex justify-center mb-6">
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-sm">
            <Sparkles className="w-4 h-4 text-purple-400" />
            <span className="text-sm text-muted-foreground">AI-Powered Club Assistant</span>
          </div>
        </div>

        {/* Title */}
        <div className="text-center mb-10">
          <h1 className="text-4xl md:text-6xl font-bold font-display mb-4 bg-gradient-to-r from-pink-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            SIT's Club Connection
          </h1>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            Your gateway to explore all 30+ clubs at Siddaganga Institute of Technology
          </p>
        </div>

        {/* Login Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl mx-auto">
          {loginOptions.map((option) => (
            <LoginCard
              key={option.title}
              title={option.title}
              description={option.description}
              icon={option.icon}
              iconBg={option.iconBg}
              glowColor={option.glowColor}
              onClick={() => navigate(option.route)}
            />
          ))}
        </div>

        {/* Footer */}
        <div className="text-center mt-12 text-muted-foreground text-sm">
          <p>Powered by AI • Built with ❤️ for SIT Students</p>
        </div>
      </div>
    </div>
  );
};

export default Index;
