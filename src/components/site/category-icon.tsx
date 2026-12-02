import {
  Apple,
  ChefHat,
  CupSoda,
  Droplets,
  EggFried,
  IceCreamBowl,
  Sandwich,
  Shirt,
  ShoppingBasket,
  Smartphone,
  Sparkles,
  UtensilsCrossed,
  Watch,
  type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  Apple,
  ChefHat,
  CupSoda,
  Droplets,
  EggFried,
  IceCreamBowl,
  Sandwich,
  Shirt,
  ShoppingBasket,
  Smartphone,
  Sparkles,
  UtensilsCrossed,
  Watch,
};

export function CategoryIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICONS[name] ?? UtensilsCrossed;
  return <Icon className={className} strokeWidth={1.7} />;
}
