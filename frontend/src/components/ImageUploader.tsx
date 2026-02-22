import { useState, useRef, useCallback } from "react";

const MAX_FILES = 5;

interface Props {
  onUpload: (files: File[]) => void;
}

export function ImageUploader({ onUpload }: Props) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateAndUpload = useCallback(
    (fileList: FileList) => {
      const allowed = [
        "image/jpeg",
        "image/png",
        "image/gif",
        "image/webp",
      ];
      const valid: File[] = [];

      const files = Array.from(fileList).slice(0, MAX_FILES);
      if (fileList.length > MAX_FILES) {
        alert(`You can upload up to ${MAX_FILES} images. Only the first ${MAX_FILES} will be used.`);
      }

      for (const file of files) {
        if (!allowed.includes(file.type)) {
          alert(`"${file.name}" is not a supported format. Please use JPG, PNG, GIF, or WebP.`);
          continue;
        }
        if (file.size > 20 * 1024 * 1024) {
          alert(`"${file.name}" is too large. Maximum size is 20MB.`);
          continue;
        }
        valid.push(file);
      }

      if (valid.length > 0) {
        onUpload(valid);
      }
    },
    [onUpload]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      if (e.dataTransfer.files.length > 0) {
        validateAndUpload(e.dataTransfer.files);
      }
    },
    [validateAndUpload]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndUpload(e.target.files);
    }
  };

  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onClick={handleClick}
      className={`
        border-2 border-dashed rounded-xl p-12 text-center cursor-pointer
        transition-all duration-200
        ${
          isDragging
            ? "border-blue-500 bg-blue-50"
            : "border-gray-300 bg-white hover:border-gray-400 hover:bg-gray-50"
        }
      `}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/gif,image/webp"
        multiple
        onChange={handleChange}
        className="hidden"
      />

      <div className="flex flex-col items-center gap-4">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
          <svg
            className="w-8 h-8 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
        </div>
        <div>
          <p className="text-lg font-medium text-gray-700">
            {isDragging
              ? "Drop your images here"
              : "Upload photos of your car"}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            Drag & drop or click to browse. Up to 5 images (different angles recommended). JPG, PNG, GIF, WebP up to 20MB each.
          </p>
        </div>
      </div>
    </div>
  );
}
