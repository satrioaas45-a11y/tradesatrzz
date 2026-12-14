import { useId, useState } from 'react';
import { ImagePlus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { compressImage } from '@/utils/imageHelpers';

export default function ScreenshotUpload({ label, value, onChange }) {
  const inputId = useId();
  const [error, setError] = useState('');

  const handleFile = async (event) => {
    const file = event.target.files[0];
    event.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('File harus berupa gambar.');
      return;
    }

    try {
      setError('');
      onChange(await compressImage(file));
    } catch (problem) {
      setError(problem.message);
    }
  };

  return (
    <div className="space-y-2">
      <p className="text-sm text-muted-foreground">{label}</p>
      {value ? (
        <>
          <img src={value} alt={label} className="w-full rounded-lg border" />
          <Button variant="outline" size="sm" onClick={() => onChange(null)}>
            <Trash2 /> Hapus gambar
          </Button>
        </>
      ) : (
        <label
          htmlFor={inputId}
          className="flex h-40 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed text-sm text-muted-foreground transition-colors hover:bg-secondary"
        >
          <ImagePlus size={22} />
          Klik untuk memilih gambar
        </label>
      )}
      <input id={inputId} type="file" accept="image/*" className="sr-only" onChange={handleFile} />
      {error && <p className="text-xs text-loss">{error}</p>}
    </div>
  );
}