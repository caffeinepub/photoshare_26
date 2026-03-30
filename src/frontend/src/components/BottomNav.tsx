import { Home, Search, User } from "lucide-react";

type Page = "feed" | "explore" | "upload" | "profile";

interface BottomNavProps {
  current: Page;
  onChange: (page: Page) => void;
}

export function BottomNav({ current, onChange }: BottomNavProps) {
  const items: {
    id: Page;
    icon: React.ReactNode;
    label: string;
    ocid: string;
  }[] = [
    {
      id: "feed",
      icon: <Home className="w-6 h-6" />,
      label: "Home",
      ocid: "nav.feed.link",
    },
    {
      id: "explore",
      icon: <Search className="w-6 h-6" />,
      label: "Explore",
      ocid: "nav.explore.link",
    },
    {
      id: "upload",
      icon: (
        <div className="w-8 h-8 rounded-lg border-2 border-foreground flex items-center justify-center">
          <span className="text-foreground font-bold text-lg leading-none">
            +
          </span>
        </div>
      ),
      label: "Upload",
      ocid: "nav.upload.link",
    },
    {
      id: "profile",
      icon: <User className="w-6 h-6" />,
      label: "Profile",
      ocid: "nav.profile.link",
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 flex justify-center">
      <div className="w-full max-w-[470px] bg-background border-t border-border flex items-center justify-around h-14 px-2">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            data-ocid={item.ocid}
            onClick={() => onChange(item.id)}
            className={`flex flex-col items-center gap-0.5 p-2 rounded-md transition-colors ${
              current === item.id
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
            aria-label={item.label}
          >
            {item.icon}
          </button>
        ))}
      </div>
    </nav>
  );
}
