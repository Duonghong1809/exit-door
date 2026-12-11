# Submission checklist and approvals still needed

Planning deadline: 06:59 16/12/2026 Vietnam time. Recheck live UI before submitting.
API-key claim deadline: 06:59 13/12/2026 Vietnam time — already claimed 05/12/2026.
Status 09/12/2026: owner approved public GitHub repo, live demo and demo video. Secret audit passed (no API key/secret/email in the whole project). Clean staged repo prepared in `repo-ready/`; publishing blocked only on GitHub login (this machine is not authenticated) — see `docs/publish-instructions.md`. Demo video built: `docs/exit-door-demo.mp4` (2:58, real phone screenshots, plain captions). Remaining: publish repo + Pages demo, upload video, fresh snapshot 09:00 14/12, USDC wallet, final submission approval.

## Approvals required from user

- [x] Create/sign in to Superteam Earn.
- [x] Claim complimentary CoinGecko Analyst access; API-key email received 05/12/2026, access to 31/12/2026.
- [x] Create/approve a public GitHub repository. (Approved 09/12/2026; repo staged in `repo-ready/`, awaiting GitHub login to push.)
- [x] Publish a live demo. (Approved 09/12/2026; will be GitHub Pages from the same repo, URL in `docs/publish-instructions.md`.)
- [x] Publish a demo video (YouTube, Loom or X), maximum 3 minutes. (Approved 09/12/2026; video built 2:58 at `docs/exit-door-demo.mp4`, upload pending.)
- [ ] Provide/approve a Solana wallet for possible USDC payout.
- [ ] Submit the final entry.

Superteam account and API-key claim are done. GitHub/demo/video approved 09/12/2026; wallet and final submission still need separate approval.

## Build milestones

- [x] Verify brief, judge criteria, eligibility and deliverables from public sources.
- [x] Research public rivals/winning patterns.
- [x] Compare two directions and select Exit Door.
- [x] Build local mock prototype with filters, quadrant, ranking, detail, methodology and state previews.
- [x] Build server-side snapshot pipeline + scoring + CSV export; unit-test with fixtures; never expose key to browser/repo/output.
- [x] Claim API key and receive key email.
- [x] Register key via secure custom-connector flow (custom.coingecko); verify plan/endpoints and run first live snapshot 05/12/2026 (plan Other, 500 req/min, 500k credits/month). Direct raw-key egress in Muse was Sentinel-blocked on 05/12/2026.
- [x] Measure real coverage for depth, HHI, Solana joins, pools and holders: 32/32 on all five, 0 partial errors.
- [x] Recompute headline from real data and revise claim: 19/32 volume >10× 2% exit depth, median 11.9×; 0 fragile-momentum (old threshold too strict for top-volume universe). Re-verified from snapshot.json on 07/12/2026: counts, median, totals, narrow-exit list and holder stats all match.
- [x] Add CSV export and frontend snapshot loader; share card updates from snapshot headline, final visual QA after live-data validation.
- [x] Final README with setup, `.env.example`, CoinGecko/Solana sections (rewritten 07/12/2026 with verified numbers and limitations). Screenshots still pending — see below.
- [x] 2–4 real screenshots/GIFs from the running prototype. Done 07/12/2026: 3 phone captures in `docs/screenshots/` (hero, ranking, ZBCN detail) on the verified 05/12 snapshot.
- [ ] Accessibility/mobile/performance/error-state QA on live build.
- [x] Record video using `docs/video-script.md`. Done 09/12/2026: `docs/exit-door-demo.mp4`, 2:58, real screenshots + plain-English captions, verified numbers only. Upload to YouTube/Loom still pending; rebuild after 14/12 snapshot if headline changes.
- [ ] Final adversarial review against judge criteria.
- [ ] Submit only after explicit approval.

## Suggested timeline

- 06–07/12: approve key claim; validate endpoints/coverage; freeze universe and scoring v1.
- 08–10/12: snapshot pipeline, real dashboard, share card/CSV, methodology.
- 11–12/12: polish, mobile/accessibility, README, screenshots.
- 13/12: API-key claim deadline 06:59 Vietnam time if not already claimed; freeze feature scope.
- 14/12: deploy live demo after approval; record video.
- 15/12: final QA, fix only blocking issues, prepare submission fields.
- Before 06:59 16/12: submit after approval and rechecking live deadline.
