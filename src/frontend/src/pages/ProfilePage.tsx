import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Check, Edit2, Grid, Loader2, LogOut, X } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { PostDTO } from "../backend.d";
import { PostModal } from "../components/PostModal";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useCallerProfile,
  usePostsByAuthor,
  useSaveProfile,
} from "../hooks/useQueries";

const PROFILE_SKELETON_KEYS = [
  "ps-0",
  "ps-1",
  "ps-2",
  "ps-3",
  "ps-4",
  "ps-5",
  "ps-6",
  "ps-7",
  "ps-8",
];

function hashColor(str: string) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash) % 360;
  return `hsl(${hue}, 60%, 45%)`;
}

export function ProfilePage() {
  const { identity, login, clear, isLoggingIn } = useInternetIdentity();
  const principalStr = identity?.getPrincipal().toString();

  const { data: profile, isLoading: profileLoading } = useCallerProfile();
  const { data: posts, isLoading: postsLoading } =
    usePostsByAuthor(principalStr);
  const saveProfile = useSaveProfile();

  const [editingUsername, setEditingUsername] = useState(false);
  const [newUsername, setNewUsername] = useState("");
  const [selectedPost, setSelectedPost] = useState<PostDTO | null>(null);

  const username = profile?.username ?? "";
  const initials = username ? username.slice(0, 2).toUpperCase() : "?";

  const startEdit = () => {
    setNewUsername(username);
    setEditingUsername(true);
  };

  const cancelEdit = () => {
    setEditingUsername(false);
    setNewUsername("");
  };

  const saveUsername = () => {
    const trimmed = newUsername.trim();
    if (!trimmed || trimmed.length < 3) {
      toast.error("Username must be at least 3 characters");
      return;
    }
    saveProfile.mutate(
      { username: trimmed },
      {
        onSuccess: () => {
          toast.success("Username updated!");
          setEditingUsername(false);
        },
        onError: () => toast.error("Failed to update username"),
      },
    );
  };

  if (!identity) {
    return (
      <div className="flex flex-col min-h-full">
        <header className="sticky top-0 z-30 bg-background border-b border-border flex items-center px-4 h-12">
          <span className="text-base font-semibold text-foreground">
            Profile
          </span>
        </header>
        <div className="flex-1 flex flex-col items-center justify-center gap-6 p-8">
          <div className="text-6xl">👤</div>
          <div className="text-center">
            <h3 className="text-lg font-semibold text-foreground mb-2">
              Sign in to view profile
            </h3>
            <p className="text-sm text-muted-foreground mb-6">
              Log in to see your posts and manage your account
            </p>
            <Button
              data-ocid="profile.primary_button"
              onClick={login}
              disabled={isLoggingIn}
              className="bg-primary text-primary-foreground px-8"
            >
              {isLoggingIn && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {isLoggingIn ? "Signing in..." : "Sign In"}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-full">
      <header className="sticky top-0 z-30 bg-background border-b border-border flex items-center justify-between px-4 h-12">
        <span className="text-base font-semibold text-foreground">
          {profileLoading ? "..." : username || "Profile"}
        </span>
        <button
          type="button"
          data-ocid="profile.secondary_button"
          onClick={() => clear()}
          className="text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1 text-sm"
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
      </header>

      <main className="flex-1">
        {/* Profile Info */}
        <div className="px-4 py-6 border-b border-border">
          <div className="flex items-center gap-6">
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center text-white text-2xl font-bold flex-shrink-0"
              style={{
                backgroundColor: username
                  ? hashColor(username)
                  : "oklch(0.3 0 0)",
              }}
            >
              {initials}
            </div>
            <div className="flex gap-6">
              <div className="text-center">
                <p className="text-lg font-bold text-foreground">
                  {posts?.length ?? 0}
                </p>
                <p className="text-xs text-muted-foreground">Posts</p>
              </div>
            </div>
          </div>

          <div className="mt-4">
            {profileLoading ? (
              <Skeleton className="w-32 h-5 rounded" />
            ) : editingUsername ? (
              <div className="flex items-center gap-2">
                <Input
                  data-ocid="profile.input"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  className="h-8 text-sm bg-muted border-border text-foreground w-40"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === "Enter") saveUsername();
                    if (e.key === "Escape") cancelEdit();
                  }}
                />
                <button
                  type="button"
                  data-ocid="profile.save_button"
                  onClick={saveUsername}
                  disabled={saveProfile.isPending}
                  className="text-sky-400 hover:text-sky-300 transition-colors"
                >
                  <Check className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  data-ocid="profile.cancel_button"
                  onClick={cancelEdit}
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <p className="text-sm font-semibold text-foreground">
                  {username || "Set username"}
                </p>
                <button
                  type="button"
                  data-ocid="profile.edit_button"
                  onClick={startEdit}
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
            <p className="text-xs text-muted-foreground mt-1 font-mono truncate max-w-[240px]">
              {principalStr?.slice(0, 20)}...
            </p>
          </div>
        </div>

        {/* Posts Grid */}
        <div>
          <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
            <Grid className="w-4 h-4 text-foreground" />
            <span className="text-xs font-semibold uppercase tracking-wider text-foreground">
              Posts
            </span>
          </div>
          {postsLoading ? (
            <div className="grid grid-cols-3 gap-0.5">
              {PROFILE_SKELETON_KEYS.map((k) => (
                <Skeleton key={k} className="aspect-square" />
              ))}
            </div>
          ) : posts && posts.length > 0 ? (
            <div data-ocid="profile.table" className="grid grid-cols-3 gap-0.5">
              {posts.map((post, i) => (
                <motion.button
                  key={post.id.toString()}
                  type="button"
                  data-ocid={`profile.item.${i + 1}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.05 }}
                  onClick={() => setSelectedPost(post)}
                  className="relative aspect-square overflow-hidden bg-muted"
                >
                  <img
                    src={post.image.getDirectURL()}
                    alt={post.caption}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </motion.button>
              ))}
            </div>
          ) : (
            <div
              data-ocid="profile.empty_state"
              className="flex flex-col items-center justify-center py-16 text-center"
            >
              <div className="text-5xl mb-3">📷</div>
              <p className="text-sm text-muted-foreground">No posts yet</p>
            </div>
          )}
        </div>
      </main>

      <PostModal post={selectedPost} onClose={() => setSelectedPost(null)} />
    </div>
  );
}
