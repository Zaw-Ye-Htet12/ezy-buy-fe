'use client';

import { useRef, useState, useCallback } from 'react';
import { Upload, X, FileImage } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface SlipUploadAreaProps {
  onFileSelect: (file: File | null) => void;
  maxSizeMB?: number;
  disabled?: boolean;
}

const ACCEPTED_TYPES = ['image/jpeg', 'image/png'];

export function SlipUploadArea({
  onFileSelect,
  maxSizeMB = 5,
  disabled = false,
}: SlipUploadAreaProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const processFile = useCallback(
    (file: File) => {
      setError(null);

      if (!ACCEPTED_TYPES.includes(file.type)) {
        setError('Only JPEG or PNG images are accepted.');
        return;
      }

      const maxBytes = maxSizeMB * 1024 * 1024;
      if (file.size > maxBytes) {
        setError(`File size must be under ${maxSizeMB}MB.`);
        return;
      }

      // Generate preview
      const objectUrl = URL.createObjectURL(file);
      setPreview(objectUrl);
      setFileName(file.name);
      onFileSelect(file);
    },
    [maxSizeMB, onFileSelect]
  );

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const clearFile = () => {
    setPreview(null);
    setFileName(null);
    setError(null);
    onFileSelect(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div className="space-y-2">
      <div
        onClick={() => !disabled && inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={cn(
          'border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-200',
          disabled && 'opacity-50 cursor-not-allowed',
          preview
            ? 'border-brand-primary bg-brand-primary/5'
            : isDragging
              ? 'border-brand-primary bg-brand-primary/5 scale-[1.01]'
              : 'border-gray-300 dark:border-gray-700 hover:border-brand-primary hover:bg-brand-primary/5'
        )}
      >
        {preview ? (
          <div className="flex flex-col items-center gap-3">
            <img
              src={preview}
              alt="Payment slip preview"
              className="h-36 object-contain rounded-lg"
            />
            <div className="flex items-center gap-2">
              <FileImage className="h-4 w-4 text-brand-primary" />
              <p className="text-sm font-medium text-brand-primary truncate max-w-[200px]">
                {fileName}
              </p>
            </div>
            <p className="text-xs text-gray-400">Tap to change</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 py-4">
            <div className="h-14 w-14 rounded-2xl bg-gray-100 dark:bg-muted flex items-center justify-center">
              <Upload className="h-7 w-7 text-gray-400" />
            </div>
            <div>
              <p className="font-semibold text-gray-700 dark:text-gray-300 text-sm">
                Upload payment slip
              </p>
              <p className="text-xs text-gray-400 mt-1">JPEG or PNG · max {maxSizeMB}MB</p>
            </div>
          </div>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png"
          className="hidden"
          onChange={handleFileInput}
          disabled={disabled}
        />
      </div>

      {/* Error */}
      {error && <p className="text-sm text-red-600 font-medium">{error}</p>}

      {/* Clear Button */}
      {preview && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="text-xs text-gray-500 hover:text-red-500"
          onClick={(e) => {
            e.stopPropagation();
            clearFile();
          }}
        >
          <X className="h-3 w-3 mr-1" /> Remove slip
        </Button>
      )}
    </div>
  );
}
