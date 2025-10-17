import { storage } from './storage';
import { listFilesInFolder, downloadImageFromDrive, extractFileIdFromUrl } from './google-drive';
import { processImage, uploadToStorage, deleteFromStorage } from './image-processor';
import type { InsertProperty } from '@shared/schema';

export interface PropertyUploadResult {
  success: boolean;
  propertyId?: string;
  error?: string;
  imagesProcessed?: number;
}

/**
 * Extract date from Excel filename
 * Example: "properties_17-10-2025.xlsx" -> "17-10-2025"
 */
export function extractDateFromFilename(filename: string): string | null {
  const match = filename.match(/(\d{2}[-\/]\d{2}[-\/]\d{4})/);
  return match ? match[1].replace(/\//g, '-') : null;
}

/**
 * Process property upload with automatic Google Drive image download
 */
export async function processPropertyWithImages(
  property: InsertProperty,
  propertyId: string,
  googleDriveFolderId: string,
  uploadDate: string
): Promise<PropertyUploadResult> {
  try {
    // Get admin settings for image processing
    const settings = await storage.getAdminSettings();
    
    // Import here to avoid circular dependency
    const { findFolderByName } = await import('./google-drive');
    
    // Find the date folder by name in the main folder
    const dateFolderId = await findFolderByName(googleDriveFolderId, uploadDate);
    if (!dateFolderId) {
      console.log(`Date folder '${uploadDate}' not found in Google Drive folder ${googleDriveFolderId}`);
      return {
        success: true,
        propertyId,
        imagesProcessed: 0,
      };
    }
    
    // Find the property folder by ID inside the date folder
    const propertyFolderId = await findFolderByName(dateFolderId, propertyId);
    if (!propertyFolderId) {
      console.log(`Property folder '${propertyId}' not found in date folder ${uploadDate}`);
      return {
        success: true,
        propertyId,
        imagesProcessed: 0,
      };
    }
    
    // List all images in the property folder
    let images: any[] = [];
    try {
      images = await listFilesInFolder(propertyFolderId);
    } catch (error) {
      console.error(`Error listing files in property folder ${propertyId}:`, error);
      return {
        success: true,
        propertyId,
        imagesProcessed: 0,
      };
    }
    
    if (images.length === 0) {
      console.log(`No images found in property folder ${propertyId}`);
      return {
        success: true,
        propertyId,
        imagesProcessed: 0,
      };
    }

    // Process each image
    let imageCount = 0;
    for (const [index, file] of images.entries()) {
      try {
        // Download image from Google Drive
        const imageBuffer = await downloadImageFromDrive(file.id);
        
        // Process image with watermark and filters
        const processedBuffer = await processImage(imageBuffer, {
          watermarkUrl: settings?.watermarkUrl || undefined,
          brightness: settings?.brightness || 0,
          contrast: settings?.contrast || 0,
          saturation: settings?.saturation || 0,
        });
        
        // Upload to Replit storage
        const storageUrl = await uploadToStorage(processedBuffer, file.name);
        
        // Save image record
        await storage.createPropertyImage({
          propertyId,
          imageUrl: storageUrl,
          originalUrl: null,
          googleDriveId: file.id,
          isPrimary: index === 0, // First image is primary
        });
        
        imageCount++;
      } catch (error) {
        console.error(`Failed to process image ${file.name} for property ${propertyId}:`, error);
      }
    }

    return {
      success: true,
      propertyId,
      imagesProcessed: imageCount,
    };
  } catch (error: any) {
    console.error(`Error processing property ${propertyId}:`, error);
    return {
      success: false,
      propertyId,
      error: error.message,
    };
  }
}

/**
 * Clean up images when property is deleted
 */
export async function cleanupPropertyImages(propertyId: string): Promise<void> {
  const images = await storage.getPropertyImages(propertyId);
  
  for (const image of images) {
    try {
      // Delete from Replit storage
      await deleteFromStorage(image.imageUrl);
      
      // Delete from database
      await storage.deletePropertyImage(image.id);
    } catch (error) {
      console.error(`Failed to delete image ${image.id}:`, error);
    }
  }
}

/**
 * Get primary image URL for a property
 */
export async function getPrimaryImageUrl(propertyId: string): Promise<string | null> {
  const images = await storage.getPropertyImages(propertyId);
  const primary = images.find(img => img.isPrimary) || images[0];
  return primary?.imageUrl || null;
}
