const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3001';

export function getPhotoUrl(photo: string | null | undefined): string | null {
  if (!photo) return null;
  if (photo.startsWith('http') || photo.startsWith('data:')) return photo;
  return `${API_BASE}${photo}`;
}
