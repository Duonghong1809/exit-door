# Publish instructions — GitHub repo + live demo (approved 09/12/2026)

Status: repo content is clean and staged in `repo-ready/` (secret audit passed
09/12/2026: no API key, no secret, no email anywhere; `.env.example` holds a
placeholder only). The only blocker is GitHub authentication — this machine is
not logged into GitHub (`gh auth status`: not logged in).

## Option A — owner logs in once (fastest)

```bash
gh auth login          # choose GitHub.com → HTTPS → login with a web browser
cd ~/workspace/opportunities/long-tail-analytics/repo-ready
git config user.name "<your name>"
git config user.email "<your GitHub email>"
git commit -m "Exit Door: Solana long-tail exit-liquidity analytics (CoinGecko snapshot 2026-12-05)"
gh repo create exit-door-long-tail-analytics --public --source=. --push
```

Then enable GitHub Pages: repo → Settings → Pages → Deploy from branch
`main`, folder `/ (root)`. Live demo URL becomes:

`https://<github-username>.github.io/exit-door-long-tail-analytics/prototype/`

The dashboard loads `../data/snapshot.json` relative to `prototype/`, so it
works from the repo root on Pages with no build step and no API key.

## Option B — parent agent via live browser

Log into github.com in the live browser with the owner's approval, create the
public repo `exit-door-long-tail-analytics`, upload the `repo-ready/` contents,
then enable Pages as above.

## Video

`docs/exit-door-demo.mp4` — 2:58, real phone screenshots of the running
dashboard with plain-English captions. Upload to YouTube (unlisted is fine if
the link is viewable by anyone) or Loom, then paste the link into the
Superteam submission. Rebuild after the 14/12 snapshot refresh if the headline
changes.

## After publishing

Fill the repo URL and demo URL into `docs/submission-checklist.md`, re-verify
the headline after the 14/12 snapshot, and submit on Superteam Earn before
06:59 16/12/2026 Vietnam time (separate approval).
