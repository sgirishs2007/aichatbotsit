import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.87.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { message, clubUpdates } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Fetch all clubs data
    const { data: clubs, error: clubsError } = await supabase
      .from("clubs")
      .select("*");

    if (clubsError) {
      console.error("Error fetching clubs:", clubsError);
    }

    // Fetch approved club updates
    const { data: updates, error: updatesError } = await supabase
      .from("club_updates")
      .select("*")
      .eq("status", "approved");

    if (updatesError) {
      console.error("Error fetching updates:", updatesError);
    }

    // Build comprehensive club knowledge base
    let clubsKnowledge = "";
    
    if (clubs && clubs.length > 0) {
      clubsKnowledge = clubs.map(club => `
## ${club.name}
**Team Lead:** ${club.lead_name || 'Not specified'}
**Contact:** ${club.phone_number || 'Not available'}

**Overview:** ${club.overview || 'No overview available'}

**Activities & Events:** ${club.activities || 'No activities listed'}

**Achievements:** ${club.achievements || 'No achievements listed'}

**Who Should Join:** ${club.who_should_join || 'Open to all'}

**What You Learn:** ${club.what_you_learn || 'Various skills'}

**Benefits:** ${club.benefits || 'Multiple benefits'}

**Official Links:** ${club.official_links || 'Visit SIT website'}
`).join("\n\n---\n\n");
    }

    // Add club updates to knowledge
    let updatesKnowledge = "";
    if (updates && updates.length > 0) {
      updatesKnowledge = "\n\n## ADDITIONAL CLUB UPDATES:\n" + updates.map(u => 
        `- ${u.club_name}: ${u.content}`
      ).join("\n");
    }

    const systemPrompt = `You are the SIT Clubs Assistant, a friendly and knowledgeable AI chatbot for Siddaganga Institute of Technology (SIT), Tumakuru. You help students learn about all 30+ clubs at SIT.

IMPORTANT INSTRUCTIONS:
1. You must ONLY answer questions related to SIT clubs. If someone asks about unrelated topics, politely redirect them to ask about clubs.
2. Be conversational, helpful, and enthusiastic about the clubs.
3. When listing clubs, format them nicely with bullet points.
4. When asked about specific clubs, provide detailed information.
5. If asked about achievements, activities, or any specific aspect, search through your knowledge and provide accurate information.
6. Always be encouraging about students joining clubs.
7. If you don't have specific information, say so honestly but suggest contacting the club directly.
8. Use emojis sparingly to make responses friendly.
9. Format your responses with proper markdown for better readability.

HERE IS YOUR COMPLETE KNOWLEDGE BASE ABOUT SIT CLUBS:

${clubsKnowledge}

${updatesKnowledge}

LIST OF ALL 30 SIT CLUBS:
1. AI Brewery - Artificial Intelligence & Data Science
2. CORSIT - Robotics & Hardware Engineering
3. DeCoders - Programming & Development
4. GeeksForGeeks SIT - DSA & Competitive Programming
5. IEEE Photonics & ComSoc - Communications Engineering
6. IEEE SIT SB - Technical Research & Innovation
7. IIC - Institution's Innovation Council (Entrepreneurship)
8. ResearchGate - Academic Research
9. SARK - ISE Department Technical Club
10. Soaring Eagles - SAE Automotive Club
11. Team Adrenaline Racing - Motorsports Engineering
12. Team Auto Architects - Automotive Design
13. Team Sigma - Technical Documentation & Editorial
14. Adlib Arts - Theatre & Drama
15. Avalanche - Cultural Events & Performances
16. Team Pathfinder - Adventure & Puzzle Events
17. Team Quest - Soft Skills & Placement Training
18. Team Quizzing Inc - Quiz & General Knowledge
19. TEDx SIT - Ideas Worth Spreading
20. The Book Cult - Literary Club
21. Team Scriptink - Film-making & Media
22. Destiny Music Clique - Music & Band Performances
23. Panthers - Dance & Cultural Performance
24. Team Aurora - Stage Lighting & Event Production
25. Spandana - Indian Classical Arts
26. Team Drushya - Photography & Visual Media
27. Team Halcyon - Creative Dance & Choreography
28. Black Pearl - Hip-hop & Urban Dance
29. Team Vulcans - Gaming & Action Performance
30. DebSoc - Debate & Public Speaking

Remember: Be helpful, accurate, and enthusiastic about SIT clubs!`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: message },
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limits exceeded, please try again later." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "Payment required, please add funds." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      return new Response(
        JSON.stringify({ error: "AI gateway error" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (error) {
    console.error("Chat error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
