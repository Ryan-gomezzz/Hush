import React, { useState } from 'react';
import { useMutation } from 'react-query';
import { apiClient } from '../../lib/api-client';
import toast from 'react-hot-toast';

export default function AdminChatbot() {
  const [fileName, setFileName] = useState('');
  const [content, setContent] = useState('');

  const uploadMutation = useMutation(
    ({ fileName, content }: { fileName: string; content: string }) =>
      apiClient.uploadDocument(fileName, content),
    {
      onSuccess: () => {
        toast.success('Document uploaded successfully');
        setFileName('');
        setContent('');
      },
      onError: (error: any) => {
        toast.error(error.response?.data?.error || 'Failed to upload document');
      },
    }
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileName || !content) {
      toast.error('File name and content are required');
      return;
    }
    uploadMutation.mutate({ fileName, content });
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-8">Chatbot Management</h1>

      <div className="card">
        <h2 className="text-2xl font-semibold mb-4">Upload Document</h2>
        <p className="text-gray-600 mb-6">
          Upload FAQ documents or product information to improve chatbot responses.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">File Name</label>
            <input
              type="text"
              required
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              placeholder="e.g., faq-products.md"
              className="input"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Content</label>
            <textarea
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={15}
              placeholder="Paste document content here..."
              className="input font-mono text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={uploadMutation.isLoading}
            className="btn btn-primary"
          >
            {uploadMutation.isLoading ? 'Uploading...' : 'Upload Document'}
          </button>
        </form>

        <div className="mt-8 p-4 bg-blue-50 rounded-lg">
          <h3 className="font-semibold mb-2">Tips:</h3>
          <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
            <li>Use clear, structured content for best results</li>
            <li>Include product names, descriptions, and key features</li>
            <li>Format as Markdown for better parsing</li>
            <li>Documents will be processed and indexed for the chatbot</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

