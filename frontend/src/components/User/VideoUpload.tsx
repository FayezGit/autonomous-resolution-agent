import React, { useRef, useState } from 'react';
import { Upload, X, Video } from 'lucide-react';
import { GlassContainer } from '../Layout/GlassContainer';

interface VideoUploadProps {
  video: File | null;
  onChange: (video: File | null) => void;
  disabled?: boolean;
}

export const VideoUpload: React.FC<VideoUploadProps> = ({
  video,
  onChange,
  disabled = false,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('video/')) {
      onChange(file);
      const url = URL.createObjectURL(file);
      setPreview(url);
    }
  };

  const removeVideo = () => {
    onChange(null);
    if (preview) {
      URL.revokeObjectURL(preview);
      setPreview(null);
    }
  };

  return (
    <GlassContainer className="p-4">
      <label className="block text-sm font-medium mb-3">Upload Video *</label>
      <div className="space-y-4">
        {preview && video && (
          <div className="relative">
            <video
              src={preview}
              controls
              className="w-full rounded-lg glass"
            />
            <button
              type="button"
              onClick={removeVideo}
              disabled={disabled}
              className="absolute top-2 right-2 p-2 bg-red-500/80 hover:bg-red-600 rounded-full"
            >
              <X className="w-4 h-4 text-white" />
            </button>
          </div>
        )}

        {!video && (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={disabled}
            className="w-full p-8 border-2 border-dashed border-white/30 rounded-lg hover:border-white/50 transition-colors flex flex-col items-center gap-2 text-white/70 hover:text-white"
          >
            <Video className="w-8 h-8" />
            <span>Click to upload video</span>
            <span className="text-sm">(MP4, MOV, etc.)</span>
          </button>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="video/*"
          onChange={handleFileSelect}
          disabled={disabled}
          className="hidden"
        />
      </div>
    </GlassContainer>
  );
};

