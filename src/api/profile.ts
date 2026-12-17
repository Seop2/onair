import supabase from "@/lib/supabase";
import { getRandomNickname } from "@/lib/utils";
import { deleteImagesInPath, removeFiles, uploadImage } from "./image";

/**
 * 프로필 조회
 * @param userId
 * @returns
 */
export async function fetchProfile(userId: string) {
  const { data, error } = await supabase
    .from("profile")
    .select("*")
    .eq("id", userId)
    .single();

  if (error) throw error;
  return data;
}

/**
 * 프로필 생성
 * @param userId
 * @returns
 */
export async function createProfile(userId: string) {
  const { data, error } = await supabase
    .from("profile")
    .insert({
      id: userId,
      nickname: getRandomNickname(),
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

/**
 * 프로필 수정 요청
 */
export async function updateProfile({
  userId,
  nickname,
  bio,
  avatarImageFile,
}: {
  userId: string;
  nickname?: string;
  bio?: string;
  avatarImageFile?: File;
}) {
  //1. 새로운 아바타 이미지 업로드 (기존 이미지는 갱신 성공 후 삭제)
  let newAvatarImageUrl;
  let newAvatarPath: string | undefined;
  if (avatarImageFile) {
    const fileExtension = avatarImageFile.name.split(".").pop() || "webp";
    newAvatarPath = `${userId}/avatar/${new Date().getTime()}- ${crypto.randomUUID()}.${fileExtension}`;

    newAvatarImageUrl = await uploadImage({
      file: avatarImageFile,
      filePath: newAvatarPath,
    });
  }

  //2. 프로필 테이블 업데이트
  const { data, error } = await supabase
    .from("profile")
    .update({ nickname, bio, avatar: newAvatarImageUrl })
    .eq("id", userId)
    .select()
    .single();

  if (error) {
    //갱신 실패 시 방금 올린 이미지만 정리하고 기존 아바타는 유지
    if (newAvatarPath) await removeFiles([newAvatarPath]);
    throw error;
  }

  //3. 기존 아바타 이미지 삭제 (새 이미지는 남김). 실패해도 프로필 수정은 성공으로 본다
  if (newAvatarPath) {
    await deleteImagesInPath(`${userId}/avatar`, [newAvatarPath]).catch(
      (cleanupError) => console.error("기존 아바타 정리 실패", cleanupError),
    );
  }

  return data;
}
