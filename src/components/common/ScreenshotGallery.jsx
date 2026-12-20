import { useId, useState } from 'react';
import { ImagePlus, X } from 'lucide-react';
import { compressImage } from '@/utils/imageHelpers';

const MAX_IMAGES = 4;

export default function ScreenshotGallery({ images, onChange }) {
  const inputId = useId();
  const [error, setError] = useState('');

  const handleFile = async (event) => {
    const file = event.target.files[0];
    event.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('The file must be an image.');
      return;
    }

    try {
      setError('');
      onChange([...images, await compressImage(file)]);
    } catch (problem) {
      setError(problem.message);
    }
  };

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {images.map((image, index) => (
          <div key={index} className="relative">
            <img src={image} alt={`Setup example ${index + 1}`} className="h-28 w-full rounded-lg border object-cover" />
            <button
              type="button"
              aria-label={`Remove example ${index + 1}`}
              onClick={() => onChange(images.filter((_, position) => position !== index))}
              className="absolute right-1 top-1 flex size-6 cursor-pointer items-center justify-center rounded-full bg-black/70 text-white transition-colors hover:bg-loss"
            >
              <X size={14} />
            </button>
          </div>
        ))}
        {images.length < MAX_IMAGES && (
          <label
            htmlFor={inputId}
            className="flex h-28 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed text-xs text-muted-foreground transition-colors hover:bg-secondary"
          >
            <ImagePlus size={20} />
            Add image
          </label>
        )}
      </div>
      <input id={inputId} type="file" accept="image/*" className="sr-only" onChange={handleFile} />
      {error && <p className="mt-2 text-xs text-loss">{error}</p>}
    </div>
  );
}