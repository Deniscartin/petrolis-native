import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { imageStorage } from '../lib/firebase';

export interface UploadResult {
  originalUrl: string;
  cloudUrl: string;
}

export const resizeImage = async (uri: string, width: number = 800, height: number = 600): Promise<string> => {
  // For now, return the original URI without manipulation
  // The document scanner already provides optimized images
  return uri;
};

export const uploadImageToCloud = async (imageUri: string, filename?: string): Promise<UploadResult> => {
  try {
    // Use original image from document scanner (already optimized)
    
    // Read the image file
    const response = await fetch(imageUri);
    const blob = await response.blob();
    
    // Generate filename if not provided
    const finalFilename = filename || `image_${Date.now()}.jpg`;
    
    // Create reference in Firebase Storage
    const storageRef = ref(imageStorage, `trip-images/${finalFilename}`);
    
    // Upload the blob
    await uploadBytes(storageRef, blob);
    
    // Get download URL
    const downloadURL = await getDownloadURL(storageRef);
    
    return {
      originalUrl: imageUri,
      cloudUrl: downloadURL
    };
  } catch (error) {
    console.error('Error uploading image:', error);
    throw new Error('Errore durante il caricamento dell\'immagine');
  }
};

export const generateFilename = (prefix: string, userId: string): string => {
  const timestamp = Date.now();
  return `${prefix}_${userId}_${timestamp}.jpg`;
};