export function cn(...inputs: (string | undefined | null | false)[]) {
  return inputs.filter(Boolean).join(' ');
}

/**
 * Reorder an item within an array and return a new array.
 */
export function moveArrayItem<T>(list: T[], fromIndex: number, toIndex: number): T[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= list.length ||
    toIndex >= list.length ||
    fromIndex === toIndex
  ) {
    return list;
  }
  const next = [...list];
  const [item] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, item);
  return next;
}

/**
 * Assign sequential 1-based order values to items with an `order` field.
 */
export function withSequentialOrder<T extends { order?: number }>(list: T[]): T[] {
  return list.map((item, idx) => ({ ...item, order: idx + 1 }));
}
