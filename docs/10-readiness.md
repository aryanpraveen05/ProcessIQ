# Release assessment

The release candidate passed local production testing. Publication requires owner approval. Use the personal Vercel Hobby plan for this noncommercial portfolio. Import the repository root with Node 24. The checked-in vercel.json selects Vite, npm ci, npm run build and dist as the output. No secrets, API, database, custom domain or route rewrites are needed. Hash routes load through the root document.

Before sharing a live URL, repeat the browser journey against the public origin in a clean profile. Confirm the demo, all seven pages, refreshes, multi-tab warning, saved changes and PDF download. Check HTTPS, favicon and title. Local projects do not automatically transfer to a hosted origin.

The main JavaScript bundle is about 91 KB compressed. Document preview loads separately and adds about 1.18 MB compressed plus a PDF worker. Large maps and long reports can consume memory. No direct runtime dependency appeared unused. Build warnings include large chunks and an ignored compiler directive. Review indirect crypto-js and jpeg-exif maintenance warnings before release.

Source review found no application credentials, external data APIs or analytics. The tested browser journey made no external HTTP requests. This is a scoped review, not a penetration test. Project data is unencrypted browser storage scoped to the site, port and profile. A hosted site starts fresh. Clearing data, switching devices or private browsing can make work unavailable. No server backup, restore from PDF or conflict resolution exists. Use one editing tab and synthetic data. Downloads and clipboard copies leave app storage.

Before release, obtain publication approval. Recommended follow-up checks cover Safari and Firefox, keyboard and screen reader use, physical printing, large maps and mobile editing. Prioritize backup encryption and dependency maintenance in future work. No deployment or account setup has taken place.
