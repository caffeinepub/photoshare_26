import { Skeleton } from "@/components/ui/skeleton";
import type { PostDTO } from "../backend.d";

const SKELETON_KEYS = ["sk-0", "sk-1", "sk-2", "sk-3", "sk-4", "sk-5"];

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

interface StoriesRowProps {
  posts: PostDTO[];
  loading: boolean;
  onStoryClick: (username: string) => void;
}

export function StoriesRow({ posts, loading, onStoryClick }: StoriesRowProps) {
  const seen = new Set<string>();
  const stories = posts
    .filter((p) => {
      const key = p.author.toString();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 12);

  if (loading) {
    return (
      <div className="flex gap-4 px-4 py-3 overflow-x-auto scrollbar-hide">
        {SKELETON_KEYS.map((k) => (
          <div
            key={k}
            className="flex flex-col items-center gap-1 flex-shrink-0"
          >
            <Skeleton className="w-16 h-16 rounded-full" />
            <Skeleton className="w-12 h-3 rounded" />
          </div>
        ))}
      </div>
    );
  }

  if (stories.length === 0) return null;

  return (
    <div className="flex gap-4 px-4 py-3 overflow-x-auto scrollbar-hide border-b border-border">
      {stories.map((post) => (
        <button
          key={post.author.toString()}
          type="button"
          onClick={() => onStoryClick(post.username)}
          className="flex flex-col items-center gap-1 flex-shrink-0 group"
        >
          <div className="p-0.5 rounded-full instagram-gradient">
            <div className="bg-background p-0.5 rounded-full">
              <div
                className="w-14 h-14 rounded-full flex items-center justify-center text-white font-semibold text-sm"
                style={{ backgroundColor: hashColor(post.username) }}
              >
                {getInitials(post.username)}
              </div>
            </div>
          </div>
          <span className="text-xs text-foreground truncate w-16 text-center">
            {post.username}
          </span>
        </button>
      ))}
    </div>
  );
}
