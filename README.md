# The Popes

A skeleton [Next.js](https://nextjs.org) site for a reference of the popes. Each pope entry is meant to record one fact: what he is most famous for.

The routes, layout, and typed example data are in place. Historical writing, sources, and any real lookup behavior are left for the owner.

## Planned sections

| Section | Route | Status |
| --- | --- | --- |
| Landing page | `/` | Skeleton |
| Popes timeline | `/popes` | Skeleton, fed by example data |
| Pope detail | `/popes/[slug]` | Skeleton, one page per example slug |
| Overview of the papacy | `/papacy` | Placeholder |
| Most famous popes | `/famous` | Placeholder |
| Sources | `/sources` | Placeholder |

## Example data

Pope records live in `data/popes.ts`.

```ts
type Pope = {
  slug: string;
  name: string;
  regnalNumber: number;
  years: string;
  mostFamousFor: string;
};
```

The file ships with three entries (`Example I`, `Example II`, `Example III`). They are marked `EXAMPLE ENTRY` and are there so the timeline and detail route have something to render. Replace them.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Build

```bash
npm run build
```
