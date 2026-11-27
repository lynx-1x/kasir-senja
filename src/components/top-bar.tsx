"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BagIcon,
  HistoryIcon,
  LogoMark,
  LogOutIcon,
} from "@/components/icons";
import { useNow } from "@/lib/use-now";

const links = [
  { href: "/kasir", label: "Kasir", icon: BagIcon },
  { href: "/riwayat", label: "Riwayat", icon: HistoryIcon },
] as const;

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  weekday: "long",
  day: "numeric",
  month: "long",
});

const timeFormatter = new Intl.DateTimeFormat("id-ID", {
  hour: "2-digit",
  minute: "2-digit",
});

export function TopBar({ username }: { username: string }) {
  const pathname = usePathname();
  const now = useNow();

  const dateLabel = now ? dateFormatter.format(now) : "—";
  const timeLabel = now ? timeFormatter.format(now) : "--:--";

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-3 px-4 sm:px-6 lg:px-8">
        <Link
          href="/kasir"
          className="flex items-center gap-2.5 rounded-xl py-1 pr-1"
          aria-label="KasirKu, ke halaman kasir"
        >
          <LogoMark />
          <span className="font-display text-lg font-extrabold tracking-tight">
            KasirKu
          </span>
        </Link>

        <nav
          className="ml-3 hidden items-center gap-1 md:flex"
          aria-label="Navigasi utama"
        >
          {links.map((link) => {
            const active = pathname === link.href;
            const Icon = link.icon;

            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition ${
                  active
                    ? "bg-cobalt text-white shadow-sm"
                    : "text-ink-soft hover:bg-white hover:text-ink"
                }`}
              >
                <Icon className="h-4 w-4" />
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <div className="hidden text-right xl:block">
            <p className="text-[11px] text-ink-soft">{dateLabel}</p>
            <p className="tabular font-mono text-sm font-semibold">{timeLabel}</p>
          </div>

          <div className="hidden h-8 w-px bg-line xl:block" />

          <div className="hidden items-center gap-2 sm:flex">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-cobalt text-sm font-bold text-white">
              {username.slice(0, 1).toUpperCase()}
            </span>
            <div className="hidden leading-tight lg:block">
              <p className="text-sm font-semibold">{username}</p>
              <p className="text-[11px] text-ink-soft">Kasir</p>
            </div>
          </div>

          <form action="/api/logout" method="post">
            <button
              type="submit"
              aria-label="Keluar dari akun"
              title="Keluar"
              className="grid h-9 w-9 place-items-center rounded-full border border-line bg-white text-ink-soft transition hover:border-coral/40 hover:text-coral"
            >
              <LogOutIcon className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>

      <nav
        className="flex gap-1 overflow-x-auto border-t border-line/70 px-4 py-2 md:hidden"
        aria-label="Navigasi utama"
      >
        {links.map((link) => {
          const active = pathname === link.href;
          const Icon = link.icon;

          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
                active
                  ? "bg-cobalt text-white"
                  : "text-ink-soft hover:bg-white hover:text-ink"
              }`}
            >
              <Icon className="h-4 w-4" />
              {link.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
