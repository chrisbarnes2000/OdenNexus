import * as mammoth from 'mammoth';
import heic2any from 'heic2any';

export interface FileData {
  data: string;
  mimeType: string;
  name: string;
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
      const reader = new FileReader();
      reader.onload = (event) => {
        const fullDataUrl = event.target?.result as string;
        onMultimodalExtracted({
          data: fullDataUrl,
          mimeType: 'image/jpeg',
          name: file.name.replace(/\.(heic|heif)$/i, '.jpg')
        });
      };
      reader.readAsDataURL(blobToUse);
      return;
    } catch (err) {
      console.error('HEIC conversion failed:', err);
      // Fallback to regular load if heic2any fails (though it likely won't display)
    }
  }

  // Handle PDF and Images (Multimodal)
  const reader = new FileReader();
  reader.onload = (event) => {
    const fullDataUrl = event.target?.result as string;
    onMultimodalExtracted({
      data: fullDataUrl,
      mimeType: file.type,
      name: file.name
    });
  };
  reader.readAsDataURL(file);
};
