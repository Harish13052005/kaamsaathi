# KAAMSAATHI — Your Voice, Your Rights

KAAMSAATHI is a mobile-first prototype that helps informal workers in India organise unpaid-wage details and prepare a complaint draft. It runs entirely in the browser: there is no backend, account, paid API, government integration, or automatic complaint submission.

## Features

- Guided wage report in Telugu, Hindi, or Indian English.
- Browser speech recognition, visible transcripts, editable text answers, and spoken acknowledgements when a suitable voice is installed.
- Wage, days worked, amount received, and estimated balance calculations with non-negative input validation.
- Editable confirmation details, an optional worker name and work period, and a structured complaint draft.
- Copy and download actions, plus saved recent wage records in the browser's `localStorage`.
- A clearly labelled **Try Demo** scenario for testing the full journey.
- Docker Compose deployment using a production Vite build served by Nginx.

## Requirements

- Node.js 20.19+ or 22.12+ and npm for local development.
- Docker Engine with the Compose plugin for container deployment.
- A modern browser. Speech features require browser support; microphone access typically requires HTTPS or `localhost`.

## Local development

```sh
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`). To create and preview the production build:

```sh
npm run build
npm run preview
```

No `.env` file or API key is needed.

## Docker

From the project directory, build and start the production container:

```sh
docker compose up --build
```

Open [http://localhost:8080](http://localhost:8080). Stop it with `Ctrl+C`; to remove the stopped container, run `docker compose down`.

## Try the demo

1. Select Telugu, Hindi, or English in the top-right language menu.
2. Select **Try Demo**. Sample details are filled in and the app opens the editable confirmation.
3. Check the employer, ₹700 daily wage, 12 days, and ₹2,000 received. The estimated balance is ₹6,400.
4. Choose **Generate my complaint draft** to see the draft and save the wage record in this browser.
5. Try **Copy complaint** or **Download TXT**, then check the saved-records card.

To try the guided flow, start a new report and enter the initial note, then answer the employer, daily wage, days worked, and amount received questions. For each question you may speak or type; check the visible transcript and values before continuing.

## Browser voice limitations and privacy

Speech recognition uses the browser's Web Speech API and depends on the browser, device, selected language support, microphone permission, and often an internet connection. The app requests `te-IN`, `hi-IN`, or `en-IN`; actual recognition quality and support vary. Mixed-language speech may be recognised imperfectly. A text input is available for every answer so transcripts and amounts can be corrected. Speech synthesis uses an installed matching browser voice when available; otherwise, the on-screen prompts remain available.

The browser stores wage records and drafts in `localStorage`. They remain in this browser profile unless the browser's site data is cleared. Do not use a shared device for sensitive details unless you are comfortable with its local storage. **Your records stay in this browser in this prototype.** No complaint is officially submitted, and the app does not connect to any government service.

## Screenshots

Screenshots can be added here when available.
