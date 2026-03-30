import { Home, Search, User } from "lucide-react";

type Page = "feed" | "explore" | "upload" | "profile";

interface BottomNavProps {
  current: Page;
  onChange: (page: Page) => void;
}

export function BottomNav({ current, onChange }: BottomNavProps) {
  const items: {
    id: Page;
    label: string;
    ocid: string;
  }[] = [
    { id: "feed", label: "Home", ocid: "nav.feed.link" },
    { id: "explore", label: "Explore", ocid: "nav.explore.link" },
    { id: "upload", label: "Upload", ocid: "nav.upload.link" },
    { id: "profile", label: "Profile", ocid: "nav.profile.link" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 flex justify-center">
      <div className="w-full max-w-[470px] bg-background border-t border-border flex items-center justify-around h-14 px-2">
        {items.map((item) => {
          const isActive = current === item.id;
          return (
            <button
              key={item.id}
              type="button"
              data-ocid={item.ocid}
              onClick={() => onChange(item.id)}
              className={`flex flex-col items-center justify-center p-2 rounded-md transition-colors ${
                isActive
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              aria-label={item.label}
            >
              {item.id === "feed" &&
                (isActive ? (
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <title>Home</title>
                    <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
                  </svg>
                ) : (
                  <Home className="w-6 h-6" />
                ))}
              {item.id === "explore" &&
                (isActive ? (
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <title>Explore</title>
                    <path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
                  </svg>
                ) : (
                  <Search className="w-6 h-6" />
                ))}
              {item.id === "upload" && (
                <div className="w-8 h-8 rounded-lg border-2 border-current flex items-center justify-center">
                  <span className="font-bold text-lg leading-none">+</span>
                </div>
              )}
              {item.id === "profile" &&
                (isActive ? (
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <title>Profile</title>
                    <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
                  </svg>
                ) : (
                  <User className="w-6 h-6" />
                ))}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
