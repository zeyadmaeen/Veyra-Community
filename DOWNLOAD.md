# Windows x64 beta

1. Download Veyra-Windows-x64.zip and extract the whole folder. The beta is unsigned. Check the archive against SHA256.txt. Leave Windows protections enabled.
2. Install [Ollama for Windows](https://ollama.com/download/windows). In PowerShell run `ollama pull qwen3:4b` and `ollama pull qwen3-vl:2b`. Leave Ollama running on its default local port. The model downloads require several GB.
3. Open Veyra.exe in the extracted folder. Start conversation uses English (US) Windows Speech and Windows voices. Use a headset for interruption tests. Close other Veyra versions first.
4. Optional features require desktop Word and Excel or Google Chrome. Start with a sample document. Avoid sensitive windows, accounts, transactions and production data. Read the privacy and limitations notes in the repository before enabling screen or microphone access.
