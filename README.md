# Ayleen — OpenAI-connected iPhone web app

This is a **real OpenAI Responses API integration**, not a scripted chatbot. It includes a photorealistic portrait, responsive mobile chat, browser speech playback and microphone dictation where supported. It does **not** include real-time lip-sync video.

## Requirements
- Node.js 20 or later, an OpenAI API key, API billing enabled.
- A computer or cloud Node hosting service to run the server. A standalone iPhone HTML download cannot safely contain an API key.

## Run locally
1. Unzip this project.
2. In the project folder, configure the environment variables from `.env.example` on your host (do not upload a filled-in `.env` publicly).
3. Start with `npm start` (or `node server.mjs`).
4. Visit `http://localhost:3000` on the computer.

## Use on iPhone
Deploy this project to a Node.js-capable hosting service that supports HTTPS, such as Render or Railway. Set `OPENAI_API_KEY`, `OPENAI_MODEL`, and `AYLEEN_ACCESS_PASSWORD` in the hosting dashboard's **secret environment variables**, not in client code. Use the service's generated HTTPS URL in Safari, tap **Access password** and enter your chosen app password, then use Share > Add to Home Screen. Do not send the API key to anyone or paste it into the chat.

## Privacy and limits
- The app sends recent conversation messages to OpenAI to generate replies. `store:false` requests that Responses are not stored as API response objects; provider processing and retention policies still apply.
- No persistent chat database is included. Refreshing the page clears chat; the app password is stored only for the current browser tab session.
- `AYLEEN_ACCESS_PASSWORD` is basic shared-password protection for a personal prototype, not production-grade user authentication. Use full login, rate limiting, HTTPS and budget controls before wider deployment.
- The animated portrait is a still image with simulated movement, **not** real video lip sync. Voice is the device's speech synthesizer, not OpenAI's real-time audio.
- ChatGPT Plus does not include OpenAI API usage; API billing is separate.

## Test
After hosting, send a unique question to Ayleen. If the API key is missing or invalid, the app shows an error rather than pretending to be intelligent.
