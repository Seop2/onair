// 허용 Origin만 CORS 응답에 반영 (그 외 출처의 브라우저 호출은 차단됨)
// 추가 도메인은 ALLOWED_ORIGINS 시크릿(콤마 구분)으로 지정 가능
const DEFAULT_ALLOWED_ORIGINS = ["https://onair-rosy.vercel.app"];
const ALLOWED_ORIGIN_PATTERNS = [
  /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/, // 로컬 개발
  /^https:\/\/onair-[a-z0-9-]+-lk9050-3204s-projects\.vercel\.app$/, // Vercel 프리뷰
];

function allowedOrigins(): string[] {
  const extra = (Deno.env.get("ALLOWED_ORIGINS") ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
  return [...DEFAULT_ALLOWED_ORIGINS, ...extra];
}

export function corsHeadersFor(req: Request): Record<string, string> {
  const origin = req.headers.get("Origin") ?? "";
  const isAllowed =
    allowedOrigins().includes(origin) ||
    ALLOWED_ORIGIN_PATTERNS.some((pattern) => pattern.test(origin));

  return {
    "Access-Control-Allow-Origin": isAllowed ? origin : DEFAULT_ALLOWED_ORIGINS[0],
    "Access-Control-Allow-Headers":
      "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
    "Access-Control-Max-Age": "86400", // 24시간 동안 OPTIONS 요청 캐싱
    Vary: "Origin",
  };
}

/** 요청 개수(size)를 정수로 만들고 1~max 범위로 제한 */
export function clampSize(value: unknown, fallback: number, max: number): number {
  const n = Math.trunc(Number(value));
  if (!Number.isFinite(n) || n < 1) return fallback;
  return Math.min(n, max);
}
