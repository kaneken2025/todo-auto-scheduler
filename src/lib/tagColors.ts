const TAG_COLORS = [
  '#FF6B6B',
  '#4ECDC4',
  '#45B7D1',
  '#FFA07A',
  '#98D8C8',
  '#F7DC6F',
  '#BB8FCE',
  '#85C1E2',
  '#F8B739',
  '#52B788',
];

function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  return Math.abs(hash);
}

export function getTagColor(tag: string): string {
  const hash = hashString(tag);
  const index = hash % TAG_COLORS.length;
  return TAG_COLORS[index];
}

export function getTagColors(tags: string[]): Map<string, string> {
  const colorMap = new Map<string, string>();
  for (const tag of tags) {
    colorMap.set(tag, getTagColor(tag));
  }
  return colorMap;
}
