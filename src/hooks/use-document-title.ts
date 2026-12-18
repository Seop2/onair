import { useEffect } from "react";

const BASE_TITLE = "OnAir - 치지직 라이브 게시판";

/** 페이지별 브라우저 탭 제목. title이 없으면 기본 제목 */
export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} | OnAir` : BASE_TITLE;
    return () => {
      document.title = BASE_TITLE;
    };
  }, [title]);
}
