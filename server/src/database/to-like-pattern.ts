export const toLikePattern = (search: string) => `%${search.replace(/[\\%_]/g, '\\$&')}%`
