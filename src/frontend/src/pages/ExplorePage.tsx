import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Search } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import type { PostDTO } from "../backend.d";
import { PostModal } from "../components/PostModal";
import { useAllPosts } from "../hooks/useQueries";

const EXPLORE_SKELETON_KEYS = [
  "es-0",
  "es-1",
  "es-2",
  "es-3",
  "es-4",
  "es-5",
  "es-6",
  "es-7",
  "es-8",
  "es-9",
  "es-10",
  "es-11",
];

export function ExplorePage() {
  const { data: posts, isLoading } = useAllPosts();
  const [query, setQuery] = useState("");
  const [selectedPost, setSelectedPost] = useState<PostDTO | null>(null);

  const filtered = (posts ?? []).filter((p) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      p.username.toLowerCase().includes(q) ||
      p.caption.toLowerCase().includes(q)
    );
  });

  return (
    <div className="flex flex-col min-h-full">
      <header className="sticky top-0 z-30 bg-background border-b border-border px-4 py-2">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            data-ocid="explore.search_input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search users, captions..."
            className="pl-9 bg-muted border-0 text-foreground placeholder:text-muted-foreground text-sm h-9"
          />
        </div>
      </header>

      <main className="flex-1">
        {isLoading ? (
          <div className="grid grid-cols-3 gap-0.5">
            {EXPLORE_SKELETON_KEYS.map((k) => (
              <Skeleton key={k} className="aspect-square" />
            ))}
          </div>
        ) : filtered.length > 0 ? (
          <div data-ocid="explore.table" className="grid grid-cols-3 gap-0.5">
            {filtered.map((post, i) => (
              <motion.button
                key={post.id.toString()}
                type="button"
                data-ocid={`explore.item.${i + 1}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: Math.min(i * 0.03, 0.3) }}
                onClick={() => setSelectedPost(post)}
                className="relative aspect-square overflow-hidden bg-muted group"
              >
                <img
                  src={post.image.getDirectURL()}
                  alt={post.caption}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                  loading="lazy"
                />
              </motion.button>
            ))}
          </div>
        ) : (
          <div
            data-ocid="explore.empty_state"
            className="flex flex-col items-center justify-center py-24 text-center px-8"
          >
            <div className="text-5xl mb-3">🔍</div>
            <p className="text-sm text-muted-foreground">
              {query ? "No results found" : "No photos to explore yet"}
            </p>
          </div>
        )}
      </main>

      <PostModal post={selectedPost} onClose={() => setSelectedPost(null)} />
    </div>
  );
}
