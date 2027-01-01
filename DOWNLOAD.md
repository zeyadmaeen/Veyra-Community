# Veyra 1.2 beta for Windows x64

Download **Veyra-Setup-x64.exe** and open it once. Quit any previous Veyra from the tray first. The installer creates Desktop and Start shortcuts for the current user, includes a CUDA 13 runtime with CPU fallback and launches Veyra. No separate Node or Ollama setup is required. The unsigned beta may be blocked by Windows. Keep protections enabled. Compare the download against SHA256.txt.

First launch downloads Qwen3 4B and Qwen3 VL 2B from Ollama (roughly 5 GB total). Allow at least 8 GB of free space. Check progress in the app. An interrupted setup retries automatically and offers Retry setup. Models are cached under LocalAppData/Veyra/models. Uninstall through Windows Settings. Removing the app leaves models, chat preferences and reports in place.

For a portable installation, extract the complete ZIP. That alternative uses a separately installed Ollama on port 11434 with qwen3:4b and qwen3-vl:2b.

Use English (US) Windows Speech and a headset for interruption tests. Select Start conversation and speak after Listening appears. Office workflows require desktop Word and Excel. Browser research requires Chrome. Use sample documents and avoid sensitive accounts. Review the privacy notes in the repository before enabling voice or screen access.

Start conversation uses local English Whisper after Windows speech detection. Chat streams sentences. Try “Compare solar power and wind power and prepare a Word report and Excel sheet” for grouped source notes. Review both topics before approving. The portable ZIP omits CUDA and Whisper.
