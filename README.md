# Fortress of Ash

A fan-made, personal-use browser RPG prototype inspired by *Shadow Slave*. It is not affiliated with or endorsed by the author or publisher.

## Play

With Python installed, run this in the project directory:

```sh
python3 -m http.server 8000
```

Open http://localhost:8000. No account or network connection is needed once the local server is running. To run the engine tests, install Node.js and run `npm test`.

Nightmare mode saves after each action. Sleeper mode has two separate slots and one manual restore point per slot: use **Save world** before leaving. Saves live in the browser's local storage and can be lost when browser data is cleared. They are not shared across browsers or devices.

## Play on a phone

Once GitHub Pages is enabled for the repository, open its published URL in your phone's browser. The layout adapts to narrow screens and needs no app installation. Your browser's **Add to Home Screen** option can create a shortcut.

Phone saves stay in that phone's browser; they do not sync with a computer or another phone. Avoid private browsing if you want to keep saves, and be aware that clearing browser data can remove them.

## Prototype scope

Choose male or female, then generate a random name, personality, background, and family; redistribute up to four points; explore branching fortress routes; and receive an Aspect and Flaw if successful. Choices appear five at a time; use the stars to save favorites for the current scene. Some choices require a role, Spell Attribute, equipment, or earlier discovery. There are ten authored survival endings; the time required to explore every route has not yet been measured.

The shared-world roster, assignments, persistent Dream Realm, detailed injury system, and evolving techniques are **not implemented**. Fate is generated and hidden but does not yet influence events. Starting Memories and most Spell Attributes are descriptive for now. Combat uses a provisional `floor(attribute / 2)` modifier to fit the 7–21 total starting stat pool; this replaces the earlier proposed 10-centered scale pending playtesting. Higher trial ranks raise check difficulties, but do not yet change the story or rewards.

## Legacy saves and AI choices

New fortress runs use handcrafted choices rather than AI. Existing saves from the earlier five-scene prototype retain their original scenes and optional AI controls.

At a story decision, enter a free-text action and select **Ask AI**. The interpreter compares it with the four authored choices and suggests an equivalent if one exists. Review the suggestion before confirming; it uses the normal game rules and rolls. The AI cannot create new outcomes or shortcuts yet. If it finds no match, you can revise your idea or use an authored choice. It can misinterpret an action, so check the suggestion before confirming.

### On-device AI (experimental)

In Safari, open a story decision, select **On-device (experimental)** under **AI setup**, type an action, and select **Ask AI**. Confirm the download when prompted. WebGPU, the `shader-f16` feature, and sufficient memory and storage are required; support varies by device and browser. The first run downloads the WebLLM engine and SmolLM2 360M model files from external hosts, which can total hundreds of megabytes. Keep the page open while it loads. The browser may delete cached files, requiring another download. Running the model can be slow or fail on an iPhone due to memory limits. Authored choices remain available if it fails.

The scene and action are processed on your device, not sent to an AI service. The hosts providing the model and engine can see the download request. The small model may misunderstand an action, so always review the suggested choice. This mode has not been verified on every iPhone.

### Online AI (including iPhone)

Deploy the included Cloudflare Worker first; the GitHub Pages game cannot keep an API key secret. This requires a Cloudflare account with Workers enabled, Node.js, and a Google AI Studio project with a Gemini API key. Gemini free-tier availability and quotas depend on the model, region, and project; see [Gemini pricing](https://ai.google.dev/gemini-api/docs/pricing) and your project quota. Charges can apply if billing is enabled.

1. Clone this repository to a computer and open a terminal in its `worker` directory.
2. Run `npx wrangler login` and authorize Cloudflare in your browser.
3. Create a Gemini API key in [Google AI Studio](https://aistudio.google.com/apikey). Run `npx wrangler secret put GEMINI_API_KEY` and paste the key into the prompt, not into source code or chat.
4. Run `npx wrangler deploy` and copy the resulting `https://...workers.dev` address.
5. On your phone, open the GitHub Pages game, open **AI setup** in a story scene, select **Online**, and enter the Worker address. The game remembers it in that browser.

The Worker permits the GitHub Pages origin, uses `gemini-2.5-flash-lite`, limits input and output sizes, and applies approximate per-IP and global per-minute limits in each Cloudflare location. **It is intentionally public and unauthenticated:** anyone can spoof the origin and use the endpoint, and the limits are neither globally strict nor a spending cap. Others can exhaust your quota or cause charges if billing is enabled. Monitor usage and configure billing limits or alerts; disable the Worker or revoke the API key if necessary. If upgrading an existing OpenAI Worker, add the Gemini secret and redeploy; remove the old OpenAI secret if no longer needed.

The game sends the current visible scene, recent events, character details, equipment, and typed action to the Worker and Google Gemini when requested. It does not send the hidden Fate score or enemy statistics. The Worker does not persist requests. Review Google's current Gemini API data-use terms for your tier before using it.

### Local AI

Alternatively, install [Ollama](https://ollama.com/) and a model **on the same device as the browser**. Select **Local** under AI setup and enter the model name and local server origin, usually `http://127.0.0.1:11434`. Configure Ollama's `OLLAMA_ORIGINS` to permit your game's origin and restart Ollama. On a phone, `localhost` refers to the phone itself, not a computer. Normal authored choices work without AI.
