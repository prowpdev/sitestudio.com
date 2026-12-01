import type { PaletteId } from '../types/page';

export interface PaletteTokens {
  id: PaletteId;
  label: string;
  pageBg: string;
  surfaceBg: string;
  subtleBg: string;
  border: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accentBg: string;
  accentText: string;
  accentHover: string;
  accentLink: string;
  isDark: boolean;
}

export const PALETTE_MAP: Record<PaletteId, PaletteTokens> = {
  'alabaster-teal': {
    id: 'alabaster-teal',
    label: 'Alabaster & Clinical Teal',
    pageBg: 'bg-[#F8FAFC]',
    surfaceBg: 'bg-white',
    subtleBg: 'bg-slate-50',
    border: 'border-slate-200',
    textPrimary: 'text-slate-900',
    textSecondary: 'text-slate-600',
    textMuted: 'text-slate-500',
    accentBg: 'bg-[#0F766E]',
    accentText: 'text-white',
    accentHover: 'hover:bg-[#115E59]',
    accentLink: 'text-[#0F766E]',
    isDark: false,
  },
  'obsidian-amber': {
    id: 'obsidian-amber',
    label: 'Obsidian & Hearth Amber',
    pageBg: 'bg-[#0C0B0A]',
    surfaceBg: 'bg-[#161412]',
    subtleBg: 'bg-[#1D1A17]',
    border: 'border-stone-800',
    textPrimary: 'text-stone-100',
    textSecondary: 'text-stone-300',
    textMuted: 'text-stone-400',
    accentBg: 'bg-[#D97706]',
    accentText: 'text-stone-950',
    accentHover: 'hover:bg-[#F59E0B]',
    accentLink: 'text-[#F59E0B]',
    isDark: true,
  },
  'stone-cobalt': {
    id: 'stone-cobalt',
    label: 'Stone & Architectural Cobalt',
    pageBg: 'bg-[#F5F5F4]',
    surfaceBg: 'bg-white',
    subtleBg: 'bg-stone-100',
    border: 'border-stone-200',
    textPrimary: 'text-stone-900',
    textSecondary: 'text-stone-600',
    textMuted: 'text-stone-500',
    accentBg: 'bg-[#1E3A8A]',
    accentText: 'text-white',
    accentHover: 'hover:bg-[#1E40AF]',
    accentLink: 'text-[#1E3A8A]',
    isDark: false,
  },
  'limestone-lagoon': {
    id: 'limestone-lagoon',
    label: 'Limestone & Lagoon',
    pageBg: 'bg-[#FAF8F5]',
    surfaceBg: 'bg-white',
    subtleBg: 'bg-[#F1EFEA]',
    border: 'border-stone-200',
    textPrimary: 'text-[#162122]',
    textSecondary: 'text-[#435254]',
    textMuted: 'text-[#647375]',
    accentBg: 'bg-[#0E7490]',
    accentText: 'text-white',
    accentHover: 'hover:bg-[#155E75]',
    accentLink: 'text-[#0E7490]',
    isDark: false,
  },
  'ivory-pine': {
    id: 'ivory-pine',
    label: 'Ivory & Botanical Pine',
    pageBg: 'bg-[#FBFBF9]',
    surfaceBg: 'bg-white',
    subtleBg: 'bg-[#F2F3EE]',
    border: 'border-stone-200',
    textPrimary: 'text-[#1A241E]',
    textSecondary: 'text-[#47544C]',
    textMuted: 'text-[#66736B]',
    accentBg: 'bg-[#14532D]',
    accentText: 'text-white',
    accentHover: 'hover:bg-[#166534]',
    accentLink: 'text-[#14532D]',
    isDark: false,
  },
};

export function sanitizeMediaUrl(raw?: string): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }
  if (trimmed.startsWith('./') && !trimmed.includes('..')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return '';
  }
  return '';
}

export function getSafeVideoEmbedUrl(raw?: string): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol !== 'https:') return null;
    const host = parsed.hostname.toLowerCase();

    if (host === 'www.youtube.com' || host === 'youtube.com') {
      if (parsed.pathname.startsWith('/embed/')) {
        const id = parsed.pathname.split('/embed/')[1]?.split('/')[0];
        return id && /^[a-zA-Z0-9_-]{6,20}$/.test(id)
          ? `https://www.youtube.com/embed/${id}`
          : null;
      }
      const v = parsed.searchParams.get('v');
      return v && /^[a-zA-Z0-9_-]{6,20}$/.test(v)
        ? `https://www.youtube.com/embed/${v}`
        : null;
    }

    if (host === 'youtu.be') {
      const id = parsed.pathname.slice(1).split('/')[0];
      return id && /^[a-zA-Z0-9_-]{6,20}$/.test(id)
        ? `https://www.youtube.com/embed/${id}`
        : null;
    }

    if (host === 'player.vimeo.com' || host === 'vimeo.com') {
      const segments = parsed.pathname.split('/').filter(Boolean);
      const id = segments[segments.length - 1];
      return id && /^\d{5,15}$/.test(id)
        ? `https://player.vimeo.com/video/${id}`
        : null;
    }

    return null;
  } catch {
    return null;
  }
}
