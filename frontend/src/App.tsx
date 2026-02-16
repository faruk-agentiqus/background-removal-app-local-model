import { useCallback, useState } from "react";
import "./App.css";
import { processImage, type ProcessResult, type Tool } from "./api/client";
import ImagePreview from "./components/ImagePreview";
import ImageUploader from "./components/ImageUploader";

type Status = "idle" | "selected" | "processing" | "done" | "error";

const TOOL_LABELS: Record<Tool, string> = {
  "remove-bg": "Removing background...",
  "upscale": "Upscaling image...",
};

function App() {
  const [status, setStatus] = useState<Status>("idle");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [activeTool, setActiveTool] = useState<Tool | null>(null);
  const [result, setResult] = useState<ProcessResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelected = useCallback((file: File) => {
    setPreviewUrl(URL.createObjectURL(file));
    setSelectedFile(file);
    setResult(null);
    setError(null);
    setActiveTool(null);
    setStatus("selected");
  }, []);

  const handleAction = useCallback(
    async (tool: Tool) => {
      if (!selectedFile) return;
      setActiveTool(tool);
      setStatus("processing");

      try {
        const res = await processImage(selectedFile, tool);
        setResult(res);
        setStatus("done");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong");
        setStatus("error");
      }
    },
    [selectedFile]
  );

  const handleReset = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setSelectedFile(null);
    setResult(null);
    setError(null);
    setActiveTool(null);
    setStatus("idle");
  };

  return (
    <div className="app">
      <h1>AI Image Tools</h1>
      <p className="subtitle">Upload an image, then choose a tool</p>

      {status === "idle" && (
        <ImageUploader onFileSelected={handleFileSelected} disabled={false} />
      )}

      {status === "selected" && previewUrl && (
        <div className="selected">
          <div className="selected-preview">
            <img src={previewUrl} alt="Selected" />
          </div>
          <div className="action-buttons">
            <button className="action-btn action-btn-bg" onClick={() => handleAction("remove-bg")}>
              Remove Background
            </button>
            <button className="action-btn action-btn-upscale" onClick={() => handleAction("upscale")}>
              Upscale 4x
            </button>
          </div>
          <button className="reset-btn" onClick={handleReset}>
            Choose Different Image
          </button>
        </div>
      )}

      {status === "processing" && previewUrl && (
        <div className="processing">
          <div className="processing-preview">
            <img src={previewUrl} alt="Processing" />
          </div>
          <div className="spinner" />
          <p>{activeTool ? TOOL_LABELS[activeTool] : "Processing..."}</p>
        </div>
      )}

      {status === "done" && result && (
        <>
          <ImagePreview
            originalUrl={result.original}
            processedUrl={result.processed}
            originalName={result.original_name}
            showCheckerboard={activeTool === "remove-bg"}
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
