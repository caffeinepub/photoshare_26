import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useSaveProfile } from "../hooks/useQueries";

interface UsernameModalProps {
  open: boolean;
  onDone: () => void;
}

export function UsernameModal({ open, onDone }: UsernameModalProps) {
  const [username, setUsername] = useState("");
  const saveProfile = useSaveProfile();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = username.trim();
    if (!trimmed || trimmed.length < 3) {
      toast.error("Username must be at least 3 characters");
      return;
    }
    saveProfile.mutate(
      { username: trimmed },
      {
        onSuccess: () => {
          toast.success("Welcome to PhotoShare!");
          onDone();
        },
        onError: () => toast.error("Failed to set username"),
      },
    );
  };

  if (!open) return null;

  return (
    <motion.div
      data-ocid="username.modal"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", damping: 25 }}
        className="bg-card border border-border rounded-2xl p-8 w-full max-w-sm"
      >
        <div className="text-center mb-6">
          <div className="text-4xl mb-3">📸</div>
          <h2 className="text-xl font-bold text-foreground">
            Choose a username
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Pick a unique username for your PhotoShare profile
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            data-ocid="username.input"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="e.g. photography_lover"
            className="bg-muted border-border text-foreground placeholder:text-muted-foreground"
            autoFocus
            minLength={3}
            maxLength={30}
            pattern="[a-zA-Z0-9_]+"
          />
          <p className="text-xs text-muted-foreground">
            Letters, numbers, and underscores only
          </p>
          <Button
            data-ocid="username.submit_button"
            type="submit"
            disabled={saveProfile.isPending || username.trim().length < 3}
            className="w-full bg-primary text-primary-foreground"
          >
            {saveProfile.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
            ) : null}
            Continue
          </Button>
        </form>
      </motion.div>
    </motion.div>
  );
}
