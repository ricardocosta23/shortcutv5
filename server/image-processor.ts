import sharp from 'sharp';
import { Client } from '@replit/object-storage';

let storageClient: Client | null = null;

function getStorageClient(): Client {
  if (!storageClient) {
    storageClient = new Client();
  }
  return storageClient;
}

export interface ImageProcessingOptions {
  watermarkUrl?: string;
  brightness?: number;
  contrast?: number;
  saturation?: number;
}

export async function processImage(
  imageBuffer: Buffer,
  options: ImageProcessingOptions
): Promise<Buffer> {
  let image = sharp(imageBuffer);

  // Resize to standard dimensions (1200x800)
  image = image.resize(1200, 800, {
    fit: 'cover',
    position: 'center',
  });

  // Apply color adjustments
  if (options.brightness !== 0 || options.contrast !== 0 || options.saturation !== 0) {
    const brightnessMultiplier = 1 + (options.brightness || 0) / 100;
    const contrastMultiplier = 1 + (options.contrast || 0) / 100;
    const saturationMultiplier = 1 + (options.saturation || 0) / 100;

    image = image.modulate({
      brightness: brightnessMultiplier,
      saturation: saturationMultiplier,
    }).linear(contrastMultiplier, -(128 * contrastMultiplier) + 128);
  }

  let processedBuffer = await image.toBuffer();

  // Apply watermark if available
  if (options.watermarkUrl) {
    try {
      const watermarkBuffer = await downloadWatermark(options.watermarkUrl);
      const watermark = sharp(watermarkBuffer).resize(200, 200, { fit: 'inside' });

      processedBuffer = await sharp(processedBuffer)
        .composite([{
          input: await watermark.toBuffer(),
          gravity: 'southeast',
          blend: 'over',
        }])
        .toBuffer();
    } catch (error) {
      console.error('Failed to apply watermark:', error);
    }
  }

  return processedBuffer;
}

async function downloadWatermark(url: string): Promise<Buffer> {
  // If it's a Replit storage URL, download from storage
  if (url.startsWith('replit-storage://')) {
    const key = url.replace('replit-storage://', '');
    const storage = getStorageClient();
    const data = await storage.downloadAsBytes(key);
    return Buffer.from(data);
  }

  // Otherwise, fetch from URL
  const response = await fetch(url);
  const arrayBuffer = await response.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

export async function uploadToStorage(buffer: Buffer, filename: string): Promise<string> {
  const key = `property-images/${Date.now()}-${filename}`;
  const storage = getStorageClient();
  await storage.uploadFromBytes(key, buffer);
  
  // Return a Replit storage URL
  return `replit-storage://${key}`;
}

export async function deleteFromStorage(url: string): Promise<void> {
  if (url.startsWith('replit-storage://')) {
    const key = url.replace('replit-storage://', '');
    const storage = getStorageClient();
    await storage.delete(key);
  }
}

export async function getPublicUrl(storageUrl: string): Promise<string> {
  if (!storageUrl.startsWith('replit-storage://')) {
    return storageUrl;
  }

  const key = storageUrl.replace('replit-storage://', '');
  const storage = getStorageClient();
  
  // For now, return a data URL - in production, you might want to use a proper CDN
  const data = await storage.downloadAsBytes(key);
  const base64 = Buffer.from(data).toString('base64');
  const mimeType = getMimeTypeFromFilename(key);
  
  return `data:${mimeType};base64,${base64}`;
}

function getMimeTypeFromFilename(filename: string): string {
  const ext = filename.split('.').pop()?.toLowerCase();
  const mimeTypes: Record<string, string> = {
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
    gif: 'image/gif',
    webp: 'image/webp',
  };
  return mimeTypes[ext || ''] || 'image/jpeg';
}
