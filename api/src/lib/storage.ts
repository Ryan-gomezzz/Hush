import { Storage } from '@google-cloud/storage';

const bucketName = process.env.STORAGE_BUCKET_NAME || 'soyl-cosmetics-media';

let storage: Storage | null = null;

export function getStorage(): Storage {
  if (!storage) {
    storage = new Storage();
  }
  return storage;
}

export async function uploadFile(
  filePath: string,
  destination: string,
  contentType?: string
): Promise<string> {
  const storage = getStorage();
  const bucket = storage.bucket(bucketName);

  await bucket.upload(filePath, {
    destination,
    metadata: {
      contentType,
    },
  });

  return `https://storage.googleapis.com/${bucketName}/${destination}`;
}

export async function getSignedUrl(fileName: string, expiresInMinutes: number = 60): Promise<string> {
  const storage = getStorage();
  const bucket = storage.bucket(bucketName);
  const file = bucket.file(fileName);

  const [url] = await file.getSignedUrl({
    action: 'read',
    expires: Date.now() + expiresInMinutes * 60 * 1000,
  });

  return url;
}

export async function deleteFile(fileName: string): Promise<void> {
  const storage = getStorage();
  const bucket = storage.bucket(bucketName);
  const file = bucket.file(fileName);
  await file.delete();
}

