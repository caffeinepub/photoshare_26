import { Input } from "@/components/ui/input";
import { Heart, Send, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { PostDTO } from "../backend.d";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useAddComment, useLikePost, useUnlikePost } from "../hooks/useQueries";
import { formatDistanceToNow } from "../utils/time";

function hashColor(str: string) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash) % 360;
  return `hsl(${hue}, 60%, 45%)`;
}

function getInitials(username: string) {
  return username.slice(0, 2).toUpperCase();
}

interface PostModalProps {
  post: PostDTO | null;
  onClose: () => void;
}

export function PostModal({ post, onClose }: PostModalProps) {
  const { identity } = useInternetIdentity();
  const callerPrincipal = identity?.getPrincipal().toString();
  const isLiked =
    callerPrincipal && post
      ? post.likes.some((p) => p.toString() === callerPrincipal)
      : false;

  const likePost = useLikePost();
  const unlikePost = useUnlikePost();
  const addComment = useAddComment();
  const [commentText, setCommentText] = useState("");

  const handleLike = () => {
    if (!post) return;
    if (!identity) {
      toast.error("Please log in to like posts");
      return;
    }
    if (isLiked) {
      unlikePost.mutate(post.id);
    } else {
      likePost.mutate(post.id);
    }
  };

  const handleComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!post || !commentText.trim()) return;
    if (!identity) {
      toast.error("Please log in to comment");
      return;
    }
    addComment.mutate(
      { postId: post.id, text: commentText.trim() },
      {
        onSuccess: () => setCommentText(""),
        onError: () => toast.error("Failed to add comment"),
      },
    );
  };

  return (
    <AnimatePresence>
      {post && (
        <motion.div
          data-ocid="post.modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 p-0 sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 60, opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="bg-card rounded-t-2xl sm:rounded-2xl w-full max-w-[470px] max-h-[90vh] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-border flex-shrink-0">
              <div className="flex items-center gap-3">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-semibold"
                  style={{ backgroundColor: hashColor(post.username) }}
                >
                  {getInitials(post.username)}
                </div>
                <span className="text-sm font-semibold text-foreground">
                  {post.username}
                </span>
              </div>
              <button
                type="button"
                data-ocid="post.close_button"
                onClick={onClose}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Image */}
            <div className="flex-shrink-0">
              <img
                src={post.image.getDirectURL()}
                alt={post.caption}
                className="w-full aspect-square object-cover"
              />
            </div>

            {/* Actions */}
            <div className="px-4 py-3 flex-shrink-0">
              <div className="flex items-center gap-4 mb-2">
                <button
                  type="button"
                  data-ocid="post.toggle"
                  onClick={handleLike}
                  className="transition-transform active:scale-90"
                  aria-label={isLiked ? "Unlike" : "Like"}
                >
                  {isLiked ? (
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      role="img"
                      aria-label="Liked"
                    >
                      <defs>
                        <linearGradient
                          id="modalLikeGrad"
                          x1="0%"
                          y1="0%"
                          x2="100%"
                          y2="100%"
                        >
                          <stop offset="0%" stopColor="oklch(0.65 0.2 15)" />
                          <stop offset="100%" stopColor="oklch(0.6 0.25 340)" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                        fill="url(#modalLikeGrad)"
                      />
                    </svg>
                  ) : (
                    <Heart className="w-6 h-6 text-foreground" />
                  )}
                </button>
              </div>
              <p className="text-sm font-semibold text-foreground mb-1">
                {post.likes.length} {post.likes.length === 1 ? "like" : "likes"}
              </p>
              {post.caption && (
                <p className="text-sm text-foreground mb-2">
                  <span className="font-semibold mr-1">{post.username}</span>
                  {post.caption}
                </p>
              )}
            </div>

            {/* Comments */}
            <div className="flex-1 overflow-y-auto px-4 pb-2">
              {post.comments.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">
                  No comments yet. Be the first!
                </p>
              ) : (
                <div className="space-y-3">
                  {post.comments.map((comment) => (
                    <div key={comment.id.toString()} className="flex gap-2">
                      <div
                        className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-semibold flex-shrink-0 mt-0.5"
                        style={{ backgroundColor: hashColor(comment.username) }}
                      >
                        {getInitials(comment.username)}
                      </div>
                      <div>
                        <p className="text-sm">
                          <span className="font-semibold text-foreground mr-1">
                            {comment.username}
                          </span>
                          <span className="text-foreground">
                            {comment.text}
                          </span>
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {formatDistanceToNow(
                            Number(comment.timestamp / 1_000_000n),
                          )}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Comment input */}
            <form
              onSubmit={handleComment}
              className="flex items-center gap-2 px-4 py-3 border-t border-border flex-shrink-0"
            >
              <Input
                data-ocid="post.input"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder={
                  identity ? "Add a comment..." : "Log in to comment"
                }
                disabled={!identity || addComment.isPending}
                className="flex-1 bg-muted border-0 text-foreground placeholder:text-muted-foreground text-sm h-9"
              />
              <button
                data-ocid="post.submit_button"
                type="submit"
                disabled={!commentText.trim() || addComment.isPending}
                className="text-sky-400 font-semibold text-sm disabled:opacity-40 transition-opacity"
              >
                <Send className="w-5 h-5" />
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
