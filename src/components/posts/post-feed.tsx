import Fallback from "../fallback";
import Loader from "../loader";
import PostItem from "./post-item";
import { useInView } from "react-intersection-observer";
import { useEffect, useRef } from "react";
import { useInfinitePostData } from "@/hooks/queries/use-infinite-post";
import { toast } from "sonner";
import ScrollAnimation from "../scroll-animation";
import { useNavigate } from "react-router";
import { useOpenCreatePostModal } from "@/store/post-editor-modal";
import { useSession } from "@/store/session";

type EmptyVariant = "feed" | "channel" | "profile";

const EMPTY_MESSAGE: Record<EmptyVariant, string> = {
  feed: "아직 게시글이 없어요. 첫 번째로 이야기를 시작해볼까요?",
  channel: "이 채널 이야기는 아직 없어요. 첫 번째로 이야기를 시작해볼까요?",
  profile: "아직 작성한 게시글이 없어요.",
};

/** 게시글이 없을 때의 빈 상태 (DESIGN.md §14 — 카드 배경, 뮤트 텍스트, 민트 CTA) */
function PostFeedEmpty({ variant }: { variant: EmptyVariant }) {
  const session = useSession();
  const navigate = useNavigate();
  const openCreatePostModal = useOpenCreatePostModal();

  const handleCreate = () => {
    if (!session) {
      navigate("/sign-in");
      return;
    }
    openCreatePostModal();
  };

  return (
    <div className="bg-card flex flex-col items-center gap-4 rounded-lg border px-4 py-12 text-center">
      <p className="text-muted-foreground text-sm break-keep text-balance">
        {EMPTY_MESSAGE[variant]}
      </p>
      {variant !== "profile" && (
        <button
          type="button"
          onClick={handleCreate}
          className="bg-mint h-9 rounded-full px-4 text-sm font-semibold text-black transition-opacity duration-[120ms] hover:opacity-90"
        >
          첫 게시글 작성하기
        </button>
      )}
    </div>
  );
}

/**
 * 포스트 피드 컴포넌트
 * @param param0
 * @returns
 */
export default function PostFeed({
  authorId,
  sortBy = "created_at",
  channelId,
}: {
  authorId?: string;
  sortBy?: "created_at" | "like_count";
  channelId?: string;
}) {
  const {
    data,
    error,
    isPending,
    fetchNextPage,
    isFetchingNextPage,
    hasNextPage,
    refetch,
  } = useInfinitePostData(authorId, sortBy, channelId);
  const { ref, inView } = useInView();
  const endToastShownRef = useRef(false);
  useEffect(() => {
    if (!inView) return;

    if (hasNextPage) {
      endToastShownRef.current = false;
      fetchNextPage(); //다음 페이지 요청
      return;
    }
    //마지막 페이지에 한번만 toast띠움
    if (!endToastShownRef.current) {
      toast("마지막 게시글 입니다!");
      endToastShownRef.current = true;
    }
  }, [inView, hasNextPage, fetchNextPage]);

  if (error) return <Fallback onRetry={() => refetch()} />;
  if (isPending) return <Loader />;

  const isEmpty = data.pages.every((page) => page.length === 0);
  if (isEmpty) {
    return (
      <PostFeedEmpty
        variant={authorId ? "profile" : channelId ? "channel" : "feed"}
      />
    );
  }

  return (
    <div className="flex flex-col rounded-lg border bg-card px-4">
      {data.pages.map((page) =>
        page.map((postId) => (
          <ScrollAnimation key={postId}>
            <PostItem postId={postId} type={"FEED"} />
          </ScrollAnimation>
        )),
      )}
      {/* 다음 페이지를 불러오는 중인지 판별 isFetchingNextPage*/}
      {isFetchingNextPage && <Loader />}
      {/*무한스크롤 감지하는 ref (intersection observer)*/}
      <div ref={ref}></div>
    </div>
  );
}
