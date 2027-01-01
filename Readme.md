# Muhammad Usaid | Data Analytics & Machine Learning

[Live portfolio](https://usaidprogramz.github.io/usaidkhan.github.io/) · [Responsive layout checks](https://usaidprogramz.github.io/usaidkhan.github.io/tests/responsive.html)

The portfolio features four case studies and a searchable archive. Every case includes a source link, data provenance, an interactive comparison or exercise sequence, limitations and an original project figure. The archive includes the featured entries and puts other work first.

## Preview and verify

Run `python -m http.server 8000` from the repository root and visit [the homepage](http://localhost:8000/). The scripts are ES modules and need an HTTP server. No package install or build step is required.

Open [the layout checks](http://localhost:8000/tests/responsive.html). Choose **Check all widths** to verify the portrait, navigation, featured count, thumbnail ratios, project actions, content fit and key tap targets. Use the section selector to review each layout visually. Coverage includes 375, 768, 1024 and 1440 pixels.

Open the Airline Route Mix case study and switch the schedule. The A minus B gap should move from −6.26 to +4.09 to +4.27 percentage points. Search for FitVision, clear the search, filter for C++, try the management modules and load the next archive page. Check the motion toggle, testimonial controls, email copy on HTTPS or localhost, and both CV downloads.

## Update the site

- Edit markup, metadata and personal details in `index.html`. Keep the original portrait, MU mark and local font in `assets/`. The Space Grotesk license is in `assets/space-license.txt`.
- Maintain curated project records in `projects.js`. Entries with a study appear first in their listed order. Add wide, unique WebP covers to `assets/gallery/`. Copy actual project outputs into `assets/studies/`. Keep the case text and underlying counts consistent with the linked source.
- `gallery.js` renders cards, filters, comparisons and dialogs. `github.js` discovers additional public repositories and collection folders, reads README summaries and technology markers, and fetches activity from the GitHub profile repository. New work can supply `portfolio.webp` or `linkedin.png`. Use the `portfolio-hide` repository topic to skip automatic discovery. Curated projects and local snapshots in `assets/stats/` remain available if a refresh fails.
- `script.js` handles navigation, animation, skills, testimonials and contact. `style.css` contains the responsive theme. Bump the stylesheet and main script query versions in the HTML when deploying changes that could be cached.

## Deploy on GitHub Pages

1. Commit the site files and assets together and push to `main`.
2. Keep **Settings → Pages → Deploy from a branch** set to **main** and **/(root)**.
3. Wait for **Actions → pages build and deployment** to complete, then visit the live portfolio and run the layout checks above.

Use relative asset paths with exact filename case. Keep the existing résumé workflow and its Python script in place. The public frontend requires no credentials.
