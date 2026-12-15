# Shader Collection

Standalone shader tools. Each one has its own repo and is published with GitHub Pages.

**Gallery:** https://sebastiangraz.github.io/shader-collection/

<!-- shaders:start -->
| Shader | What it does | Source |
| --- | --- | --- |
| [Column Shader](https://sebastiangraz.github.io/column-shader/) | Seeded fluted-column gradients with Display P3 colour and 16-bit print export. | [column-shader](https://github.com/sebastiangraz/column-shader) |
<!-- shaders:end -->

## How it's organised

- **One repo per shader.** Each tool has its own history, issues, releases and stack. The tools don't share code. Anything worth reusing gets published to npm.
- **This repo is the hub.** It holds the gallery (`index.html` and `shaders.json`), the shared deploy workflow and the script that creates new shader repos.
- **[shader-template](https://github.com/sebastiangraz/shader-template)** is the starting point for a new shader. It's a no-build WebGL2 page with a seeded shader, sliders, PNG export, a test and the deploy workflow.
- Every shader repo has the `shader-collection` topic, so you can [list them all on GitHub](https://github.com/search?q=user%3Asebastiangraz+topic%3Ashader-collection&type=repositories).

## Add a shader

```sh
npm run new -- <repo-name> "<Display Name>" "<one-line description>"
```

The script does the following:

1. Creates `sebastiangraz/<repo-name>` from the template and tags it with the topic.
2. Turns on GitHub Pages.
3. Clones the repo next to this folder.
4. Fills in the name and description, then pushes. The push starts the first deploy.
5. Adds the shader to `shaders.json` and the table above. Commit those two files here to put it in the gallery.

It needs `gh` (logged in), `git` and Node 20 or later.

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
    with:
      test: npm test          # optional; runs before publishing
      # build: npm run build  # optional; for tools with a build step
      # path: dist            # folder to publish; defaults to the repo root
```

Each repo uses whatever is on `main`, so a change here applies to every shader's next deploy. To keep one shader on an older version, point its `uses:` at a tag or commit SHA.

## Gallery

`shaders.json` lists what the gallery shows:

```json
{ "repo": "column-shader", "name": "Column Shader", "description": "…", "preview": "preview.png" }
```

`preview` is optional. It's the path to an image on the shader's own Pages site. Without one, the card shows a gradient generated from the repo name.

Run the gallery locally with `npm start` (http://localhost:5173). Locally, the cards link to the live sites.

All the sites share one origin (`sebastiangraz.github.io`), so the gallery links to each tool with a relative path. If you later give your GitHub Pages user site a custom domain, every tool moves under that domain and the links keep working.
