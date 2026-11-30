# Bolo Khata

A voice-first udhaar (credit) ledger for kirana shopkeepers. The shopkeeper speaks; the app logs the entry and speaks back. No forms, no login, no backend, **no API keys**.

## Run it
Open `index.html` in **Chrome** (Android or desktop) and allow the microphone. Or serve it locally:

```
python3 -m http.server 8000   # then open http://localhost:8000
```
Safari and Firefox have weak or no speech recognition; use the "Type instead" box there. To host it, enable GitHub Pages on the `main` branch.

## Say this (Hindi, Hinglish or English)
| You say | It does |
|---|---|
| "Sharma ji, do sau chalis, udhaar" | Adds ₹240 owed by Sharma ji |
| "Sharma ji ne paanch sau diye" | Records a ₹500 payment |
| "Sharma ji ka kitna baaki hai?" | Reads out one balance |
| "Aaj kiska paisa baaki hai?" | Reads the top 3 and shows the full list |
| "Sharma ji ko yaad dilao" | Opens WhatsApp with a polite reminder |
| "Wapas" | Undoes the last entry |

## When things go wrong
- **Silence:** after 5 s says "Kuch sunai nahi diya"; after 2 misses it opens the Type box.
- **Low confidence (< 0.6), one-word input, or amount over ₹5,000:** repeats it back and saves only on "haan".
- **Missing amount or name:** asks one short question ("Kitne rupaye?" / "Kiska khata?").
- **Similar names:** fuzzy match (Sarma = Sharma); if two are close, asks "A ya B?" (answer by name, "pehla" or "doosra").
- **Mixed language:** understands digits, Hindi words, English words, Devanagari, and dedh / dhai / sawa.

## Files
`index.html`, `style.css`, `app.js` (parser + UI), `test.js` (`node test.js` checks the parser).

## Limits
- Uses the browser's built-in speech API (hi-IN), so accuracy depends on the browser and needs internet in Chrome.
- Data lives only in the browser's `localStorage`. The WhatsApp reminder is a text link, not a voice note.
- Spoken replies use the device's Hindi voice, so Roman-script Hindi may sound unnatural on some phones.

MIT licensed.
