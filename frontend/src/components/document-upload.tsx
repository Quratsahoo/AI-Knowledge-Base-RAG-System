'use client';

import { useRef, useState } from 'react';
import { Upload, File as FileIcon, AlertCircle, CheckCircle } from 'lucide-react';
import { useUploadDocuments } from '@/lib/hooks';

export function DocumentUpload() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const { mutate: uploadFiles, isPending, isSuccess, isError } = useUploadDocuments();

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = Array.from(e.dataTransfer.files).filter((f) => isAcceptedFile(f));
    setSelectedFiles(files);
  };

  const isAcceptedFile = (file: File) => {
    const accepted = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
    return accepted.includes(file.type);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    setSelectedFiles(files);
  };

  const handleUpload = () => {
    if (selectedFiles.length > 0) {
      setErrorMessage('');
      uploadFiles(selectedFiles);
      setTimeout(() => setSelectedFiles([]), 2000);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-6">
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
          dragActive ? 'border-blue-500 bg-blue-50' : 'border-slate-300 bg-slate-50'
        }`}
      >
        <Upload className="w-12 h-12 mx-auto mb-4 text-slate-400" />
        <h3 className="text-lg font-semibold text-slate-900 mb-2">Drop documents here</h3>
        <p className="text-sm text-slate-600 mb-4">or click to browse</p>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          onChange={handleFileSelect}
          accept=".pdf,.docx,.txt"
          className="hidden"
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Select Files
        </button>
        <p className="text-xs text-slate-500 mt-4">Supported: PDF, DOCX, TXT</p>
      </div>

      {selectedFiles.length > 0 && (
        <div className="mt-6">
          <h4 className="font-semibold text-slate-900 mb-3">Selected Files ({selectedFiles.length})</h4>
          <div className="space-y-2 mb-4">
            {selectedFiles.map((f) => (
              <div key={f.name} className="flex items-center gap-2 p-3 bg-slate-100 rounded-lg">
                <FileIcon className="w-4 h-4 text-slate-600" />
                <span className="text-sm text-slate-700 flex-1">{f.name}</span>
                <span className="text-xs text-slate-500">{(f.size / 1024).toFixed(1)} KB</span>
              </div>
            ))}
          </div>

          {isError && (
            <div className="flex items-center gap-2 p-3 bg-red-50 text-red-700 rounded-lg mb-4">
              <AlertCircle className="w-4 h-4" />
              <span className="text-sm">{errorMessage || 'Upload failed. Please check your connection.'}</span>
            </div>
          )}

          {isSuccess && (
            <div className="flex items-center gap-2 p-3 bg-green-50 text-green-700 rounded-lg mb-4">
              <CheckCircle className="w-4 h-4" />
              <span className="text-sm">Documents uploaded successfully!</span>
            </div>
          )}

          <button
            onClick={handleUpload}
            disabled={isPending}
            className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-slate-400"
          >
            {isPending ? 'Uploading...' : 'Upload Documents'}
          </button>
        </div>
      )}
    </div>
  );
}
