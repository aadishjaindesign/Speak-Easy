# Speak Easy

A 30-day spoken English practice app (Next.js) by Jains Computer, Jhotwara, Jaipur.

## Run it

```bash
npm install
npm run build && npm start     # http://localhost:3000
npm run dev                    # while changing code
npm test                       # checks the game content
```

Firefox, Chrome and Edge all work, also with the microphone.
On other phones or computers, the microphone works only when the site is on `https`.

## Voice

- Every spoken line of the course is recorded in `public/voice` (Kokoro, free and open source).
- New lines are spoken in the same voice by `/api/tts` and kept in `data/voice`. The model is in `.voice-model` (about 310 MB) and downloads itself if missing.
- Changed a line in `lib/days.js`? Run `npm run voice` (needs ffmpeg). It only makes the new clips. Then restart the server.
- To change the voice or speed, edit `lib/clip.js`, empty `public/voice` and run `npm run voice`.

## New questions every time

- Each time a student opens a task, they get a set they have not seen. Different students get different sets first.
- Sets are in `data/day-1.json` to `data/day-30.json`, and game content is in `data/games.json`. You can open and edit these files.
- While the app is open, `lib/maker.js` asks Google Gemini for new sets, checks them with a second request, and saves only the good ones. It aims for 10 sets a day topic and adds more as students use them.
- `npm run questions` fills the bank right now. It is safe to stop and run again.
- Without internet, or when the free limit is used up, the app uses the sets already saved.

## Backup

Students and scores are stored in the browser only. On the Teacher page, "Save backup" downloads one file with everything, and "Restore backup" brings it back, also on another computer. Restoring never deletes a student; the newer record of each student stays.

## Microphone

- The browser only records. Speech is turned into text on this computer (`scripts/hear-worker.mjs`), so it works in Firefox, Chrome and Edge, and no recording leaves the computer.
- It uses NVIDIA Parakeet TDT 0.6B v2 (free, CC BY 4.0) and Silero VAD (free, MIT). They are in `.voice-model/parakeet` (about 660 MB) and download themselves if missing.
- In a conversation the microphone turns itself off after about 2 quiet seconds. In "Speak freely" it waits 6 seconds, so students can think.
- No text appears? Check that the microphone is not muted in the computer's sound settings, and that the browser is allowed to use it.

## Google Gemini key (free)

Put the key in `.env.local` as `GEMINI_API_KEY=...`. The app only uses models that have a free tier (see `lib/gemini.js`).
Do not turn on billing for the key's project in Google AI Studio. Without billing, Google cannot charge anything.
Student answers in conversations are sent to Google.

## Where things are

`lib/days.js` course content · `lib/scoring.js` scores · `components/` screens · `app/api/` server · `app/globals.css` design

Student data is stored in the browser (localStorage), so each device has its own.
