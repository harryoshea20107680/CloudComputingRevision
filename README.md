# Cloud Computing 1 Revision

216 questions across 12 topics, including MCQs, written answers with model answers and self-marking, flashcards, mock quizzes, searchable study notes and saved progress.

## Run locally

Install **Node.js 20 or newer**, then run the following commands.

```sh
git clone https://github.com/harryoshea20107680/CloudComputingRevision.git
cd CloudComputingRevision
npm start
```

Open **http://127.0.0.1:3000**. Stop the server with **Ctrl+C** in the terminal running it.

The app has no npm dependencies and runs directly after cloning. No `npm install` is needed. Internet access is unnecessary once the repository is downloaded.

To start it again later, open a terminal in your cloned `CloudComputingRevision` folder and run `npm start`.

If port 3000 is busy, choose another port.

```sh
PORT=3001 npm start
```

On Windows PowerShell, use `$env:PORT=3001; npm start`. Open the address printed by the server.

Alternatively, open `offline.html` directly in your browser. Keep the `public` folder for PDF links.

## Study modes

- **Practice questions** include multiple-choice and written questions with explanations and model answers.
- **Flashcards** let you recall, reveal and rate your confidence.
- **Mock quizzes** use 16 MCQs worth 64 marks and three self-marked written answers worth 36 marks. The three written questions and selectable timer are practice settings.
- **Study notes** provide searchable course material and the original PDF.
- **Progress** tracks your attempts and supports export/import.

## Saved progress

Progress stays in your browser. Keep using the same browser, host and port to retain access to it. Export your progress before clearing browser data or changing devices.

## Editing content

After editing the question bank or notes, regenerate the app content.

```sh
npm run build
```

Browser visual checks have not been completed.
