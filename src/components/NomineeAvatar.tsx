import { useState } from 'react';

interface NomineeAvatarProps {
  name: string;
  selected?: boolean;
  size?: 'sm' | 'md';
}

export function getNomineePhotoUrl(name: string): string {
  const slug = name
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '-');
  return `/participantes/${slug}.png`;
}

function getInitials(name: string): string {
  return name.trim().slice(0, 2).toUpperCase();
}

export function NomineeAvatar({
  name,
  selected = false,
  size = 'md',
}: NomineeAvatarProps) {
  const [failed, setFailed] = useState(false);

  const sizeClass = size === 'sm' ? 'w-9 h-9 text-[11px]' : 'w-11 h-11 text-xs';
  const ringClass = selected
    ? 'ring-2 ring-[#e7c454] ring-offset-1 ring-offset-[#1a140c]'
    : 'border border-[#d4af37]/25';

  if (!failed) {
    return (
      <img
        src={getNomineePhotoUrl(name)}
        alt={name}
        loading="lazy"
        onError={() => setFailed(true)}
        className={`${sizeClass} rounded-full object-cover shrink-0 bg-[#231c15] ${ringClass}`}
      />
    );
  }

  return (
    <span
      className={`${sizeClass} rounded-full flex items-center justify-center font-bold shrink-0 transition-colors ${
        selected
          ? 'gold-gradient text-[#171209]'
          : 'bg-[#231c15] text-[#d9c7a3] border border-[#d4af37]/20'
      }`}
    >
      {getInitials(name)}
    </span>
  );
}
