# DS Print Queue

Upload a customer's zip, preview every PDF / Word file read-only, and print one at a time.

## Run

```bash
npm install
npm run dev          # development
npm run build && npm start   # for daily use on the shop PC
```

## Word -> PDF conversion (optional)

Conversion uses **LibreOffice**, which runs on the computer hosting the app.

1. Install LibreOffice from https://www.libreoffice.org
2. Run the app on that same computer.

If LibreOffice is installed in a non-standard place, set `SOFFICE_PATH` to the full path of `soffice` / `soffice.exe`
(for example in `.env.local`).

Conversion will **not** work on Vercel, because serverless hosting has no LibreOffice. Everything else (upload,
preview, search, page count, print) works anywhere.

## Shortcuts

- Up / Down: previous / next file
- Ctrl+P: print the current file only
