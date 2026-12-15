/** Sohbet, deponun GitHub Discussions bölümünde yürür; burada yalnız adresleri kurulur. */

/** GitHub'ın hazır açtığı bölümlerin adresteki adları. */
export const ROOMS = { meet: 'general', help: 'q-a', show: 'show-and-tell', ideas: 'ideas' } as const;
export type Room = keyof typeof ROOMS;

export const roomUrl = (repo: string, room: Room): string =>
  `https://github.com/${repo}/discussions/categories/${ROOMS[room]}`;

export const newTopicUrl = (repo: string, room: Room, title: string): string =>
  `https://github.com/${repo}/discussions/new?category=${ROOMS[room]}&title=${encodeURIComponent(title)}`;
