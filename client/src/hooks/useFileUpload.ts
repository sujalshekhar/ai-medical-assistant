import { useCallback, useState } from 'react';
import type { UseFileUploadReturn } from '../interface/fileUpload.interface';

/**
 * Lightweight hook to manage a single PDF file selection.
 * Keeps the component logic small and testable.
 */
const useFileUpload = (): UseFileUploadReturn => {
  const [file, setFile] = useState<File | null>(null);

  const onFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] ?? null;
    if (!f) {
      setFile(null);
      return;
    }

    // Only accept application/pdf files.
    if (f.type !== 'application/pdf') {
      // ignore non-pdf selection; you could also show an error in UI
      setFile(null);
      return;
    }

    setFile(f);
  }, []);

  const clear = useCallback(() => setFile(null), []);

  return { file, setFile, onFileChange, clear };
};


export default useFileUpload;
