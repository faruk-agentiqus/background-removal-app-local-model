interface ImagePreviewProps {
  originalUrl: string;
  processedUrl: string;
  originalName: string;
}

export default function ImagePreview({ originalUrl, processedUrl, originalName }: ImagePreviewProps) {
  const downloadName = originalName.replace(/\.[^.]+$/, "") + "_no_bg.png";

  return (
    <div className="preview-container">
      <div className="preview-panel">
        <h3>Original</h3>
        <div className="preview-image-wrapper">
          <img src={originalUrl} alt="Original" />
        </div>
      </div>
      <div className="preview-panel">
        <h3>Background Removed</h3>
        <div className="preview-image-wrapper checkerboard">
          <img src={processedUrl} alt="Processed" />
        </div>
        <a className="download-btn" href={processedUrl} download={downloadName}>
          Download
        </a>
      </div>
    </div>
  );
}
