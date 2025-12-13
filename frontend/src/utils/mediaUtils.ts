/**
 * Utility functions for parsing and displaying media files from the database.
 */

export interface MediaFile {
  src: string;
  mimeType: string;
  filename?: string;
}

/**
 * Parse media files from the stored JSON string in media_files field.
 * Returns arrays of images and videos separately.
 */
export const parseMediaFiles = (mediaFilesJson: string | null | undefined): {
  images: MediaFile[];
  videos: MediaFile[];
} => {
  const images: MediaFile[] = [];
  const videos: MediaFile[] = [];

  if (!mediaFilesJson) {
    return { images, videos };
  }

  try {
    const mediaData = JSON.parse(mediaFilesJson);
    if (Array.isArray(mediaData) && mediaData.length > 0) {
      // Check if it's the new format with objects containing data, mime_type, filename
      if (mediaData[0] && typeof mediaData[0] === 'object' && 'data' in mediaData[0]) {
        mediaData.forEach((media: any) => {
          if (media.data && media.mime_type) {
            const src = `data:${media.mime_type};base64,${media.data}`;
            const mediaFile: MediaFile = {
              src,
              mimeType: media.mime_type,
              filename: media.filename || (media.mime_type.startsWith('image/') ? 'image.jpg' : 'video.mp4'),
            };

            if (media.mime_type.startsWith('image/')) {
              images.push(mediaFile);
            } else if (media.mime_type.startsWith('video/')) {
              videos.push(mediaFile);
            }
          }
        });
      }
      // Old format: array of strings (file paths) - can't display these
    }
  } catch (error) {
    // If parsing fails, it might be a string (old format) or invalid JSON
    console.error('Failed to parse media files:', error);
  }

  return { images, videos };
};


