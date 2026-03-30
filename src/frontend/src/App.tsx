import { Toaster } from "@/components/ui/sonner";
import { useEffect, useState } from "react";
import { BottomNav } from "./components/BottomNav";
import { UsernameModal } from "./components/UsernameModal";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { useCallerProfile } from "./hooks/useQueries";
import { ExplorePage } from "./pages/ExplorePage";
import { FeedPage } from "./pages/FeedPage";
import { ProfilePage } from "./pages/ProfilePage";
import { UploadPage } from "./pages/UploadPage";

type Page = "feed" | "explore" | "upload" | "profile";

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>("feed");
  const [showUsernameModal, setShowUsernameModal] = useState(false);
  const { identity, isInitializing } = useInternetIdentity();
  const { data: profile, isLoading: profileLoading } = useCallerProfile();

  // After login, check if user needs to set a username
  useEffect(() => {
    if (identity && !profileLoading && profile !== undefined) {
      if (!profile || !profile.username) {
        setShowUsernameModal(true);
      }
    }
  }, [identity, profile, profileLoading]);

  const handlePageChange = (page: Page) => {
    setCurrentPage(page);
  };

  const handleUploadSuccess = () => {
    setCurrentPage("feed");
  };

  if (isInitializing) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="text-4xl">📷</div>
          <p className="text-sm text-muted-foreground">Loading PhotoShare...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex justify-center">
      <div className="w-full max-w-[470px] min-h-screen flex flex-col relative bg-background">
        {/* Page content */}
        <div className="flex-1 pb-14">
          {currentPage === "feed" && <FeedPage />}
          {currentPage === "explore" && <ExplorePage />}
          {currentPage === "upload" && (
            <UploadPage onSuccess={handleUploadSuccess} />
          )}
          {currentPage === "profile" && <ProfilePage />}
        </div>

        {/* Bottom Navigation */}
        <BottomNav current={currentPage} onChange={handlePageChange} />

        {/* Username setup modal */}
        <UsernameModal
          open={showUsernameModal}
          onDone={() => setShowUsernameModal(false)}
        />
      </div>

      <Toaster position="top-center" />

      {/* Branding footer - hidden on mobile (nav takes bottom), visible on wide screens */}
      <div className="fixed bottom-0 left-0 right-0 pointer-events-none flex justify-center">
        <div className="w-full max-w-[470px] h-14" />{" "}
        {/* Spacer matching nav */}
      </div>
    </div>
  );
}
