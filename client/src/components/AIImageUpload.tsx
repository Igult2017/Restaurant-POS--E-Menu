import { useState, useCallback } from 'react';
import { Upload, Image as ImageIcon, Zap, Plus } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { api } from '@/services/api';

interface AIImageUploadProps {
  onImageUploaded?: (data: any) => void;
  className?: string;
}

export default function AIImageUpload({ onImageUploaded, className }: AIImageUploadProps) {
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setPreview(reader.result as string);
      setImage(file);
    };
    reader.readAsDataURL(file);
  };

  const handleUpload = async () => {
    if (!image) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', image);

      const response = await fetch(`${api.getBaseURL()}/api/ai/menu/extract`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('access_token')}`,
        },
        body: formData,
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to process image');
      }

      onImageUploaded?.(data);
      toast.success('Menu items extracted successfully');
      setImage(null);
      setPreview(null);
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to process image');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className={className}>
      <div className="flex flex-col items-center justify-center p-8 rounded-xl border-2 border-dashed border-stone-300 bg-stone-50/50 text-stone-600 hover:bg-stone-100 hover:border-stone-300 cursor-pointer transition-all duration-200" onClick={() => document.getElementById('image-upload-input')?.click()}>
        <Upload className="w-8 h-8 text-stone-400 mb-2" />
        <p className="text-sm font-medium text-stone-700">Upload Menu Image</p>
        <p className="text-xs text-stone-500">Upload a photo of your menu to auto-extract items</p>
        <input
          id="image-upload-input"
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleImageChange}
        />
      </div>

      {preview && (
        <div className="mt-4 flex flex-col items-center gap-3">
          <div className="relative">
            <img src={preview} className="w-48 h-48 rounded-lg object-cover" alt="preview" />
            <button
              onClick={() => {
                setImage(null);
                setPreview(null);
              }}
              className="absolute -top-2 -right-2 bg-stone-900 text-white rounded-full p-1 text-xs"
            >
              <ImageIcon size={16} />
            </button>
          </div>
          <button
            onClick={handleUpload}
            disabled={uploading}
            className="mt-3 px-4 py-2 rounded-lg bg-stone-900 text-white font-medium transition-all duration-300 hover:bg-dala-600 disabled:opacity-60"
          >
            {uploading ? <Zap className="w-4 h-4 mr-2 animate-spin" /> : 'Extract Menu Items'}
          </button>
        </div>
      )}
    </div>
  );
}