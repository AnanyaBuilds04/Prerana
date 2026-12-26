import { MatchBand } from '../types';

export function getBandStyles(band: MatchBand): {
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  ringColor: string;
  ringTrack: string;
} {
  switch (band) {
    case 'Excellent Match':
      return {
        badgeBg: 'bg-sage/15',
        badgeText: 'text-sage-dark font-medium',
        badgeBorder: 'border-sage/30',
        ringColor: '#5E8C6A',
        ringTrack: '#EAF3ED',
      };
    case 'Strong Match':
      return {
        badgeBg: 'bg-warm-brown/15',
        badgeText: 'text-warm-brown font-medium',
        badgeBorder: 'border-warm-brown/30',
        ringColor: '#8B6B4A',
        ringTrack: '#F5ECE3',
      };
    case 'Good Match':
      return {
        badgeBg: 'bg-amber-status/15',
        badgeText: 'text-amber-status-dark font-medium',
        badgeBorder: 'border-amber-status/30',
        ringColor: '#C9892B',
        ringTrack: '#FDF4E7',
      };
    case 'Low Match':
    default:
      return {
        badgeBg: 'bg-sand/30',
        badgeText: 'text-muted-brown font-medium',
        badgeBorder: 'border-sand',
        ringColor: '#9B8B7A',
        ringTrack: '#F4ECE1',
      };
  }
}

export function formatInitials(name: string): string {
  if (!name) return 'PR';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
