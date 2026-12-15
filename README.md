# Shader Collection

Standalone shader tools. Each one has its own repo and is published with GitHub Pages.

**Gallery:** https://sebastiangraz.github.io/shader-collection/

<!-- shaders:start -->
| Shader | What it does | Source |
| --- | --- | --- |
| [Column Shader](https://sebastiangraz.github.io/column-shader/) | Seeded fluted-column gradients with Display P3 colour and 16-bit print export. | [column-shader](https://github.com/sebastiangraz/column-shader) |
| [Mesh Gradient](https://sebastiangraz.github.io/mesh-gradient/) | Animated two-colour mesh gradient with drifting blobs, domain warp and grain. Extracted from doticon. | [mesh-gradient](https://github.com/sebastiangraz/mesh-gradient) |
<!-- shaders:end -->

## How it's organised

- **One repo per shader.** Each tool has its own history, issues, releases and stack. The tools don't share code. Anything worth reusing gets published to npm.
- **This repo is the hub.** It holds the gallery (`index.html` and `shaders.json`), the shared deploy workflow and the script that creates new shader repos.
- **[shader-template](https://github.com/sebastiangraz/shader-template)** is the starting point for a new shader. It holds only the deploy workflow, so each repo can use whatever stack suits it: plain HTML, Vite, Bun, TanStack Start and so on.
- Every shader repo has the `shader-collection` topic, so you can [list them all on GitHub](https://github.com/search?q=user%3Asebastiangraz+topic%3Ashader-collection&type=repositories).

## Add a shader

```sh
npm run new -- <repo-name> "<Display Name>" "<one-line description>"
```

The script does the following:

1. Creates `sebastiangraz/<repo-name>` from the template and tags it with the topic.
2. Turns on GitHub Pages.
3. Clones the repo next to this folder.
4. Writes a README with the name and description, then pushes.
5. Adds the shader to `shaders.json` and the table above. Commit those two files here to put it in the gallery.

It needs `gh` (logged in), `git` and Node 20 or later.

Then scaffold your stack in the new folder, for example `npm create vite@latest .` (choose to ignore the existing files), and push to `main` to deploy.

To add an existing repo instead:

1. Copy `.github/workflows/deploy.yml` from shader-template into it.
2. Set **Settings → Pages → Source** to *GitHub Actions*.
3. Add an entry to `shaders.json` and run `npm run sync-readme`.

## Shared deploy workflow

[`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml) is a reusable workflow. Each shader repo calls it in a few lines:

```yaml
jobs:
  pages:
    uses: sebastiangraz/shader-collection/.github/workflows/deploy-pages.yml@main
```

With no inputs, it works out what to do from the repo:

- **Package manager** comes from the lockfile: `bun.lock` means Bun, `pnpm-lock.yaml` means pnpm, anything else means npm.
- **Install** runs only if there are dependencies.
- **Build** runs the `build` script in `package.json`, if there is one.
- **Publish** uses `dist/` if the build created it, otherwise the repo root. Plain HTML works with no setup.
- **`BASE_PATH`** is set during the build to the path the site is served under, e.g. `/my-shader/`.

Vite builds asset URLs from `/` by default, and those break under the Pages project path. For a single page, build with `vite build --base=./` (mesh-gradient does this). For an app with client-side routing, set `base: process.env.BASE_PATH ?? '/'` in `vite.config.ts`.

Override any of these with `with:` inputs: `install`, `build`, `test`, `path` and `node-version`. For example, column-shader passes `test: npm test`.

GitHub Pages only serves static files. A server-rendered app, such as TanStack Start without static prerendering, needs a host like Vercel instead. Point the gallery at it with `url` (see below).

Each repo uses whatever is on `main`, so a change here applies to every shader's next deploy. To keep one shader on an older version, point its `uses:` at a tag or commit SHA.

## Gallery

`shaders.json` lists what the gallery shows:

```json
{ "repo": "column-shader", "name": "Column Shader", "description": "…", "preview": "preview.png" }
```

Both of these fields are optional:

- **`preview`** is the path to an image on the shader's own site. Without one, the card shows a gradient generated from the repo name.
- **`url`** is the address of a shader hosted somewhere other than GitHub Pages. Without it, the gallery links to `sebastiangraz.github.io/<repo>/`.

Run the gallery locally with `npm start` (http://localhost:5173). Locally, the cards link to the live sites.

All the sites share one origin (`sebastiangraz.github.io`), so the gallery links to each tool with a relative path. If you later give your GitHub Pages user site a custom domain, every tool moves under that domain and the links keep working.
