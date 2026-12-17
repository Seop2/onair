import { togglePostLike } from "@/api/posts";
import { QUERY_KEYS } from "@/lib/constants";
import type { Post, useMutationCallback } from "@/types";
import { useMutation, useQueryClient } from "@tanstack/react-query";

/**
 * 포스트 좋아요
 * @param callbacks
 * @returns
 */
export default function useTogglePostLike(callbacks?: useMutationCallback) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: togglePostLike, //{postId,userId,}
    //낙관적 업데이트
    onMutate: async ({ postId }) => {
      await queryClient.cancelQueries({
        queryKey: QUERY_KEYS.post.byId(postId),
      });
      const prevPost = queryClient.getQueryData<Post>(
        QUERY_KEYS.post.byId(postId),
      );
      queryClient.setQueryData<Post>(QUERY_KEYS.post.byId(postId), (post) => {
        if (!post) throw new Error("포스트가 존재하지 않습니다.");
        return {
          ...post,
          isLiked: !post.isLiked,
          like_count: post.isLiked
            ? Math.max(post.like_count - 1, 0)
            : post.like_count + 1,
        };
      });
      return { prevPost };
    },
    //RPC 결과(true=좋아요됨)가 낙관적 상태와 다르면 서버 기준으로 맞춘다
    onSuccess: (isLikedOnServer, { postId }, context) => {
      const prevPost = context?.prevPost;
      if (prevPost) {
        queryClient.setQueryData<Post>(QUERY_KEYS.post.byId(postId), (post) => {
          if (!post || post.isLiked === isLikedOnServer) return post;
          const delta =
            (isLikedOnServer ? 1 : 0) - (prevPost.isLiked ? 1 : 0);
          return {
            ...post,
            isLiked: isLikedOnServer,
            like_count: Math.max(prevPost.like_count + delta, 0),
          };
        });
      }
      if (callbacks?.onSuccess) callbacks.onSuccess();
    },
    onError: (error, _, context) => {
      if (context && context.prevPost) {
        queryClient.setQueryData(
          QUERY_KEYS.post.byId(context.prevPost.id),
          context.prevPost,
        );
      }
      if (callbacks?.onError) callbacks.onError(error);
    },
  });
}
