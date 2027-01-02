# Veyra Community · 1.4 Beta 1

![Windows](https://img.shields.io/badge/Windows-x64-0078D4) ![Node](https://img.shields.io/badge/Node-24-397a39) ![Electron](https://img.shields.io/badge/Electron-41-47848f) ![Voice](https://img.shields.io/badge/voice-en--US-6761bb) ![Blender](https://img.shields.io/badge/Blender-5.3-orange) ![Checks](https://github.com/zeyadmaeen/Veyra-Community/actions/workflows/checks.yml/badge.svg) ![Issues](https://img.shields.io/github/issues/zeyadmaeen/Veyra-Community) ![Pull requests](https://img.shields.io/github/issues-pr/zeyadmaeen/Veyra-Community) ![Forks](https://img.shields.io/github/forks/zeyadmaeen/Veyra-Community) ![Downloads](https://img.shields.io/github/downloads/zeyadmaeen/Veyra-Community/total)

Ask for a research brief, inspect a screen or navigate Windows controls using local speech and vision.

**[Download the Windows beta](https://github.com/zeyadmaeen/Veyra-Community/releases) · [Setup guide](DOWNLOAD.md) · [Contribute from a fork](CONTRIBUTING.md)**

<img src="web/nova.png" width="200" alt="Nova with violet hair"> <img src="web/ember.png" width="200" alt="Ember with coral hair">

## Install on Windows x64

Quit older versions and run **Veyra-Setup-x64.exe** from Releases. It starts the app and downloads missing local models (roughly 5 GB) automatically. Read DOWNLOAD.md before installing. Slow windows get up to four read attempts. An unverified click is never automatically repeated.

## Try a task

- Select Start conversation. Wait for Listening. Say “Create a research brief on solar power”. Check the search preview. After approval, Chrome collects sources and Veyra verifies the new Word and Excel files.
- Try “Hold on” or “Stop speaking” during a reply. Wait for Listening before continuing. These interruption phrases stop speech. They cannot undo a committed action.
- Select Live screen once. Veyra samples the primary display approximately every two seconds for up to 30 minutes. Ask “What do you see?” to send the latest image to the local vision model. Use Stop live screen or the tray to revoke. Hiding, locking or suspending ends capture.
- Keep the target application in front. Say “Click Next page then press Show details”. Matching navigation controls can share one approval. Other controls require review. An accessibility change is only a signal. Check the final result yourself. Some applications expose no usable controls.
- Settings offers two animated Blender avatars with speech-reactive mouths, a reactive core and optional plaintext storage of four chat exchanges.

## Privacy and limitations

Nearby voices can trigger actions. Screen capture may include private material. Only the latest frame is retained by the capture loop. Speech recognition and model inference use Windows and local Ollama. Online queries go to external providers. Reports remain on disk under LocalAppData/Kiro/Reports. Avoid secrets, sensitive windows, payments and high-stakes workflows. This unsigned experimental build assumes a trusted Windows account. Do not expose local services to a network. The developer dashboard lacks the desktop session guard.

## Development

Use Windows x64, Node 24, English (US) speech and local Ollama with the models in [DOWNLOAD.md](DOWNLOAD.md). Run `npm ci`, `npm test`, then `npm start`. Run `./Package.ps1` from a clean checkout to build the portable ZIP. Render the portraits with `blender -b --factory-startup --python avatars.py`.

See [NOTICE.md](NOTICE.md) for permitted use. This community snapshot has independent history. Changes in a fork do not update the distributed app.



