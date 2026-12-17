import { Button } from "../ui/button";
import { Textarea } from "../ui/textarea";
import { useEffect, useState } from "react";
import { useCreateComment } from "@/hooks/mutations/comment/use-create-comment";
import { toast } from "sonner";
import { useUpdateComment } from "@/hooks/mutations/comment/use-update-comment";
import { useSession } from "@/store/session";
import { Link } from "react-router";

type CreateMode = {
  type: "CREATE";
  postId: number;
};

type EditMode = {
  type: "EDIT";
  commentId: number;
  initialContent: string;
  onClose: () => void;
};

type ReplyMode = {
  type: "REPLY";
  postId: number;
  parentCommentId: number;
  rootCommentId: number;
  onClose: () => void;
};

type Props = CreateMode | EditMode | ReplyMode; //댓글 추가 | 댓글 수정 | 대댓글

/**
 * 댓글 작성 컴포넌트
 * @param props
 * @returns
 */
export default function CommentEditor(props: Props) {
  const [content, setContent] = useState("");
  const session = useSession();

  const { mutate: createComment, isPending: isCreateCommentPending } =
    useCreateComment({
      onSuccess: () => {
        setContent("");
        if (props.type === "REPLY") props.onClose();
      },
      onError: (error) => {
        toast.error("댓글 추가에 실패했습니다.", {
          position: "top-center",
        });
      },
    });

  const { mutate: updateComment, isPending: isUpdateCommentPending } =
    useUpdateComment({
      onSuccess: () => {
        (props as EditMode).onClose(); //타입 단언
      },
      onError: (error) => {
        toast.error("댓글 수정 실패했습니다.", {
          position: "top-center",
        });
      },
    });

  useEffect(() => {
    if (props.type === "EDIT") {
      setContent(props.initialContent);
    }
  }, []);

  const handleSubmitClick = () => {
    if (content.trim() === "") return;

    if (props.type === "CREATE") {
      //서버에 요청
      createComment({
        postId: props.postId,
        content,
      });
    } else if (props.type === "REPLY") {
      createComment({
        postId: props.postId,
        content,
        parentCommentId: props.parentCommentId,
        rootCommentId: props.rootCommentId,
      });
    } else {
      updateComment({
        id: props.commentId,
        content,
      });
    }
  };

  const isPending = isCreateCommentPending || isUpdateCommentPending;

  //비로그인: 입력창 대신 로그인 유도 (DESIGN.md §10 — 다음 행동을 알려줌)
  if (!session && props.type !== "EDIT") {
    return (
      <div className="bg-card flex items-center justify-between gap-3 rounded-lg border px-4 py-3">
        <p className="text-muted-foreground text-sm">
          로그인하고 댓글을 남겨보세요.
        </p>
        <Link
          to="/sign-in"
          className="bg-foreground/[0.08] hover:bg-foreground/[0.12] flex h-9 shrink-0 items-center rounded-full px-4 text-sm font-semibold transition-colors duration-[120ms]"
        >
          로그인
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <Textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        disabled={isPending}
        placeholder={
          props.type === "REPLY"
            ? "답글을 남겨보세요"
            : "방송 이야기를 댓글로 남겨보세요"
        }
      />
      <div className="flex justify-end gap-2">
        {(props.type === "EDIT" || props.type === "REPLY") && (
          <Button variant={"outline"} onClick={() => props.onClose()}>
            취소
          </Button>
        )}
        <Button disabled={isPending} onClick={handleSubmitClick}>
          작성
        </Button>
      </div>
    </div>
  );
}
