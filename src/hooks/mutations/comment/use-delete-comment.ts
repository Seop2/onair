import { deleteComment } from "@/api/comment";
import { QUERY_KEYS } from "@/lib/constants";
import type { Comment, useMutationCallback } from "@/types";
import { useMutation, useQueryClient } from "@tanstack/react-query";

/**
 * 댓글 삭제
 * @param callBacks
 * @returns
 */
export function useDeleteComment(callBacks?: useMutationCallback) {
  const queryclient = useQueryClient();

  return useMutation({
    mutationFn: deleteComment,
    onSuccess: (deletedComment) => {
      if (callBacks?.onSuccess) callBacks.onSuccess();

      queryclient.setQueryData<Comment[]>(
        QUERY_KEYS.comment.post(deletedComment.post_id),
        (comments) => {
          if (!comments)
            throw Error("댓글이 캐시 데이터에 보관되어 있지 않습니다.");
          //DB에서 parent/root FK가 cascade로 지워지므로 하위 댓글도 함께 제거
          const removed = new Set<number>([deletedComment.id]);
          let changed = true;
          while (changed) {
            changed = false;
            for (const comment of comments) {
              if (removed.has(comment.id)) continue;
              if (
                (comment.parent_comment_id !== null &&
                  removed.has(comment.parent_comment_id)) ||
                (comment.root_comment_id !== null &&
                  removed.has(comment.root_comment_id))
              ) {
                removed.add(comment.id);
                changed = true;
              }
            }
          }
          return comments.filter((comment) => !removed.has(comment.id));
        },
      );
      queryclient.invalidateQueries({
        queryKey: QUERY_KEYS.comment.count(deletedComment.post_id),
      });
    },

    onError: (error) => {
      if (callBacks?.onError) callBacks.onError(error);
    },
  });
}
