import useTogglePostLike from "@/hooks/mutations/posts/use-toggle-likes-posts";
import { useSession } from "@/store/session";
import { HeartIcon } from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router";

/**
 * 좋아요 버튼 컴포넌트
 */
export default function LikePostButton({
  id,
  likeCount,
  isLiked,
}: {
  id: number;
  likeCount: number;
  isLiked: boolean;
}) {
  const session = useSession();
  const navigate = useNavigate();

  const { mutate: togglePostLike, isPending } = useTogglePostLike({
    onError: (error) => {
      toast.error("좋아요 요청에 실패했습니다.", { position: "top-center" });
    },
  });

  const handleLikeClick = () => {
    if (!session) {
      toast("로그인이 필요한 기능이에요.", { position: "top-center" });
      navigate("/sign-in");
      return;
    }
    togglePostLike({
      postId: id,
      userId: session.user.id,
    });
  };

  return (
    <button
      type="button"
      onClick={handleLikeClick}
      disabled={isPending}
      aria-pressed={isLiked}
      aria-label={`좋아요 ${likeCount}개${isLiked ? ", 좋아요 취소" : ""}`}
      className={`flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm transition-colors duration-[120ms] ${
        isLiked
          ? "border-mint/40 bg-mint/10 text-mint"
          : "hover:border-mint/30 hover:bg-mint/5 hover:text-mint"
      }`}
    >
      <HeartIcon
        className={`h-4 w-4 transition-all ${isLiked ? "fill-mint stroke-mint" : ""}`}
      />
      <span>{likeCount}</span>
    </button>
  );
}
