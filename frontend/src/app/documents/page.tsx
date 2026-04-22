'use client';

import { DocumentUpload } from '@/components/document-upload';

export default function DocumentsPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="mb-12">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Documents</h1>
          <p className="text-slate-600">Upload and manage your knowledge base documents</p>
        </div>

        <DocumentUpload />

        <div className="mt-16">
          <h2 className="text-2xl font-bold text-slate-900 mb-6">Recent Uploads</h2>
          <div className="bg-white rounded-lg border border-slate-200 p-8 text-center">
            <p className="text-slate-600">No documents uploaded yet</p>
            <p className="text-sm text-slate-500 mt-2">Upload documents above to get started</p>
          </div>
        </div>
      </div>
    </div>
  );
}
