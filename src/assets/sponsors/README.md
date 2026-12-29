# Sponsor images

Drop image files (.jpg, .jpeg, .png, .gif, .svg, .webp) into:

- `logos-2x1/`    – Sponsor Image / logo, 2:1
- `in-app-4x1/`   – In-App Sponsor Image, 4:1

No code changes needed: `src/data/sponsorImages.js` picks them up
automatically (sorted by file name). The first logo + first in-app image go to
the first mock sponsor, the second to the next sponsor, and so on (cycling).
They show on the Sponsor Overview, the tournament details sponsor tile, and
pre-fill the uploads in Edit Sponsor.
