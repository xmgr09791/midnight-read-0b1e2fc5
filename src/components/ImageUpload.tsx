import { useState, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Upload, X, Loader2, ImageIcon } from "lucide-react";
import { toast } from "sonner";

interface ImageUploadProps {
  bucket: string;
  folder?: string;
  currentUrl?: string;
  onUpload: (url: string) => void;
  onRemove?: () => void;
  className?: string;
  size?: "sm" | "md" | "lg";
  shape?: "square" | "circle";
}

const ImageUpload = ({
  bucket,
  folder = "",
  currentUrl,
  onUpload,
  onRemove,
  className = "",
  size = "md",
  shape = "square",
}: ImageUploadProps) => {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(currentUrl || null);
  const fileRef = useRef<HTMLInputElement>(null);

  const sizeClasses = {
    sm: "w-20 h-20",
    md: "w-32 h-32",
    lg: "w-40 h-40",
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Sirf image files allowed hain");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image 5MB se chhoti honi chahiye");
      return;
    }

    setUploading(true);

    // Generate unique file name
    const ext = file.name.split(".").pop();
    const fileName = `${folder ? folder + "/" : ""}${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

    const { error } = await supabase.storage.from(bucket).upload(fileName, file, {
      cacheControl: "3600",
      upsert: false,
    });

    if (error) {
      console.error("Upload error:", error);
      toast.error("Upload failed: " + error.message);
      setUploading(false);
      return;
    }

    const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(fileName);
    const publicUrl = urlData.publicUrl;

    setPreview(publicUrl);
    onUpload(publicUrl);
    toast.success("Image uploaded!");
    setUploading(false);

    // Reset input
    if (fileRef.current) fileRef.current.value = "";
  };

  const handleRemove = () => {
    setPreview(null);
    onRemove?.();
  };

  return (
    <div className={`flex flex-col items-start gap-2 ${className}`}>
      <div
        className={`relative ${sizeClasses[size]} ${shape === "circle" ? "rounded-full" : "rounded-xl"} border-2 border-dashed border-border bg-secondary/50 flex items-center justify-center overflow-hidden cursor-pointer hover:border-primary/50 transition-colors group`}
        onClick={() => !uploading && fileRef.current?.click()}
      >
        {uploading ? (
          <Loader2 className="animate-spin text-primary" size={24} />
        ) : preview ? (
          <>
            <img
              src={preview}
              alt="Preview"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <Upload size={20} className="text-white" />
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-1 text-muted-foreground">
            <ImageIcon size={size === "sm" ? 16 : 24} />
            <span className="text-[10px] font-medium">Upload</span>
          </div>
        )}
      </div>

      {preview && onRemove && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-6 text-xs text-muted-foreground hover:text-destructive px-2"
          onClick={handleRemove}
        >
          <X size={12} className="mr-1" /> Remove
        </Button>
      )}

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  );
};

export default ImageUpload;
