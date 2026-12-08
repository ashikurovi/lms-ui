interface OrderableItem {
  order?: number | null;
  created_at?: string | Date | null;
}

/**
 * Sorts modules or lessons by `order` ascending, breaking ties by newest `created_at`
 * to stay consistent with the admin dashboard ordering.
 */
export function sortByOrderAsc<T extends OrderableItem>(items?: T[] | null): T[] {
  if (!Array.isArray(items)) return [];
  return [...items].sort((a, b) => {
    const orderDiff = Number(a?.order ?? 0) - Number(b?.order ?? 0);
    if (orderDiff !== 0) return orderDiff;
    const timeA = a?.created_at ? new Date(a.created_at).getTime() : 0;
    const timeB = b?.created_at ? new Date(b.created_at).getTime() : 0;
    return timeB - timeA;
  });
}

/**
 * Returns a shallow-copied course object with `modules` and nested `lessons` sorted by `order`.
 */
export function sortCourseCurriculum<
  T extends { modules?: Array<OrderableItem & { lessons?: OrderableItem[] }> },
>(course?: T | null): T | null | undefined {
  if (!course?.modules) return course;
  return {
    ...course,
    modules: sortByOrderAsc(course.modules).map((mod) => ({
      ...mod,
      lessons: mod.lessons ? sortByOrderAsc(mod.lessons) : mod.lessons,
    })),
  };
}
