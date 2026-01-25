import React from 'react';

export interface UseFileUploadReturn {
  file: File | null;
  setFile: (f: File | null) => void;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  clear: () => void;
}

export interface FileUploadProps {
  label?: string;
  /** Called whenever the selected file changes; useful to pass file to an API caller */
  onFileSelect?: (file: File | null) => void;
}

// note: only named exports are used for types
