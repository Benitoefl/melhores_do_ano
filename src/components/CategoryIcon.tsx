import {
  Award,
  ChefHat,
  Dumbbell,
  Handshake,
  Heart,
  Medal,
  MessageCircle,
  Moon,
  PiggyBank,
  Smile,
  Sparkles,
  Wine,
} from 'lucide-react';

const ICON_MAP = {
  MessageCircle,
  Dumbbell,
  Sparkles,
  Smile,
  ChefHat,
  Moon,
  PiggyBank,
  Heart,
  Handshake,
  Wine,
  Medal,
};

export function CategoryIcon({
  name,
  className = 'w-6 h-6',
}: {
  name: string;
  className?: string;
}) {
  const Icon = ICON_MAP[name as keyof typeof ICON_MAP] ?? Award;
  return <Icon className={className} />;
}
