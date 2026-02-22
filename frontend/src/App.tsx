import { useState, useCallback } from "react";
import type { DamageReport } from "./types";
import { ImageUploader } from "./components/ImageUploader";
import { AnalysisResults } from "./components/AnalysisResults";
import { LoadingSpinner } from "./components/LoadingSpinner";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

function App() {
  const [report, setReport] = useState<DamageReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);

  const handleImageUpload = useCallback(async (files: File[]) => {
    setLoading(true);
    setError(null);
    setReport(null);

    // Create previews
    const urls = files.map((f) => URL.createObjectURL(f));
    setPreviewUrls(urls);

    const formData = new FormData();
    for (const file of files) {
      formData.append("files", file);
    }

    try {
      const response = await fetch(`${API_URL}/analyze`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(
          errorData?.detail || `Server error: ${response.status}`
        );
      }

      const data: DamageReport = await response.json();
      setReport(data);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("An unexpected error occurred. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const handleReset = () => {
    setReport(null);
    setError(null);
    previewUrls.forEach((url) => URL.revokeObjectURL(url));
    setPreviewUrls([]);
  };

  const previewGrid = previewUrls.length > 0 && (
    <div className="max-w-2xl mx-auto mb-6">
      <div
        className={`grid gap-3 ${
          previewUrls.length === 1
            ? "grid-cols-1"
            : previewUrls.length === 2
              ? "grid-cols-2"
              : "grid-cols-3"
        }`}
      >
        {previewUrls.map((url, i) => (
          <div key={i} className="rounded-xl overflow-hidden shadow-md">
            <img
              src={url}
              alt={`Uploaded car photo ${i + 1}`}
              className={`w-full object-cover ${
                previewUrls.length === 1 ? "max-h-80" : "h-48"
              }`}
            />
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 py-5">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🚗</span>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Car Damage Detector
              </h1>
              <p className="text-sm text-gray-500">
                AI-powered vehicle damage assessment and repair cost estimation
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 py-8">
        {/* Upload Section */}
        {!loading && !report && (
          <div className="max-w-2xl mx-auto">
            <ImageUploader onUpload={handleImageUpload} />
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="max-w-2xl mx-auto">
            {previewGrid}
            <LoadingSpinner />
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="max-w-2xl mx-auto">
            <div className="bg-red-50 border border-red-200 rounded-xl p-5 mb-6">
              <div className="flex items-start gap-3">
                <span className="text-red-500 text-xl mt-0.5">!</span>
                <div>
                  <h3 className="font-semibold text-red-800">
                    Analysis Failed
                  </h3>
                  <p className="text-red-700 text-sm mt-1">{error}</p>
                </div>
              </div>
            </div>
            <button
              onClick={handleReset}
              className="w-full py-3 bg-gray-900 text-white rounded-lg font-medium hover:bg-gray-800 transition-colors cursor-pointer"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Results */}
        {report && (
          <div>
            {previewGrid}
            <AnalysisResults report={report} />
            <div className="max-w-2xl mx-auto mt-6">
              <button
                onClick={handleReset}
                className="w-full py-3 bg-gray-900 text-white rounded-lg font-medium hover:bg-gray-800 transition-colors cursor-pointer"
              >
                Analyze Another Vehicle
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 mt-12">
        <div className="max-w-5xl mx-auto px-4 py-4 text-center text-xs text-gray-400">
          Powered by Claude Vision AI. Cost estimates are approximate and may
          vary by location and shop.
        </div>
      </footer>
    </div>
  );
}

export default App;
