import supabase from './supabase';

// Upload a file to a bucket. Returns the public URL if the bucket is public.
export async function uploadFile(
  bucket: string,
  path: string,
  file: Blob | File,
  options: { upsert?: boolean } = {},
) {
  const { data, error } = await supabase.storage.from(bucket).upload(path, file, options);
  if (error) throw error;
  return data;
}

// Generate a signed download URL for a file.
export async function getSignedUrl(bucket: string, path: string, expiresIn = 60 * 60) {
  const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path, expiresIn);
  if (error) throw error;
  return data.signedUrl;
}