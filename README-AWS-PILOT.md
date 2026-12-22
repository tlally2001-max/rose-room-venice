# Rose Room Venice — AWS migration pilot

This branch is isolated from main and the existing Vercel test site. The original source and design are unchanged; only the AWS build output adds test-only protections. No database or backend is required for the current site.

Build: `node scripts/build-aws-pilot.mjs` (Node.js; no dependencies). Deploy only `aws-pilot-dist/`. The build verifies every referenced asset and refuses publication if the contact markup or send behavior changes unexpectedly.

The AWS output is noindex, removes venue structured data, replaces phone and email links with a test notice, and turns the inquiry form into a local preview. No inquiry is transmitted. Once all QA is complete, deliberately review and restore the original contact flow before using the site as a real booking site. Do not connect a custom domain until approved.

QA: desktop/mobile layout, menu anchors, modes, full media, gallery lightbox, validation, synthetic inquiry preview, no live email/phone, SEO settings, and parity with the Vercel test. Existing Vercel cache headers are not carried over to the Gen 3 static deployment.
