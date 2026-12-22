// Turns a book into a spine: its size comes from the title, so it never changes between builds.
const hash = (text) => [...text].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) % 9973, 7);

export function spine(title, hasPortrait) {
  const seed = hash(title);
  const height = Math.min(420, Math.max(196 + (seed % 5) * 13, Math.round(title.length * 7.4 + 58)));
  return {
    width: 36 + (seed % 4) * 6,
    height: height + (hasPortrait ? 22 : 0),
    band: 3 + (seed % 3) * 2,
    small: Math.round(Math.min(330, height) * 0.36),
  };
}

export const initials = (name) =>
  name
    .split(" ")
    .map((part) => part[0])
    .filter((char) => char !== char.toLowerCase())
    .join("")
    .slice(0, 3);
