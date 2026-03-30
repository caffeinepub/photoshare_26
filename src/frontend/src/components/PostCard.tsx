import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Bookmark,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Send,
  Trash2,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { PostDTO } from "../backend.d";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useDeletePost, useLikePost, useUnlikePost } from "../hooks/useQueries";
import { formatDistanceToNow } from "../utils/time";

function getInitials(username: string) {
  return username.slice(0, 2).toUpperCase();
}

function hashColor(str: string) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash) % 360;
  return `hsl(${hue}, 60%, 45%)`;
}

interface PostCardProps {
  post: PostDTO;
  onOpenComments: (post: PostDTO) => void;
  index: number;
}

export function PostCard({ post, onOpenComments, index }: PostCardProps) {
  const { identity } = useInternetIdentity();
  const callerPrincipal = identity?.getPrincipal().toString();
  const isLiked = callerPrincipal
    ? post.likes.some((p) => p.toString() === callerPrincipal)
    : false;
  const isOwner = callerPrincipal === post.author.toString();

  const likePost = useLikePost();
  const unlikePost = useUnlikePost();
  const deletePost = useDeletePost();

  const [imgError, setImgError] = useState(false);
  const [doubleTapLike, setDoubleTapLike] = useState(false);

  const handleLike = () => {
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

  const handleDoubleTap = () => {
    if (!identity || isLiked) return;
    likePost.mutate(post.id);
    setDoubleTapLike(true);
    setTimeout(() => setDoubleTapLike(false), 1000);
  };

  const handleDelete = () => {
    deletePost.mutate(post.id, {
      onSuccess: () => toast.success("Post deleted"),
      onError: () => toast.error("Failed to delete post"),
    });
  };

  const imageUrl = imgError ? null : post.image.getDirectURL();
  const ocidIndex = index + 1;
  const gradientId = `likeGrad${post.id.toString()}`;

  return (
    <motion.article
      data-ocid={`feed.item.${ocidIndex}`}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className="border-b border-border"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2">
        <div className="flex items-center gap-2.5">
          {/* Avatar with Instagram gradient ring */}
          <div className="avatar-story-ring flex-shrink-0">
            <div className="avatar-story-ring-inner">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-semibold"
                style={{ backgroundColor: hashColor(post.username) }}
              >
                {getInitials(post.username)}
              </div>
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground leading-tight">
              {post.username}
            </p>
            <p className="text-xs text-muted-foreground">
              {formatDistanceToNow(Number(post.timestamp / 1_000_000n))}
            </p>
          </div>
        </div>
        {isOwner && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                data-ocid={`feed.item.${ocidIndex}.dropdown_menu`}
                className="p-1 text-muted-foreground hover:text-foreground transition-colors"
                aria-label="More options"
              >
                <MoreHorizontal className="w-5 h-5" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="bg-popover border-border"
            >
              <DropdownMenuItem
                data-ocid={`feed.item.${ocidIndex}.delete_button`}
                onClick={handleDelete}
                className="text-destructive focus:text-destructive cursor-pointer"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete post
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      {/* Image — edge-to-edge */}
      <div
        className="relative bg-muted aspect-square cursor-pointer select-none"
        onDoubleClick={handleDoubleTap}
      >
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={post.caption}
            className="w-full h-full object-cover"
            onError={() => setImgError(true)}
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-muted">
            <span className="text-muted-foreground text-sm">
              Image unavailable
            </span>
          </div>
        )}
        {doubleTapLike && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <motion.div
              initial={{ scale: 0, opacity: 1 }}
              animate={{ scale: 1.4, opacity: 0 }}
              transition={{ duration: 0.8 }}
            >
              <Heart className="w-24 h-24 text-white fill-white drop-shadow-lg" />
            </motion.div>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="px-3 pt-2.5 pb-1">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-4">
            {/* Like */}
            <button
              type="button"
              data-ocid={`feed.item.${ocidIndex}.toggle`}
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
                      id={gradientId}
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
                    fill={`url(#${gradientId})`}
                  />
                </svg>
              ) : (
                <Heart className="w-6 h-6 text-foreground" />
              )}
            </button>
            {/* Comment */}
            <button
              type="button"
              data-ocid={`feed.item.${ocidIndex}.button`}
              onClick={() => onOpenComments(post)}
              aria-label="Comments"
              className="text-foreground"
            >
              <MessageCircle className="w-6 h-6" />
            </button>
            {/* Share */}
            <button
              type="button"
              aria-label="Share"
              className="text-foreground"
            >
              <Send className="w-6 h-6" />
            </button>
          </div>
          {/* Bookmark */}
          <button type="button" aria-label="Save" className="text-foreground">
            <Bookmark className="w-6 h-6" />
          </button>
        </div>

        {/* Likes count */}
        <p className="text-sm font-semibold text-foreground mb-1">
          {post.likes.length} {post.likes.length === 1 ? "like" : "likes"}
        </p>

        {/* Caption */}
        {post.caption && (
          <p className="text-sm text-foreground mb-1">
            <span className="font-semibold mr-1">{post.username}</span>
            {post.caption}
          </p>
        )}

        {/* Comments preview */}
        {post.comments.length > 0 && (
          <button
            type="button"
            onClick={() => onOpenComments(post)}
            className="text-sm text-muted-foreground mb-1 text-left"
          >
            {post.comments.length > 2
              ? `View all ${post.comments.length} comments`
              : post.comments.slice(0, 2).map((c) => (
                  <span key={c.id.toString()} className="block">
                    <span className="font-semibold text-foreground">
                      {c.username}
                    </span>{" "}
                    {c.text}
                  </span>
                ))}
          </button>
        )}

        {/* Add comment */}
        <button
          type="button"
          data-ocid={`feed.item.${ocidIndex}.input`}
          onClick={() => onOpenComments(post)}
          className="text-sm text-muted-foreground pb-3"
        >
          Add a comment...
        </button>
      </div>
    </motion.article>
  );
}
