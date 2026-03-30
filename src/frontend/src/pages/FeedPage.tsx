import { Skeleton } from "@/components/ui/skeleton";
import { Heart, RefreshCw } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import type { PostDTO } from "../backend.d";
import { PostCard } from "../components/PostCard";
import { PostModal } from "../components/PostModal";
import { StoriesRow } from "../components/StoriesRow";
import { useAllPosts } from "../hooks/useQueries";

const FEED_SKELETON_KEYS = ["fs-0", "fs-1", "fs-2"];

export function FeedPage() {
  const { data: posts, isLoading, refetch, isFetching } = useAllPosts();
  const [selectedPost, setSelectedPost] = useState<PostDTO | null>(null);

  return (
    <div className="flex flex-col min-h-full">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-background border-b border-border flex items-center justify-between px-4 h-14 flex-shrink-0">
        <span
          className="text-3xl text-foreground leading-none"
          style={{ fontFamily: "Parisienne, cursive" }}
        >
          Instagram
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Notifications"
            className="text-foreground p-2 relative"
          >
            <Heart className="w-6 h-6" />
          </button>
          <button
            type="button"
            data-ocid="feed.button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="text-muted-foreground hover:text-foreground transition-colors p-2"
            aria-label="Refresh feed"
          >
            <RefreshCw
              className={`w-5 h-5 ${isFetching ? "animate-spin" : ""}`}
            />
          </button>
        </div>
      </header>

      {/* Stories */}
      <StoriesRow
        posts={posts ?? []}
        loading={isLoading}
        onStoryClick={() => {}}
      />

      {/* Feed */}
      <main data-ocid="feed.list">
        {isLoading ? (
          <div className="space-y-0">
            {FEED_SKELETON_KEYS.map((k) => (
              <div key={k} className="border-b border-border">
                <div className="flex items-center gap-3 px-3 py-3">
                  <Skeleton className="w-8 h-8 rounded-full" />
                  <div className="space-y-1">
                    <Skeleton className="w-24 h-3 rounded" />
                    <Skeleton className="w-16 h-3 rounded" />
                  </div>
                </div>
                <Skeleton className="w-full aspect-square" />
                <div className="px-3 py-3 space-y-2">
                  <Skeleton className="w-12 h-4 rounded" />
                  <Skeleton className="w-48 h-3 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : posts && posts.length > 0 ? (
          <div>
            {posts.map((post, i) => (
              <PostCard
                key={post.id.toString()}
                post={post}
                onOpenComments={setSelectedPost}
                index={i}
              />
            ))}
          </div>
        ) : (
          <motion.div
            data-ocid="feed.empty_state"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-24 px-8 text-center"
          >
            <div className="text-6xl mb-4">📷</div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              No posts yet
            </h3>
            <p className="text-sm text-muted-foreground">
              Be the first to share a photo with the world!
            </p>
          </motion.div>
        )}
      </main>

      <PostModal post={selectedPost} onClose={() => setSelectedPost(null)} />
    </div>
  );
}
