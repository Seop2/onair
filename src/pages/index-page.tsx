import { useState } from "react";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { ExternalLink, X } from "lucide-react";
import { useSearchParams } from "react-router";
import PostFeed from "../components/posts/post-feed";
import StreamerFilter from "@/components/posts/streamer-filter";
import LiveStreamersSidebar from "@/components/live-streamers-sidebar";
import LiveTopBar from "@/components/live-top-bar";
import { useTopLiveStreamers } from "@/hooks/queries/use-top-live-streamers";
import defaultAvatar from "@/assets/default-avatar.png";

interface SelectedChannel {
  channelId: string;
  channelName: string;
  channelImageUrl: string | null;
}

const TABS = [
  { id: "latest", label: "최신" },
  { id: "popular", label: "인기" },
] as const;

type TabId = (typeof TABS)[number]["id"];

function ChannelBanner({
  channel,
  onClear,
}: {
  channel: SelectedChannel;
  onClear: () => void;
}) {
  const { data: streamers } = useTopLiveStreamers();
  const live = streamers?.find((s) => s.channelId === channel.channelId);

  return (
    <div className="bg-card relative overflow-hidden rounded-lg border">
      {live?.liveThumbnailUrl && (
        <>
          <img
            src={live.liveThumbnailUrl}
            className="absolute inset-0 h-full w-full object-cover opacity-10"
            alt=""
          />
          <div className="from-card via-card/80 absolute inset-0 bg-gradient-to-r to-transparent" />
        </>
      )}
      <div className="relative flex items-center gap-4 px-4 py-3">
        <img
          src={channel.channelImageUrl ?? defaultAvatar}
          className={`h-10 w-10 shrink-0 rounded-full object-cover ${live ? "ring-mint/40 ring-2" : ""}`}
          alt={channel.channelName}
        />
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-center gap-2">
            <span className="truncate text-sm font-bold">
              {channel.channelName}
            </span>
            {live && (
              <span className="bg-live shrink-0 rounded px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                LIVE
              </span>
            )}
          </div>
          {live?.liveTitle && (
            <p className="text-muted-foreground truncate text-xs">
              {live.liveTitle}
            </p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-3">
          {live && (
            <div className="hidden text-right sm:block">
              <div className="text-sm font-bold tabular-nums">
                {live.concurrentUserCount.toLocaleString()}명
              </div>
              <div className="text-muted-foreground text-[10px]">시청 중</div>
            </div>
          )}
          {live && (
            <a
              href={`https://chzzk.naver.com/live/${channel.channelId}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="방송 보기"
              className="border-mint/20 bg-mint/10 text-mint hover:bg-mint/20 flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors"
            >
              <span className="hidden sm:inline">방송 보기</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
          <button
            onClick={onClear}
            aria-label="선택 해제"
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function IndexPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { data: liveStreamers } = useTopLiveStreamers();
  //채널 이미지는 URL에 넣지 않고 선택 시점에 기억해 둔다 (없으면 라이브 목록 이미지 사용)
  const [channelImages, setChannelImages] = useState<
    Record<string, string | null>
  >({});
  const [filterKey, setFilterKey] = useState(0);

  const activeTab: TabId =
    searchParams.get("sort") === "like_count" ? "popular" : "latest";
  const sortBy: "created_at" | "like_count" =
    activeTab === "popular" ? "like_count" : "created_at";

  //채널 필터는 URL(?channel=&channelName=)에 담아 공유·뒤로가기 지원
  const channelId = searchParams.get("channel");
  const selectedChannel: SelectedChannel | null = channelId
    ? {
        channelId,
        channelName: searchParams.get("channelName") ?? "",
        channelImageUrl:
          channelImages[channelId] ??
          liveStreamers?.find((s) => s.channelId === channelId)
            ?.channelImageUrl ??
          null,
      }
    : null;

  useDocumentTitle(
    selectedChannel?.channelName
      ? `${selectedChannel.channelName} 이야기`
      : activeTab === "popular"
        ? "인기 게시글"
        : undefined,
  );

  function updateParams(mutate: (params: URLSearchParams) => void) {
    const next = new URLSearchParams(searchParams);
    mutate(next);
    setSearchParams(next);
  }

  function handleTabChange(tab: TabId) {
    updateParams((params) => {
      if (tab === "popular") params.set("sort", "like_count");
      else params.delete("sort");
    });
  }

  function handleSelectChannel(
    channelId: string,
    channelName: string,
    channelImageUrl: string | null,
  ) {
    setChannelImages((prev) => ({ ...prev, [channelId]: channelImageUrl }));
    updateParams((params) => {
      params.set("channel", channelId);
      params.set("channelName", channelName);
    });
    setFilterKey((k) => k + 1);
  }

  function handleClearChannel() {
    updateParams((params) => {
      params.delete("channel");
      params.delete("channelName");
    });
    setFilterKey((k) => k + 1);
  }

  return (
    <div className="flex gap-8">
      {/* 메인 피드 */}
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        {/* 상단 라이브 바 (모든 화면 크기) */}
        <LiveTopBar
          selectedChannelId={selectedChannel?.channelId}
          onSelect={handleSelectChannel}
        />

        {/* 선택된 채널 배너 */}
        {selectedChannel && (
          <ChannelBanner
            channel={selectedChannel}
            onClear={handleClearChannel}
          />
        )}

        {/* 스트리머 필터 */}
        <StreamerFilter
          key={filterKey}
          onSelect={(channel) => {
            if (channel) {
              handleSelectChannel(
                channel.channelId,
                channel.channelName,
                channel.channelImageUrl,
              );
            } else {
              handleClearChannel();
            }
          }}
        />

        {/* 카테고리 탭 */}
        <div className="flex gap-0 border-b">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`-mb-px border-b-2 px-5 py-2.5 text-sm font-semibold transition-colors ${
                activeTab === tab.id
                  ? "border-mint text-mint"
                  : "text-muted-foreground hover:text-foreground border-transparent"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <PostFeed sortBy={sortBy} channelId={selectedChannel?.channelId} />
      </div>

      {/* 우측 사이드바 */}
      <div className="hidden lg:block">
        <LiveStreamersSidebar onSelectChannel={handleSelectChannel} />
      </div>
    </div>
  );
}
