# Rose Room Venice — AWS migration pilot

This branch is isolated from main and the existing Vercel test site; the visual design and media are preserved. The root site itself is safe for a buildless Amplify deployment. No database or backend is required.

Optional build: `node scripts/build-aws-pilot.mjs` (Node.js; no dependencies). Deploy only `aws-pilot-dist/` when using build settings. The build verifies each referenced media file and checks the static pilot guardrails.

This preview uses noindex, omits venue structured data, replaces phone and email links with a test notice, and turns the inquiry form into a local preview. No inquiry is transmitted. Deliberately review and restore the original contact flow before using the site for actual booking. No custom domain will be attached until approved.

QA: desktop/mobile layout, anchor navigation, events/production tabs, media, gallery lightbox, form validation, synthetic local inquiry preview, SEO, and Vercel parity. Gen 3 static custom response headers do not reproduce the Vercel cache header.
