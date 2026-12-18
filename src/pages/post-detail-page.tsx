import { useDocumentTitle } from "@/hooks/use-document-title";
import CommentEditor from "@/components/comment/comment-edit";
import CommentList from "@/components/comment/comment-list";
import PostItem from "@/components/posts/post-item";
import { usePostByIdData } from "@/hooks/queries/use-posts-byId";
import type { PostgrestError } from "@supabase/supabase-js";
import { Link, Navigate, useParams } from "react-router";

/**
 * 포스트 상세 페이지
 * @returns
 */
export default function PostDetailPage() {
  useDocumentTitle("게시글");
  const params = useParams();
  const postId = Number(params.postId); //url파라미터는 기본적으로 문자열로 추출됨.
  const { error } = usePostByIdData({
    postId,
    type: "DETAIL",
  });

  if (!params.postId || !Number.isInteger(postId)) return <Navigate to={"/"} />;

  //PGRST116: 결과 행 없음 → 삭제됐거나 없는 글
  if ((error as PostgrestError | null)?.code === "PGRST116") {
    return (
      <div className="bg-card flex flex-col items-center gap-4 rounded-lg border px-4 py-12 text-center">
        <p className="text-muted-foreground text-sm break-keep">
          삭제됐거나 존재하지 않는 게시글이에요.
        </p>
        <Link
          to="/"
          className="text-mint-deep hover:text-mint-forest text-sm font-semibold transition-colors duration-[120ms]"
        >
          피드로 돌아가기
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <PostItem postId={postId} type={"DETAIL"} />
      <div className="text-xl font-bold">댓글</div>
      <CommentEditor postId={postId} type={"CREATE"} />
      <CommentList postId={postId} />
    </div>
  );
}
