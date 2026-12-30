"use client";

import { useTheme } from "next-themes";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@/components/ui";
import { THEMES } from "@/lib/themes";
import { cn } from "@/lib/utils";
import { WINDOWS, type WindowId } from "@/lib/windows";

function ThemeMenu() {
  const { theme, setTheme } = useTheme();
  return (
    <Popover>
      <PopoverTrigger className="h-full px-4 hover:bg-select hover:text-select-ink data-[state=open]:bg-select data-[state=open]:text-select-ink">
        Colours
      </PopoverTrigger>
      <PopoverContent align="end" className="w-44">
        {THEMES.map((option) => (
          <PopoverClose
            key={option.id}
            aria-pressed={theme === option.id}
            onClick={() => setTheme(option.id)}
            className="block w-full px-3 py-1.5 text-left hover:bg-select hover:text-select-ink"
          >
            <span aria-hidden="true">{theme === option.id ? "(•) " : "( ) "}</span>
            {option.label}
          </PopoverClose>
        ))}
      </PopoverContent>
    </Popover>
  );
}

export function MenuBar({ name, current }: { name: string; current?: WindowId }) {
  return (
    <header className="flex h-11 shrink-0 items-stretch bg-bar text-bar-ink lg:h-9">
      <a href="#readme" className="flex items-center px-4 font-bold hover:bg-select hover:text-select-ink">
        {name}
      </a>
      <nav aria-label="Windows" className="hidden items-stretch lg:flex">
        {WINDOWS.map((item, index) => {
          const active = item.id === current;
          return (
            <a
              key={item.id}
              href={`#${item.id}`}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group flex items-center gap-1.5 px-3 hover:bg-select hover:text-select-ink",
                active && "bg-win text-ink",
              )}
            >
              <span className={cn("group-hover:text-select-ink", active ? "text-key" : "text-bar-hot")} aria-hidden="true">
                {index + 1}
              </span>
              {item.label}
            </a>
          );
        })}
      </nav>
      <div className="ml-auto">
        <ThemeMenu />
      </div>
    </header>
  );
}
