import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ImagePlus, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useCreatePost } from "../hooks/useQueries";

interface UploadPageProps {
  onSuccess: () => void;
}

export function UploadPage({ onSuccess }: UploadPageProps) {
  const { identity, login, isLoggingIn } = useInternetIdentity();
  const [preview, setPreview] = useState<string | null>(null);
  const [imageBytes, setImageBytes] = useState<Uint8Array<ArrayBuffer> | null>(
    null,
  );
  const [caption, setCaption] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const createPost = useCreatePost();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error("Image must be under 10MB");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const buf = ev.target?.result;
      if (buf instanceof ArrayBuffer) {
        setImageBytes(new Uint8Array(buf) as Uint8Array<ArrayBuffer>);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageBytes) {
      toast.error("Please select an image");
      return;
    }
    createPost.mutate(
      { imageBytes, caption },
      {
        onSuccess: () => {
          toast.success("Post shared!");
          setPreview(null);
          setImageBytes(null);
          setCaption("");
          onSuccess();
        },
        onError: () => toast.error("Failed to create post"),
      },
    );
  };

  if (!identity) {
    return (
      <div className="flex flex-col min-h-full">
        <header className="sticky top-0 z-30 bg-background border-b border-border flex items-center px-4 h-12">
          <span className="text-base font-semibold text-foreground">
            New Post
          </span>
        </header>
        <div className="flex-1 flex flex-col items-center justify-center gap-6 p-8">
          <div className="text-6xl">🔐</div>
          <div className="text-center">
            <h3 className="text-lg font-semibold text-foreground mb-2">
              Sign in to share
            </h3>
            <p className="text-sm text-muted-foreground mb-6">
              Log in with your Internet Identity to start sharing photos
            </p>
            <Button
              data-ocid="upload.primary_button"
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
          New Post
        </span>
        <button
          data-ocid="upload.submit_button"
          form="upload-form"
          type="submit"
          disabled={!preview || createPost.isPending}
          className="text-sky-400 font-semibold text-sm disabled:opacity-40 transition-opacity"
        >
          {createPost.isPending ? "Sharing..." : "Share"}
        </button>
      </header>

      <form
        id="upload-form"
        onSubmit={handleSubmit}
        className="flex-1 flex flex-col"
      >
        {/* Image picker */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="relative bg-muted flex-shrink-0"
          style={{ aspectRatio: "1" }}
        >
          {preview ? (
            <>
              <img
                src={preview}
                alt="Preview"
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-4 right-4 bg-black/60 text-white text-xs px-3 py-1.5 rounded-full backdrop-blur-sm"
              >
                Change
              </button>
            </>
          ) : (
            <button
              data-ocid="upload.upload_button"
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full h-full flex flex-col items-center justify-center gap-3 text-muted-foreground hover:text-foreground transition-colors"
            >
              <ImagePlus className="w-12 h-12" />
              <span className="text-sm font-medium">Tap to select photo</span>
              <span className="text-xs">JPG, PNG, WebP up to 10MB</span>
            </button>
          )}
          <input
            data-ocid="upload.dropzone"
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
        </motion.div>

        {/* Caption */}
        <div className="flex-1 px-4 py-4">
          <Textarea
            data-ocid="upload.textarea"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Write a caption..."
            className="bg-transparent border-0 border-b border-border rounded-none resize-none text-foreground placeholder:text-muted-foreground focus-visible:ring-0 px-0 text-sm"
            rows={3}
            maxLength={2200}
          />
          <p className="text-xs text-muted-foreground mt-1 text-right">
            {caption.length}/2200
          </p>
        </div>
      </form>
    </div>
  );
}
