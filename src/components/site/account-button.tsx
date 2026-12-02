"use client";

import Link from "next/link";
import { useSession } from "@/lib/store/session";
import { initials } from "@/lib/format";

export function AccountButton() {
  const { user, isLoading } = useSession();

  if (isLoading) {
    return <span className="hidden size-10 rounded-xl border border-line bg-white md:block" />;
  }

  return (
    <Link
      href={user ? "/account" : "/login"}
      className="inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-white pl-1.5 pr-3 text-sm font-semibold text-forest transition hover:border-forest/20"
    >
      {user ? (
        <span className="flex size-7 items-center justify-center rounded-lg bg-forest text-[11px] font-bold text-lime">
          {initials(user.name)}
        </span>
      ) : (
        <span className="flex size-7 items-center justify-center rounded-lg bg-cream text-[11px] font-bold text-forest">→</span>
      )}
      <span className="hidden max-w-24 truncate md:block">{user ? user.name.split(" ")[0] : "Sign in"}</span>
    </Link>
  );
}
