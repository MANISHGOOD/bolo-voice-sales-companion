export function BrandMark() {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <path
        d="M10 6h19a6 6 0 0 1 6 6v14a6 6 0 0 1-6 6H18l-8 5v-7a6 6 0 0 1-6-6V12a6 6 0 0 1 6-6Z"
        fill="currentColor"
      />
      <path
        d="M14 17v7m6-12v17m6-12v7"
        stroke="var(--primary-foreground)"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
export function FoodArt({ meal = false }: { meal?: boolean }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <ellipse cx="32" cy="44" rx="25" ry="9" fill="var(--food-plate)" />
      <path d="M8 32c0 17 48 17 48 0" fill="var(--primary)" />
      <ellipse cx="32" cy="32" rx="24" ry="10" fill="var(--food-rice)" />
      <path
        d="m17 30 4-3m5 10 4-3m8-7 4 2m2 8 4-2m-18-5 4 1m-13 5 3 1"
        stroke="var(--food-spice)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {meal ? (
        <>
          <circle cx="24" cy="30" r="5" fill="var(--primary)" />
          <circle cx="40" cy="33" r="4" fill="var(--primary)" />
        </>
      ) : (
        <path d="M31 23c7-4 14 0 11 6-2 5-9 6-13 2s-2-6 2-8Z" fill="var(--food-spice)" />
      )}
      <path d="m30 21 3-7 4 8" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
