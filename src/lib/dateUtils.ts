export function formatLastSeen(dateString: string): string {
  if (!dateString) return 'Oflayn';
  
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  
  // If less than 2 minutes, consider online
  if (diffInSeconds < 120) return 'Onlayn';
  
  if (diffInSeconds < 3600) {
    const mins = Math.floor(diffInSeconds / 60);
    return `${mins} min avval`;
  }
  
  if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600);
    return `${hours} soat avval`;
  }
  
  const days = Math.floor(diffInSeconds / 86400);
  if (days === 1) return 'Kecha';
  if (days < 7) return `${days} kun avval`;
  
  return date.toLocaleDateString('uz-UZ', { day: 'numeric', month: 'short' });
}
