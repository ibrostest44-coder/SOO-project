"use client";

import clsx from "clsx";
import { Heart } from "lucide-react";
import { useFavorites } from "@/lib/store/favorites";
import { useToast } from "@/lib/store/toast";

export function FavoriteButton({
  kind,
  id,
  name,
  variant = "overlay",
  className,
}: {
  kind: "store" | "product";
  id: string;
  name: string;
  variant?: "overlay" | "inline";
  className?: string;
}) {
  const { isStoreFavorite, isProductFavorite, toggleStore, toggleProduct } = useFavorites();
  const { toast } = useToast();
  const active = kind === "store" ? isStoreFavorite(id) : isProductFavorite(id);

  const toggle = () => {
    const added = kind === "store" ? toggleStore(id) : toggleProduct(id);
    toast({
      title: added ? `${name} saved` : `${name} removed`,
      description: added ? "Find it under Favourites." : undefined,
      tone: added ? "success" : "info",
    });
  };

  return (
    <button
      type="button"
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        toggle();
      }}
      aria-pressed={active}
      aria-label={active ? `Remove ${name} from favourites` : `Save ${name} to favourites`}
      className={clsx(
        "inline-flex items-center justify-center transition",
        variant === "overlay"
          ? "size-9 rounded-xl bg-white/95 text-forest shadow-soft backdrop-blur hover:bg-white"
          : "h-11 gap-2 rounded-xl border border-line bg-white px-4 text-[12.5px] font-semibold text-forest hover:border-forest/25",
        className,
      )}
    >
      <Heart
        className={clsx("size-4 transition-transform", active && "scale-110 fill-red-500 text-red-500")}
        strokeWidth={active ? 2 : 1.8}
      />
      {variant === "inline" ? <span>{active ? "Saved" : "Save"}</span> : null}
    </button>
  );
}
