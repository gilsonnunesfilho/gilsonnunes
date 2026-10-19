# gilsonnunes.com

The personal site of Gilson Nunes, a design engineer. It's a small site with an
introduction, a contact page and the Atelier.

## Stack

- [Next.js 16](https://nextjs.org) (App Router, Cache Components)
- [React 19](https://react.dev) with the [React Compiler](https://react.dev/learn/react-compiler)
- [Tailwind CSS 4](https://tailwindcss.com), with iOS system colors and type scale as design tokens
- [Motion](https://motion.dev) for animation
- [Radix UI](https://www.radix-ui.com) primitives
- [Vite+](https://viteplus.dev) (`vp`) for package management, linting, formatting, type checking and tests

## Running it

Install the [Vite+ CLI](https://viteplus.dev/guide/), then:

```sh
vp install      # install dependencies
vp run dev      # start the Next.js dev server on http://localhost:3000
vp run build    # production build
```

Use `vp run dev` rather than `vp dev`. The `dev` and `build` scripts in
`package.json` call Next.js, while the `vp dev` and `vp build` built-ins call
Vite.

Before committing:

```sh
vp check        # format, lint and type check
vp test         # run the tests
```

## The Atelier

The [Atelier](https://gilsonnunes.com/atelier) is the part worth reading. It's
a set of small interaction and motion studies, each built to find out how an
interface should feel. The code is in [`src/components/atelier/demos`](src/components/atelier/demos).
Each demo is a self-contained component, and the physics and geometry live in
plain TypeScript modules with their own tests.
