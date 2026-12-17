import { BUCKET_NAME } from "@/lib/constants";
import supabase from "@/lib/supabase";

/**
 * 이미지 업로드
 * @param param0
 * @returns
 */
export async function uploadImage({
  file,
  filePath,
}: {
  file: File;
  filePath: string;
}) {
  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(filePath, file);

  if (error) throw error;

  const {
    data: { publicUrl },
  } = supabase.storage.from(BUCKET_NAME).getPublicUrl(data.path);
  return publicUrl;
}

/**
 * 이미지 삭제
 * @param path
 * @returns
 */
export async function deleteImagesInPath(path: string, keep?: string[]) {
  const { data: files, error: fetchFilesError } = await supabase.storage
    .from(BUCKET_NAME)
    .list(path);

  if (fetchFilesError) throw fetchFilesError;
  const targets = (files ?? [])
    .map((file) => `${path}/${file.name}`)
    .filter((filePath) => !keep?.includes(filePath));
  if (targets.length === 0) return;

  const { error: removeError } = await supabase.storage
    .from(BUCKET_NAME)
    .remove(targets);

  if (removeError) throw removeError;
}

export async function uploadFile({
  file,
  filePath,
}: {
  file: File;
  filePath: string;
}) {
  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: false,
    });

  if (error) throw error;
  const {
    data: { publicUrl },
  } = supabase.storage.from(BUCKET_NAME).getPublicUrl(data.path);
  return publicUrl;
}

/**
 * 경로 목록의 파일 삭제 (업로드 실패 시 정리용 — 실패해도 원래 오류를 가리지 않도록 예외를 던지지 않음)
 * @param filePaths
 */
export async function removeFiles(filePaths: string[]) {
  if (filePaths.length === 0) return;
  const { error } = await supabase.storage.from(BUCKET_NAME).remove(filePaths);
  if (error) console.error("업로드 파일 정리 실패", error);
}
