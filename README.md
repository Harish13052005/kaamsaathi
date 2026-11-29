# KAAMSAATHI — Your Voice, Your Rights

KAAMSAATHI is a mobile-first worker-support prototype for India's informal workforce. Its primary journey helps a worker explain an unpaid-wage problem, collect work and payment details one question at a time, confirm the wage calculation, and prepare a complaint draft for their own review.

The app is browser-only: no account, backend, paid API, government integration, or automatic complaint submission. Complaint drafts are not legal advice and are never sent for the worker.

## What it can do

- **Voice-first wage support:** use browser speech recognition for an initial description and each follow-up answer, with visible transcripts, editable text fields, speech acknowledgements, stop controls, and a text fallback.
- **Multilingual interface:** switch between Telugu (`te-IN`), Hindi (`hi-IN`), and Indian English (`en-IN`).
- **Wage tracking:** collect the employer, work type, optional work period, daily wage, days worked, and amount already received. The calculation is `daily wage × days worked − amount received`.
- **Confirm and correct:** review and edit details before creating a complaint. Negative money amounts, invalid numbers, and non-positive or fractional work-day counts are rejected.
- **Complaint drafts:** produce a structured draft with wage totals, copy it, or download it as a TXT file. Nothing is officially filed or shared.
- **Saved records:** save up to 20 wage records and recent help requests in this browser's `localStorage`; view them after refreshing and reopen saved drafts.
- **Worker-rights information:** offers general, non-legal next steps. It does not invent contacts, guarantee outcomes, or claim a complaint was filed.
- **Sample scheme discovery:** filter a small, clearly labelled sample directory by occupation and enter a state and construction-board registration status. Results are suggestions only, not eligibility decisions. Check current rules with the linked official source; state-board information is state-specific.
- **Connectivity and errors:** shows offline status, preserves already saved local records, explains microphone permission errors, and keeps text entry available if voice features are missing.
- **Demo:** **Try Demo** fills sample details for the complete wage-review and complaint flow. A clearly marked fictional example is also shown in the saved-records area when no real records exist. The example is bundled with the app, is not saved to localStorage, and can be loaded to preview the wage calculation and draft.

## Project demo video

The recorded walkthrough below demonstrates the running application and its wage-support flow. The MP4 is stored at [`demo/kaamsaathi-demo.mp4`](demo/kaamsaathi-demo.mp4) (about 46 MiB, 6 minutes 7 seconds).

<video controls width="100%" preload="metadata">
  <source src="https://raw.githubusercontent.com/Harish13052005/kaamsaathi/main/demo/kaamsaathi-demo.mp4" type="video/mp4">
  Your browser does not support embedded video.
</video>

[Open or download the demo video](https://github.com/Harish13052005/kaamsaathi/blob/main/demo/kaamsaathi-demo.mp4?raw=1).

The recording is committed as a project asset so the demo is available with the source. Review it for private or identifying information before publishing the repository.

## Requirements

- Node.js 20.19+ or 22.12+ and npm for local development.
- Docker Engine with Docker Compose for container deployment.
- A modern browser. Speech features vary by browser, operating system, installed voices, device, and connection.

No `.env` file, API key, or external runtime service is required.

## Run locally

From the project directory:

```sh
npm install
npm run dev
```

Open the Vite URL printed in the terminal (normally [http://localhost:5173](http://localhost:5173)).

Run the focused calculations, speech-number parsing, intent-routing, and draft tests:

```sh
npm test
```

Create and preview a production build:

```sh
npm run build
npm run preview
```

## Run with Docker

With Docker Desktop / Docker Engine running:

```sh
.\start.ps1
```

The launcher prints the local URL and any detected LAN URLs before starting Docker Compose. Open one of the printed URLs; stop the container with `Ctrl+C`. To run Compose directly instead, use the exact command below (with no trailing punctuation):

```sh
docker compose up --build
```

If PowerShell blocks the script because of the machine's execution policy, run it for this session with:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\start.ps1
```

Remove the stopped container with:

```sh
docker compose down
```

### Access from another device on your private network

Compose publishes port 8080 on all host interfaces. Start the app with `.\start.ps1`; make sure the phone or other device is on the same trusted Wi-Fi/LAN, and open one of the printed `http://<LAN-IP>:8080` URLs. If needed, find the computer's LAN IPv4 address manually:

```powershell
Get-NetIPAddress -AddressFamily IPv4 |
  Where-Object { $_.IPAddress -notlike '127.*' -and $_.IPAddress -notlike '169.254*' } |
  Select-Object InterfaceAlias, IPAddress
```

Choose the address for the connected Wi-Fi or Ethernet adapter, then open `http://<LAN-IP>:8080` on the other device (for example, `http://192.168.1.25:8080`). If Windows Firewall blocks access, an administrator can add a rule limited to the private profile and local subnet:

```powershell
New-NetFirewallRule -DisplayName "KAAMSAATHI LAN (8080)" -Direction Inbound -Action Allow -Protocol TCP -LocalPort 8080 -Profile Private -RemoteAddress LocalSubnet
```

Remove that optional rule later with:

```powershell
Remove-NetFirewallRule -DisplayName "KAAMSAATHI LAN (8080)"
```

This prototype has no authentication or HTTPS. Use it only on a trusted private network; do not forward port 8080 from your router or expose it to the public internet. Wage records remain in each user's browser profile.

## Try the complete wage journey

### Guided voice or text flow

1. Select Telugu, Hindi, or English.
2. Tap the microphone and describe what happened, or type the description. If the browser recognises a scheme or general-rights question, it opens the matching support section; wage problems continue to the wage questions.
3. Answer the employer/contractor, work type, daily wage, days worked, and amount received questions. You can speak or type each answer. For example, say: “Sita Contractors”, “construction labour”, “six hundred rupees”, “fifteen days”, and “zero received”.
4. Read the transcript and review the confirmation. Correct any value before continuing.
5. Select **Generate my complaint draft**. The app saves the wage entry locally and displays an unsent draft.
6. Copy or download the draft. Open **Saved records** to revisit the wage entry and recent help requests.

The assistant speaks each wage question when a matching browser voice is available. You can stop speech or tap the microphone to interrupt; the transcript and text fields remain editable.

### Demo

1. Select **Try Demo** on the wage screen.
2. The sample shows a construction worker paid ₹700 per day for 12 days, with ₹2,000 received and an estimated ₹6,400 balance.
3. Edit any value and observe the calculation update, then generate the draft.

### Wage calculation acceptance example

For ₹600 per day, 15 days, and ₹0 received, the balance is **₹9,000**. Correcting the daily wage to ₹700 changes it to **₹10,500**. Both cases are covered by `npm test`.

## Voice, network, and privacy limitations

Speech recognition uses the browser Web Speech API. Browser support and recognition quality vary; recognition often needs an internet connection and microphone permission, and typically requires HTTPS or `localhost`. The app requests `te-IN`, `hi-IN`, or `en-IN`, but accents and mixed-language speech may be recognised imperfectly. The visible transcript and text fields let the worker correct recognition errors. Amounts are not automatically submitted. Speech synthesis is used only when the browser has a suitable voice installed; otherwise, the same prompts remain visible on screen.

The app itself can be opened from another device over the private LAN using the printed HTTP URL. However, browsers may block microphone access and speech recognition on a plain-HTTP LAN address because it is not a secure context. Test voice features on `localhost` or serve the app over HTTPS; text entry remains available on the LAN URL.

When offline, saved records remain available in the current browser profile, but recognition and other network-dependent browser speech services may not work. Browser site-data clearing removes local records. Avoid entering sensitive details on a shared device unless you are comfortable with its local storage.

The scheme directory is a **small sample**, not a comprehensive or live eligibility service. PM-SYM information points to [maandhan.in](https://maandhan.in/); construction-worker welfare rules and benefits vary by state. Verify current requirements at the linked source and with the relevant local authority before acting.

## Screenshots

Add current screenshots here when available.
