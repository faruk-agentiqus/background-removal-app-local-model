interface ImagePreviewProps {
  originalUrl: string;
  processedUrl: string;
  originalName: string;
  showCheckerboard?: boolean;
}

export default function ImagePreview({
  originalUrl,
  processedUrl,
  originalName,
  showCheckerboard = false,
}: ImagePreviewProps) {
  const downloadName = originalName.replace(/\.[^.]+$/, "") + "_processed.png";

  return (
    <div className="preview-container">
      <div className="preview-panel">
        <h3>Original</h3>
        <div className="preview-image-wrapper">
          <img src={originalUrl} alt="Original" />
        </div>
      </div>
      <div className="preview-panel">
        <h3>Result</h3>
        <div className={`preview-image-wrapper ${showCheckerboard ? "checkerboard" : ""}`}>
          <img src={processedUrl} alt="Processed" />
        </div>
        <a className="download-btn" href={processedUrl} download={downloadName}>
          Download
        </a>
      </div>
    </div>
  );
}
