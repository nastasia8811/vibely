export const demoUsers = [
  { username: 'olena', displayName: 'Olena Hrytsenko', avatarUrl: '/demo/avatar-olena.webp' },
  { username: 'maksym', displayName: 'Maksym Bondar', avatarUrl: '/demo/avatar-maksym.webp' },
  { username: 'iryna', displayName: 'Iryna Kovalchuk', avatarUrl: '/demo/avatar-iryna.webp' },
  { username: 'taras', displayName: 'Taras Melnychuk', avatarUrl: null },
  { username: 'sofia', displayName: 'Sofia Lysenko', avatarUrl: '/demo/avatar-sofia.webp' },
  { username: 'danylo', displayName: 'Danylo Shevchuk', avatarUrl: null },
  { username: 'marta', displayName: 'Marta Polishchuk', avatarUrl: null },
  { username: 'andrii', displayName: 'Andrii Tkachenko', avatarUrl: null },
] as const

export type DemoUsername = (typeof demoUsers)[number]['username']

export const demoFollows: Partial<Record<DemoUsername, DemoUsername[]>> = {
  olena: ['maksym', 'iryna', 'sofia', 'taras'],
  maksym: ['olena', 'danylo'],
  iryna: ['olena', 'sofia'],
  taras: ['olena', 'maksym', 'iryna', 'andrii'],
  sofia: ['iryna'],
  danylo: ['maksym', 'andrii'],
  marta: ['olena', 'sofia', 'danylo'],
}

interface DemoPost {
  author: DemoUsername
  text: string
  imageUrl?: string
  likedBy?: DemoUsername[]
}

export const demoPosts: DemoPost[] = [
  { author: 'taras', text: 'First post here. Is this thing on?', likedBy: ['olena'] },
  { author: 'danylo', text: 'Cycling to work beats any alarm clock.' },
  { author: 'andrii', text: 'I read more than I write. Hello everyone.', likedBy: ['danylo'] },
  {
    author: 'sofia',
    text: 'Three loaves later, the sourdough finally worked.',
    likedBy: ['iryna', 'olena'],
  },
  {
    author: 'olena',
    text: 'Redis is just a very fast notebook. Change my mind.',
    likedBy: ['maksym', 'taras'],
  },
  {
    author: 'maksym',
    text: 'Found a typo that lived in production for two years.',
    likedBy: ['danylo'],
  },
  { author: 'iryna', text: 'The library opened a silent room, and I am never leaving.' },
  {
    author: 'marta',
    text: 'Learning to swim at 40. Day one: I float!',
    likedBy: ['olena', 'sofia'],
  },
  { author: 'taras', text: 'Does anyone else name their houseplants?', likedBy: ['iryna'] },
  {
    author: 'olena',
    text: 'Small steps still count as steps.',
    likedBy: ['iryna', 'marta', 'taras'],
  },
  { author: 'danylo', text: 'Fixed the bike, broke the shelf. Net result: zero.' },
  { author: 'sofia', text: 'Autumn soup season is officially all year round.', likedBy: ['marta'] },
  {
    author: 'iryna',
    text: 'Woke up at five for this view. Worth it.',
    imageUrl: '/demo/mountains.webp',
    likedBy: ['olena', 'sofia', 'taras'],
  },
  { author: 'maksym', text: 'Code review tip: read the tests first.', likedBy: ['olena', 'taras'] },
  { author: 'taras', text: 'The best ideas come while washing the dishes.' },
  { author: 'olena', text: 'Migrations today, vacation tomorrow.', likedBy: ['maksym'] },
  {
    author: 'sofia',
    text: 'The sea was completely still this evening.',
    imageUrl: '/demo/sea.webp',
    likedBy: ['iryna', 'marta', 'olena'],
  },
  { author: 'iryna', text: 'Finished the book. Now I need someone to talk to about the ending.' },
  {
    author: 'maksym',
    text: 'It works on my machine, and today that is enough.',
    likedBy: ['danylo'],
  },
  {
    author: 'olena',
    text: 'City lights from the last tram.',
    imageUrl: '/demo/city.webp',
    likedBy: ['maksym', 'iryna', 'taras', 'marta'],
  },
]

export const demoMessages: { from: DemoUsername; to: DemoUsername; text: string }[] = [
  { from: 'olena', to: 'maksym', text: 'Hi! Did you see the new feed?' },
  { from: 'maksym', to: 'olena', text: 'Yes, posts appear without reloading the page.' },
  { from: 'olena', to: 'maksym', text: 'That is Socket.IO at work.' },
  { from: 'iryna', to: 'olena', text: 'Are you joining us in the mountains on Saturday?' },
  { from: 'olena', to: 'iryna', text: 'Of course! What time do we leave?' },
  { from: 'iryna', to: 'olena', text: 'Six in the morning. Bring tea.' },
  { from: 'taras', to: 'olena', text: 'Your last photo is wonderful.' },
  { from: 'marta', to: 'sofia', text: 'Could you share the soup recipe?' },
]
