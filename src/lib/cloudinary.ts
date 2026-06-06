/**
 * Cloudinary Unsigned Direct Upload Client
 */

export const getCloudinaryConfig = () => {
  const cloudName = (import.meta as any).env.VITE_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = (import.meta as any).env.VITE_CLOUDINARY_UPLOAD_PRESET;

  return {
    cloudName: cloudName || '',
    uploadPreset: uploadPreset || '',
    isConfigured: !!(cloudName && uploadPreset),
  };
};

export interface CloudinaryUploadResponse {
  secure_url: string;
  public_id: string;
  width: number;
  height: number;
  format: string;
}

/**
 * Uploads an image file directly to Cloudinary using an Unsigned Upload Preset.
 * @param file The image file to upload
 * @returns The Cloudinary upload response metadata containing the secure URL
 */
export async function uploadImageToCloudinary(file: File): Promise<CloudinaryUploadResponse> {
  const { cloudName, uploadPreset, isConfigured } = getCloudinaryConfig();

  if (!isConfigured) {
    throw new Error(
      'Cloudinary is not configured. Please define VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET in your environment settings.'
    );
  }

  const url = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`;
  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', uploadPreset);

  const response = await fetch(url, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const errText = await response.text();
    let parsedErr;
    try {
      parsedErr = JSON.parse(errText);
    } catch {
      parsedErr = { error: { message: errText } };
    }
    throw new Error(parsedErr.error?.message || 'Failed to upload image to Cloudinary');
  }

  return response.json() as Promise<CloudinaryUploadResponse>;
}
