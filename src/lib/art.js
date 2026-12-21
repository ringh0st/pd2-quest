/**
 * Lesson illustrations in src/assets/art, named by id: a hand-drawn SVG (`<id>.svg`) or a painted picture
 * (`<id>.webp`, 1080×660). A card shows one with `art: '<id>'`; a picture wins over a drawing of the same id.
 */
const files = import.meta.glob('../assets/art/*.{svg,webp}', { query: '?url', import: 'default', eager: true });

export const artUrl = (id) => (id ? files[`../assets/art/${id}.webp`] ?? files[`../assets/art/${id}.svg`] ?? null : null);
