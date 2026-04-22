'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
      <div className="text-center max-w-2xl mx-auto px-4">
        <h1 className="text-5xl font-bold text-slate-900 mb-4">
          AI-Powered Knowledge Base
        </h1>
        <p className="text-xl text-slate-600 mb-8">
          Upload documents and get instant AI-powered answers with source citations.
        </p>

        <div className="flex gap-4 justify-center flex-wrap">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            Get Started <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/chat"
            className="inline-flex items-center gap-2 px-6 py-3 bg-white text-blue-600 rounded-lg hover:bg-slate-50 transition-colors font-medium border border-slate-200"
          >
            Ask a Question
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mt-16">
          {[
            {
              title: 'Upload Docs',
              desc: 'Support for PDF, DOCX, and TXT files',
            },
            {
              title: 'Ask Questions',
              desc: 'Get AI-powered answers in seconds',
            },
            {
              title: 'See Citations',
              desc: 'Know exactly where answers come from',
            },
          ].map((feature) => (
            <div
              key={feature.title}
              className="p-6 bg-white rounded-lg shadow-sm border border-slate-200"
            >
              <h3 className="font-semibold text-slate-900 mb-2">{feature.title}</h3>
              <p className="text-sm text-slate-600">{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
