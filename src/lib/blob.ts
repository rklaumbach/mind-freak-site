import { put, list, del } from '@vercel/blob';

const BLOB_READ_WRITE_TOKEN = process.env.BLOB_READ_WRITE_TOKEN;

if (!BLOB_READ_WRITE_TOKEN) {
  console.warn('BLOB_READ_WRITE_TOKEN is not set. Image uploads will not work.');
}

export async function uploadImage(file: File | Buffer, pathname: string): Promise<string> {
  if (!BLOB_READ_WRITE_TOKEN) {
    throw new Error('BLOB_READ_WRITE_TOKEN is not configured');
  }

  const blob = await put(pathname, file, {
    access: 'public',
    token: BLOB_READ_WRITE_TOKEN,
  });

  return blob.url;
}

export async function deleteImage(url: string): Promise<void> {
  if (!BLOB_READ_WRITE_TOKEN) {
    throw new Error('BLOB_READ_WRITE_TOKEN is not configured');
  }

  await del(url, { token: BLOB_READ_WRITE_TOKEN });
}

export async function listImages(prefix?: string) {
  if (!BLOB_READ_WRITE_TOKEN) {
    throw new Error('BLOB_READ_WRITE_TOKEN is not configured');
  }

  return list({ prefix, token: BLOB_READ_WRITE_TOKEN });
}





