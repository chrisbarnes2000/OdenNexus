import * as mammoth from 'mammoth';
import heic2any from 'heic2any';

export interface FileData {
  data: string; // Base64 fallback/preview
  blob?: Blob | File; // Primary binary data
  mimeType: string;
  name: string;
  size?: number;
}

export const extractTextFromFile = async (
  file: File,
  onTextExtracted: (text: string) => void,
  onMultimodalExtracted: (fileData: FileData) => void,
  onError: (message: string) => void
) => {
  const extension = file.name.split('.').pop()?.toLowerCase();
  
  // Handle Text-based files
  if (['txt', 'md', 'csv'].includes(extension || '')) {
    const reader = new FileReader();
    reader.onload = (event) => {
      onTextExtracted(event.target?.result as string);
    };
    reader.readAsText(file);
    return;
  }

  // Handle DOCX
  if (extension === 'docx') {
    const reader = new FileReader();
    reader.onload = async (event) => {
      const arrayBuffer = event.target?.result as ArrayBuffer;
      try {
        const result = await mammoth.extractRawText({ arrayBuffer });
        onTextExtracted(result.value);
      } catch (err) {
        console.error('DOCX extraction failed:', err);
        onError('Failed to extract text from DOCX.');
      }
    };
    reader.readAsArrayBuffer(file);
    return;
  }

  // Handle HEIC/HEIF
  if (['heic', 'heif'].includes(extension || '') || file.type === 'image/heic' || file.type === 'image/heif') {
    try {
      const convertedBlob = await (heic2any as any)({
        blob: file,
        toType: "image/jpeg",
        quality: 0.8
      });
      
      const blobToUse = Array.isArray(convertedBlob) ? convertedBlob[0] : convertedBlob;
      
      // Still generate a small preview as data URL if needed, but primarily use blob
      const previewReader = new FileReader();
      previewReader.onload = (event) => {
        onMultimodalExtracted({
          data: event.target?.result as string,
          blob: blobToUse,
          mimeType: 'image/jpeg',
          name: file.name.replace(/\.(heic|heif)$/i, '.jpg'),
          size: blobToUse.size
        });
      };
      previewReader.readAsDataURL(blobToUse);
      return;
    } catch (err) {
      console.error('HEIC conversion failed:', err);
    }
  }

  // Handle PDF and Images (Multimodal)
  // For PDFs and IMGs, we store the original file blob
  if (file.type.startsWith('image/') || file.type === 'application/pdf') {
    const reader = new FileReader();
    reader.onload = (event) => {
      onMultimodalExtracted({
        data: event.target?.result as string,
        blob: file,
        mimeType: file.type,
        name: file.name,
        size: file.size
      });
    };
    // We still read as DataURL for the "preview" in the UI
    reader.readAsDataURL(file);
  } else {
    // Other file types fallback to text extraction if possible
    const reader = new FileReader();
    reader.onload = (event) => {
      onTextExtracted(event.target?.result as string);
    };
    reader.readAsText(file);
  }
};
