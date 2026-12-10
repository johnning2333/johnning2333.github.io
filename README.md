# Ning Zhang — Personal website & blog

Personal academic homepage and technical blog published at https://johnning2333.github.io/.

This is a static HTML, CSS, and vanilla JavaScript site with no build step and no external runtime dependencies.

## Structure

- `index.html` & `style.css` — Academic homepage (research interests, featured blog posts, publications, experience, education, honors).
- `blog/index.html` — Dedicated blog index with topic filtering.
- `blog/blog.css` & `blog/blog.js` — Shared reading layout, table of contents scroll-spy, image lightbox, light/dark theme toggle, and interactive embed bridge.
- `blog/<post-slug>/index.html` — Individual blog posts, alongside post-specific `assets/` and optional `embeds/`.

## Adding a new blog post

1. Create a new folder under `blog/<your-post-slug>/` with an `index.html` (and `assets/` if needed), reusing `../../style.css`, `../blog.css`, and `../blog.js`.
2. Add a new `<article class="blog-card">` entry in `blog/index.html` (an HTML template is commented at the bottom of the list).
3. Optionally feature the latest post in the `#blog` section of `index.html`.
4. Commit and push to `main`; GitHub Pages publishes directly from the repository root.

## Local preview

```bash
python3 -m http.server 8765
```

Then open `http://127.0.0.1:8765/` in your browser.
