'use client';

import Link from 'next/link';
import { FileText, MessageSquare, Upload } from 'lucide-react';
import { useDocuments } from '@/lib/hooks';

export default function DashboardPage() {
  const { data: documents = [] } = useDocuments();
  const documentCount = Array.isArray(documents) ? documents.length : 0;

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Dashboard</h1>
          <p className="text-slate-600">Manage your knowledge base and AI queries</p>
        </div>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white rounded-lg border border-slate-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium">Documents</p>
                <p className="text-4xl font-bold text-slate-900 mt-2">{documentCount}</p>
              </div>
              <FileText className="w-12 h-12 text-blue-500 opacity-10" />
            </div>
          </div>

          <div className="bg-white rounded-lg border border-slate-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium">Queries</p>
                <p className="text-4xl font-bold text-slate-900 mt-2">0</p>
              </div>
              <MessageSquare className="w-12 h-12 text-green-500 opacity-10" />
            </div>
          </div>

          <div className="bg-white rounded-lg border border-slate-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium">Storage</p>
                <p className="text-4xl font-bold text-slate-900 mt-2">0 MB</p>
              </div>
              <Upload className="w-12 h-12 text-purple-500 opacity-10" />
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-slate-900 mb-6">Quick Actions</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <Link
              href="/documents"
              className="bg-white rounded-lg border border-slate-200 p-6 hover:shadow-md transition-shadow group"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
                    Upload Documents
                  </h3>
                  <p className="text-sm text-slate-600 mt-2">Add new PDF, DOCX, or TXT files to your knowledge base</p>
                </div>
                <Upload className="w-8 h-8 text-slate-300 group-hover:text-blue-600 transition-colors" />
              </div>
            </Link>

            <Link
              href="/chat"
              className="bg-white rounded-lg border border-slate-200 p-6 hover:shadow-md transition-shadow group"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
                    Ask Questions
                  </h3>
                  <p className="text-sm text-slate-600 mt-2">Get AI-powered answers from your documents with citations</p>
                </div>
                <MessageSquare className="w-8 h-8 text-slate-300 group-hover:text-blue-600 transition-colors" />
              </div>
            </Link>
          </div>
        </div>

        {/* Recent Activity */}
        <div>
          <h2 className="text-2xl font-bold text-slate-900 mb-6">Recent Documents</h2>
          <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
            {documentCount === 0 ? (
              <div className="p-8 text-center">
                <p className="text-slate-600">No documents uploaded yet</p>
                <p className="text-sm text-slate-500 mt-2">Upload documents to get started</p>
              </div>
            ) : (
              <div className="divide-y">
                {documents.slice(0, 5).map((doc: any) => (
                  <div key={doc.id} className="p-4 hover:bg-slate-50 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <FileText className="w-5 h-5 text-blue-500" />
                        <div>
                          <p className="font-medium text-slate-900">{doc.filename}</p>
                          <p className="text-sm text-slate-500">
                            {new Date(doc.uploadedAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
