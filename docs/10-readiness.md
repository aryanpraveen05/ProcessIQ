# Release assessment

[Explore ProcessIQ](https://processiq-delta.vercel.app) · Published on Vercel Hobby. The Vercel CLI deployed the static application directly. GitHub pushes do not automatically deploy. The checked-in vercel.json selects Vite, npm ci, npm run build and dist as the output. No secrets, API, database, custom domain or route rewrites are needed. Hash routes load through the root document.

The public HTTPS site passed the Chrome journey, title and favicon checks. Repeat these after future releases. Local projects do not automatically transfer to a hosted origin.

The audited main JavaScript bundle was about 93 KB compressed. Document preview loads separately with a PDF worker. Large maps and long reports can consume memory. No direct runtime dependency appeared unused. Build warnings include large chunks and an ignored compiler directive. Review indirect crypto-js and jpeg-exif maintenance warnings before release.

Source review found no application credentials, external data APIs or analytics. The tested browser journey made no external HTTP requests. This is a scoped review, not a penetration test. Project data is unencrypted browser storage scoped to the site, port and profile. A hosted site starts fresh. Clearing data, switching devices or private browsing can make work unavailable. Backups are manual JSON exports. The app warns when another tab changes the active project. Reloading can discard unsaved form entries. There is no automatic merge or recovery from a PDF. Use one editing tab and synthetic data. Downloads and clipboard copies leave app storage.

Recommended follow-up checks cover Safari and Firefox, keyboard and screen reader use, physical printing, large maps and mobile editing. Prioritize backup encryption and dependency maintenance in future work.
