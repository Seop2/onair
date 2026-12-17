import { TriangleAlert } from "lucide-react";

/**
 * 오류 페이지 컴포넌트
 * @param onRetry 전달하면 "다시 시도" 링크를 노출 (DESIGN.md §14 — 죽은 화면 방지)
 */
export default function Fallback({ onRetry }: { onRetry?: () => void }) {
  return (
    <div className="text-muted-foreground flex flex-col items-center justify-center gap-2 py-6 text-sm">
      <TriangleAlert className="h-6 w-6" />
      <div>불러오지 못했어요. 잠시 후 다시 시도해주세요.</div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="text-mint-deep hover:text-mint-forest font-semibold transition-colors duration-[120ms]"
        >
          다시 시도
        </button>
      )}
    </div>
  );
}
