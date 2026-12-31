# Mobile testing checklist

- Viewport meta tag is present.
- Grid adapts to narrow screens without horizontal scrolling.
- Switch target is at least 44px high.
- Long names wrap instead of widening the page.
- Test at 360×800 and 390×844, then tablet width.

## Test on a phone
1. Connect the phone and computer to the same Wi-Fi.
2. In PowerShell, from the `starter` folder, run `$env:HOST = "0.0.0.0"`.
3. Start the app with `.venv\Scripts\python app.py`.
4. Open `http://<computer-ip>:5000` on the phone.
