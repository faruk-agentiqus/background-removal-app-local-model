export interface ProcessResult {
  original: string;
  processed: string;
  original_name: string;
}

export type Tool = "remove-bg" | "upscale";

const ENDPOINTS: Record<Tool, string> = {
  "remove-bg": "/api/remove-background",
  "upscale": "/api/upscale",
};

export async function processImage(file: File, tool: Tool): Promise<ProcessResult> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(ENDPOINTS[tool], {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Processing failed");
  }

  return response.json();
}
