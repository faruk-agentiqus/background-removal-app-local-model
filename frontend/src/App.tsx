import { useCallback, useState } from "react";
import "./App.css";
import { removeBackground, type RemoveBackgroundResult } from "./api/client";
import ImagePreview from "./components/ImagePreview";
import ImageUploader from "./components/ImageUploader";

type Status = "idle" | "processing" | "done" | "error";

function App() {
  const [status, setStatus] = useState<Status>("idle");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [result, setResult] = useState<RemoveBackgroundResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelected = useCallback(async (file: File) => {
    setPreviewUrl(URL.createObjectURL(file));
    setResult(null);
    setError(null);
    setStatus("processing");

    try {
      const res = await removeBackground(file);
      setResult(res);
      setStatus("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setStatus("error");
    }
  }, []);

  const handleReset = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setResult(null);
    setError(null);
    setStatus("idle");
  };

  return (
    <div className="app">
      <h1>Background Remover</h1>
      <p className="subtitle">Upload an image to remove its background using AI</p>

      {status === "idle" && (
        <ImageUploader onFileSelected={handleFileSelected} disabled={false} />
      )}

      {status === "processing" && previewUrl && (
        <div className="processing">
          <div className="processing-preview">
            <img src={previewUrl} alt="Uploading" />
          </div>
          <div className="spinner" />
          <p>Removing background...</p>
        </div>
      )}

      {status === "done" && result && (
        <>
          <ImagePreview
            originalUrl={result.original}
            processedUrl={result.processed}
            originalName={result.original_name}
          />
          <button className="reset-btn" onClick={handleReset}>
            Process Another Image
          </button>
        </>
      )}

      {status === "error" && (
        <div className="error">
          <p>{error}</p>
          <button className="reset-btn" onClick={handleReset}>
            Try Again
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
