'use client';

import { useState } from 'react';
import { ImagePlus, Loader2, PlaySquare, Trash2 } from 'lucide-react';
import type { ReviewItem } from '@/lib/types';

interface ReviewsTabProps {
  reviews: ReviewItem[];
  onReviewsChanged: (reviews: ReviewItem[]) => void;
}

export function ReviewsTab({ reviews, onReviewsChanged }: ReviewsTabProps) {
  // Screenshot upload form
  const [screenshotTitle, setScreenshotTitle] = useState('');
  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);
  const [uploadingScreenshot, setUploadingScreenshot] = useState(false);

  // YouTube Short form
  const [shortTitle, setShortTitle] = useState('');
  const [shortUrl, setShortUrl] = useState('');
  const [addingShort, setAddingShort] = useState(false);

  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleUploadScreenshot = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!screenshotTitle.trim()) {
      setError('Please enter a student name or label for the screenshot.');
      return;
    }
    if (!screenshotFile) {
      setError('Please select a screenshot image file.');
      return;
    }

    setUploadingScreenshot(true);
    try {
      const formData = new FormData();
      formData.append('file', screenshotFile);
      formData.append('folder', 'reviews');

      const uploadRes = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      });
      const uploadData = await uploadRes.json();
      if (!uploadRes.ok) {
        setError(uploadData.error || 'Image upload failed.');
        return;
      }

      const saveRes = await fetch('/api/admin/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'screenshot',
          title: screenshotTitle.trim(),
          media_url: uploadData.url,
        }),
      });
      const saveData = await saveRes.json();
      if (!saveRes.ok) {
        setError(saveData.error || 'Could not save review.');
        return;
      }

      onReviewsChanged([saveData.review, ...reviews]);
      setScreenshotTitle('');
      setScreenshotFile(null);
    } catch {
      setError('Failed to upload screenshot.');
    } finally {
      setUploadingScreenshot(false);
    }
  };

  const handleAddShort = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!shortTitle.trim() || !shortUrl.trim()) {
      setError('Please provide both a title and a YouTube Shorts URL.');
      return;
    }

    setAddingShort(true);
    try {
      const res = await fetch('/api/admin/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'youtube_short',
          title: shortTitle.trim(),
          media_url: shortUrl.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to add YouTube Short.');
        return;
      }

      onReviewsChanged([data.review, ...reviews]);
      setShortTitle('');
      setShortUrl('');
    } catch {
      setError('Network error while adding YouTube Short.');
    } finally {
      setAddingShort(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    setError('');
    try {
      const res = await fetch(`/api/admin/reviews?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || 'Failed to delete review.');
        return;
      }
      onReviewsChanged(reviews.filter((r) => r.id !== id));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-[#111315]">
          Trust Proof &amp; Reviews Manager
        </h2>
        <p className="text-xs text-gray-500">
          Student screenshots and YouTube Shorts added here sync live to the public landing page.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-[#B91C1C]">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Upload Student Review Screenshot */}
        <form
          onSubmit={handleUploadScreenshot}
          className="space-y-4 rounded-xl border border-gray-200 bg-white p-5 shadow-xs"
        >
          <div className="flex items-center gap-2">
            <ImagePlus className="h-4 w-4 text-[#B91C1C]" />
            <h3 className="text-sm font-bold text-[#111315]">
              Upload Student Review Screenshot
            </h3>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700">
              Student Name / Short Label
            </label>
            <input
              type="text"
              value={screenshotTitle}
              onChange={(e) => setScreenshotTitle(e.target.value)}
              placeholder="e.g., Rahul S. — Placed as Junior SOC Analyst"
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#B91C1C] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700">
              Screenshot Image (PNG / JPG / WebP)
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setScreenshotFile(e.target.files?.[0] || null)}
              className="mt-1 block w-full text-xs text-gray-600 file:mr-3 file:rounded-md file:border-0 file:bg-[#F4F5F7] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[#111315] hover:file:bg-gray-200"
            />
          </div>

          <button
            type="submit"
            disabled={uploadingScreenshot}
            className="inline-flex items-center gap-2 rounded-lg bg-[#B91C1C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#991B1B] disabled:opacity-70"
          >
            {uploadingScreenshot && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Upload Screenshot
          </button>
        </form>

        {/* Add YouTube Shorts Review Link */}
        <form
          onSubmit={handleAddShort}
          className="space-y-4 rounded-xl border border-gray-200 bg-white p-5 shadow-xs"
        >
          <div className="flex items-center gap-2">
            <PlaySquare className="h-4 w-4 text-[#B91C1C]" />
            <h3 className="text-sm font-bold text-[#111315]">
              Add YouTube Shorts Review Link
            </h3>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700">
              Title / Student Name
            </label>
            <input
              type="text"
              value={shortTitle}
              onChange={(e) => setShortTitle(e.target.value)}
              placeholder="e.g., Vignesh Feedback on Offensive Labs"
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#B91C1C] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700">
              YouTube Shorts URL
            </label>
            <input
              type="url"
              value={shortUrl}
              onChange={(e) => setShortUrl(e.target.value)}
              placeholder="https://youtube.com/shorts/..."
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#B91C1C] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={addingShort}
            className="inline-flex items-center gap-2 rounded-lg bg-[#111315] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E2226] disabled:opacity-70"
          >
            {addingShort && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Add YouTube Short
          </button>
        </form>
      </div>

      {/* Existing Reviews List */}
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs">
        <h3 className="mb-4 text-sm font-bold text-[#111315]">
          Published Reviews ({reviews.length})
        </h3>

        {reviews.length === 0 ? (
          <p className="text-xs text-gray-500">No reviews published yet.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {reviews.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-lg border border-gray-200 bg-[#F4F5F7] p-3"
              >
                <div>
                  <span className="inline-block rounded bg-[#111315] px-2 py-0.5 text-[10px] font-semibold text-white uppercase">
                    {item.type === 'screenshot' ? 'Screenshot' : 'YouTube Short'}
                  </span>
                  <p className="mt-2 text-sm font-semibold text-[#111315]">
                    {item.title}
                  </p>
                  {item.type === 'screenshot' ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.media_url}
                      alt={item.title}
                      className="mt-2 h-36 w-full rounded border border-gray-200 bg-white object-contain"
                    />
                  ) : (
                    <p className="mt-1 truncate font-mono text-[11px] text-gray-600">
                      {item.media_url}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  disabled={deletingId === item.id}
                  onClick={() => handleDelete(item.id)}
                  className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-md border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#B91C1C] hover:bg-red-50 disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
