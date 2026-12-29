# PRO FOOTBALL

An original, browser-based football career game. Choose a club and take the manager path or build a player career. No install or account is required to play.

## Careers

- **Manager career:** lead an 11-player starting squad, manage weekly player wages within the club payroll cap, and progress through the league and continental matchweeks.
- **Player career:** follow a player's appearances, form, goals, assists and wage. Multiple clubs can bid at once, raise their weekly salary offers as you play, and compete for your signature.
- **Competitions:** 16 original clubs across four leagues, plus the Champions Cup and Europa Cup.
- **Season progression:** complete 30 matchdays to advance the calendar by a year. League and cup tables reset; career stats carry over and players age/develop.
- **Save:** career data is stored in this browser on this device.

All clubs, players and visual identities are fictional and created for this game.

## Run locally

Open `index.html` in a modern browser, or serve this directory with any static web server:

```sh
python3 -m http.server 8000
```

## Publish

To publish on GitHub Pages, open **Settings → Pages** and set the build source to **GitHub Actions**. The workflow in `.github/workflows/pages.yml` then publishes the static site whenever a commit is pushed to `main`.
