export interface RemoveBackgroundResult {
  original: string;
  processed: string;
  original_name: string;
}

export async function removeBackground(file: File): Promise<RemoveBackgroundResult> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch("/api/remove-background", {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Processing failed");
  }

  return response.json();
}
