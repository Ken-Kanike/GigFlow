import { AppError } from '@/core/errors/app-error';

const UNREADABLE = new AppError('ai/recording', "We couldn't read the recording. Try again.");

export interface RecordingData {
  mimeType: string;
  base64: string;
}

/** `XMLHttpRequest` reads `file:` addresses on phones and `blob:` addresses on web. */
function readBlob(uri: string): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.onload = () => resolve(request.response);
    request.onerror = () => reject(UNREADABLE);
    request.responseType = 'blob';
    request.open('GET', uri);
    request.send();
  });
}

function toBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = typeof reader.result === 'string' ? reader.result.split(',')[1] : undefined;
      if (base64) resolve(base64);
      else reject(UNREADABLE);
    };
    reader.onerror = () => reject(UNREADABLE);
    reader.readAsDataURL(blob);
  });
}

export async function readRecording(uri: string): Promise<RecordingData> {
  const blob = await readBlob(uri);
  // Browsers record WebM or Ogg. Phones and Safari record MPEG-4.
  const type = blob.type.split(';')[0];
  return {
    mimeType: type === 'audio/webm' || type === 'audio/ogg' ? type : 'audio/mp4',
    base64: await toBase64(blob),
  };
}
