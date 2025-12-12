import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Star } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface FeedbackDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  studentName: string;
}

const FeedbackDialog = ({ open, onOpenChange, studentName }: FeedbackDialogProps) => {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [averageRating, setAverageRating] = useState(0);
  const [totalFeedback, setTotalFeedback] = useState(0);

  useEffect(() => {
    if (open) {
      fetchAverageRating();
    }
  }, [open]);

  const fetchAverageRating = async () => {
    const { data } = await supabase.from("feedback").select("rating");
    if (data && data.length > 0) {
      const avg = data.reduce((sum, f) => sum + f.rating, 0) / data.length;
      setAverageRating(Math.round(avg * 10) / 10);
      setTotalFeedback(data.length);
    }
  };

  const handleSubmit = async () => {
    if (rating === 0) {
      toast.error("Please select a rating");
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await supabase.from("feedback").insert({
        user_name: studentName,
        rating,
        comment: comment.trim() || null,
      });

      if (error) throw error;

      toast.success("Thank you for your feedback!");
      setRating(0);
      setComment("");
      onOpenChange(false);
    } catch (error) {
      console.error("Error submitting feedback:", error);
      toast.error("Failed to submit feedback. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass-card border-border/50 max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">Rate Your Experience</DialogTitle>
          <DialogDescription>
            Help us improve the SIT Clubs Assistant
          </DialogDescription>
        </DialogHeader>

        {/* Current Rating */}
        <div className="bg-muted/30 rounded-xl p-4 text-center">
          <p className="text-sm text-muted-foreground mb-1">Current Rating</p>
          <div className="flex items-center justify-center gap-2">
            <span className="text-3xl font-bold text-primary">{averageRating || "N/A"}</span>
            <Star className="w-6 h-6 text-yellow-500 fill-yellow-500" />
          </div>
          <p className="text-xs text-muted-foreground mt-1">{totalFeedback} reviews</p>
        </div>

        {/* Star Rating */}
        <div className="flex justify-center gap-2 py-4">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              onClick={() => setRating(star)}
              onMouseEnter={() => setHoveredRating(star)}
              onMouseLeave={() => setHoveredRating(0)}
              className="transition-transform hover:scale-110"
            >
              <Star
                className={`w-10 h-10 transition-colors ${
                  star <= (hoveredRating || rating)
                    ? "text-yellow-500 fill-yellow-500"
                    : "text-muted-foreground"
                }`}
              />
            </button>
          ))}
        </div>

        {/* Comment */}
        <Textarea
          placeholder="Share your thoughts (optional)"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className="input-glass min-h-[100px]"
        />

        {/* Submit */}
        <Button
          onClick={handleSubmit}
          disabled={isSubmitting || rating === 0}
          className="w-full login-card-student hover:opacity-90"
        >
          {isSubmitting ? "Submitting..." : "Submit Feedback"}
        </Button>
      </DialogContent>
    </Dialog>
  );
};

export default FeedbackDialog;
