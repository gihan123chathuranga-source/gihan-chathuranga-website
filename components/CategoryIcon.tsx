import {
  Plane, Briefcase, Syringe, Package, GraduationCap, Clapperboard, UtensilsCrossed,
  PenTool, HeartPulse, Landmark, Cpu, Newspaper, Brain, FlaskConical, Compass, Folder,
  type LucideIcon,
} from "lucide-react";
import type { IconKey } from "@/lib/category-config";

const icons: Record<IconKey, LucideIcon> = {
  aviation: Plane, business: Briefcase, virus: Syringe, package: Package,
  education: GraduationCap, film: Clapperboard, food: UtensilsCrossed, design: PenTool,
  health: HeartPulse, history: Landmark, tech: Cpu, news: Newspaper,
  psychology: Brain, science: FlaskConical, travel: Compass, folder: Folder,
};

export default function CategoryIcon({ name, size = 22 }: { name: IconKey; size?: number }) {
  const Icon = icons[name] ?? Folder;
  return <Icon size={size} strokeWidth={1.5} aria-hidden="true" />;
}
