// src/lib/api/items.ts
export async function saveItem(data: {
  type: "link" | "image";
  url?: string;
  title?: string;
  description?: string;
  tags?: string[];
  file?: File;
}) {
  const formData = new FormData();

  Object.entries(data).forEach(([key, value]) => {
    if (value !== undefined) {
      if (key === "file" && value) {
        formData.append(key, value);
      } else if (Array.isArray(value)) {
        formData.append(key, value.join(","));
      } else if (value !== null) {
        formData.append(key, value);
      }
    }
  });

  const response = await fetch("/api/items", {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || "Failed to save item");
  }

  return response.json();
}
