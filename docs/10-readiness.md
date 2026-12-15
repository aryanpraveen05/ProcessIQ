# Release assessment

[Explore ProcessIQ](https://processiq-delta.vercel.app) · Published on Vercel Hobby from the reviewed app files at commit aebffe8. The Vercel CLI deployed the static application directly. GitHub pushes do not automatically deploy. The checked-in vercel.json selects Vite, npm ci, npm run build and dist as the output. No secrets, API, database, custom domain or route rewrites are needed. Hash routes load through the root document.

The public HTTPS site passed the Chrome journey, title and favicon checks. Repeat these after future releases. Local projects do not automatically transfer to a hosted origin.

The main JavaScript bundle is about 91 KB compressed. Document preview loads separately and adds about 1.18 MB compressed plus a PDF worker. Large maps and long reports can consume memory. No direct runtime dependency appeared unused. Build warnings include large chunks and an ignored compiler directive. Review indirect crypto-js and jpeg-exif maintenance warnings before release.

Source review found no application credentials, external data APIs or analytics. The tested browser journey made no external HTTP requests. This is a scoped review, not a penetration test. Project data is unencrypted browser storage scoped to the site, port and profile. A hosted site starts fresh. Clearing data, switching devices or private browsing can make work unavailable. No server backup, restore from PDF or conflict resolution exists. Use one editing tab and synthetic data. Downloads and clipboard copies leave app storage.

Recommended follow-up checks cover Safari and Firefox, keyboard and screen reader use, physical printing, large maps and mobile editing. Prioritize backup encryption and dependency maintenance in future work.
