# Team Availability Tracker

A responsive team directory for checking who is available to collaborate. Team members can update their availability, and each change is saved in SQLite so the page stays consistent after a refresh or server restart.

## Built with
- Python 3.10+ and Flask
- SQLite for persistent availability
- HTML, CSS and vanilla JavaScript using fetch

## Run locally (Windows PowerShell)
From the repository root:

```powershell
cd starter
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python app.py
```

Open http://127.0.0.1:5000. On macOS/Linux, use `python3 -m venv .venv`, `.venv/bin/python -m pip install -r requirements.txt`, and `.venv/bin/python app.py`.

The first run creates `starter/team.db` and imports the eight sample members from `starter/members.json`. The database file is ignored by Git.

## API
| Method | Path | Behaviour |
|---|---|---|
| GET | `/members` | Returns all members, ordered by name. `available` is a JSON boolean. |
| PATCH | `/members/<id>` | Accepts `{"available": true}` or `{"available": false}` and returns the saved member. |

Invalid JSON or a missing/non-boolean `available` value returns 400. An unknown member ID returns 404. A successful update returns 200.

## Automated API checks
Keep the Flask server running. In a second terminal at the repository root:

```powershell
python check_members.py
```

The checker verifies the member list, boolean values, persistence, invalid request bodies, unknown IDs, and restoring the original state.

## Failure-path testing
Stop the server and start it from `starter` with:

```powershell
$env:FAIL_PATCH = "1"
.venv\Scripts\python app.py
```

A toggle should revert and display an error. Restart normally with `Remove-Item Env:FAIL_PATCH`. Also test DevTools Network → Offline and Slow 3G. While a save is pending, its switch is disabled; the count changes only after a successful server response.

## Mobile check
Use DevTools device emulation at 360×800 and 390×844, then check a tablet width. The card grid adapts to the viewport, names wrap, and the switch has a thumb-friendly hit area. For phone testing over the same Wi-Fi, set `$env:HOST = "0.0.0.0"` before starting the server.

## Project structure
```text
README.md
api_contract.md
check_members.py
failure_testing.md
mobile_checklist.md
starter/
  app.py
  members.json
  requirements.txt
  static/
    index.html
    app.js
    style.css
```

## What I learned
- Building REST endpoints with Flask and validating JSON request types.
- Persisting application state with SQLite.
- Updating UI state only after a server confirms a save.
- Handling failed requests and preventing duplicate clicks while a request is pending.
- Creating responsive layouts and accessible switch controls.
