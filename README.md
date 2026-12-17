# DS Print Queue

Upload a customer's zip, preview every PDF / Word file read-only, and print one at a time.

## Run

```bash
npm install
npm run dev          # development
npm run build && npm start   # for daily use on the shop PC
```

## Exact Word preview (LibreOffice)

Word files cannot be previewed accurately in a browser, so when you open one the app converts it to PDF and shows
that PDF. What you see (and print) is the real layout, with correct page breaks, headers, footers and page count.

1. Install LibreOffice from https://www.libreoffice.org
2. Run the app on that same computer (`npm run build && npm start`).

- The **Exact preview** button in the top bar turns this on or off for Word files (on by default).
- **Prepare all** in the sidebar converts every Word file in the background so each one opens instantly.
- If LibreOffice is missing, the app shows a message and falls back to an approximate preview (.docx only).
- If LibreOffice is installed somewhere unusual, set `SOFFICE_PATH` to the full path of `soffice` / `soffice.exe`.
- This does not work on Vercel (no LibreOffice there). Everything else does.

## Shortcuts

- Up / Down: previous / next file
- Ctrl+P: print the current file only
