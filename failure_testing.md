# Testing failures on purpose

## 1. Force save failures
From the `starter` folder in PowerShell:
```powershell
$env:FAIL_PATCH = "1"
.venv\Scripts\python app.py
```
Every PATCH returns 500. Toggle a member: the switch must revert, an error must appear, and the available count must remain unchanged. Restart normally using `Remove-Item Env:FAIL_PATCH`.

## 2. DevTools offline
Open F12 → Network → Offline. Toggle a member. The request fails and the UI must revert the switch and show an error.

## 3. Slow network
Choose Slow 3G in Network throttling. The switch should be disabled and the card dimmed until the response arrives, preventing duplicate saves.

Refresh after each test. The cards should always reflect the database.
