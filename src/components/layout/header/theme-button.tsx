import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useSetTheme, useTheme } from "@/store/theme";
import type { Theme } from "@/types";
import { PopoverClose } from "@radix-ui/react-popover";
import { CheckIcon, MonitorIcon, MoonIcon, SunIcon } from "lucide-react";

const THEMES: { value: Theme; label: string; Icon: typeof SunIcon }[] = [
  { value: "system", label: "시스템 설정", Icon: MonitorIcon },
  { value: "dark", label: "다크", Icon: MoonIcon },
  { value: "light", label: "라이트", Icon: SunIcon },
];

/**
 * 테마 버튼 컴포넌트 — 트리거 아이콘이 현재 테마를 반영
 * @returns
 */
export default function ThemeButton() {
  const currentTheme = useTheme(); //스토어로 현재 테마 State값 불러옴
  const setTheme = useSetTheme(); //액션 함수 불러옴.
  const CurrentIcon =
    THEMES.find((theme) => theme.value === currentTheme)?.Icon ?? MoonIcon;

  return (
    <Popover>
      <PopoverTrigger
        aria-label="테마 설정"
        className="hover:bg-muted cursor-pointer rounded-full p-2 transition-colors duration-[120ms]"
      >
        <CurrentIcon aria-hidden="true" />
      </PopoverTrigger>
      <PopoverContent className="w-40 p-1">
        {THEMES.map(({ value, label, Icon }) => (
          <PopoverClose key={`theme-button-${value}`} asChild>
            <button
              type="button"
              aria-pressed={currentTheme === value}
              className="hover:bg-muted flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors duration-[120ms]"
              onClick={() => setTheme(value)}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span className="flex-1 text-left">{label}</span>
              {currentTheme === value && <CheckIcon className="h-4 w-4" />}
            </button>
          </PopoverClose>
        ))}
      </PopoverContent>
    </Popover>
  );
}
