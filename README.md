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

Open https://jonesville2020.github.io/Shadow-Slave-RPG/ in your phone's browser. The layout adapts to narrow screens and needs no app installation. Your browser's **Add to Home Screen** option can create a shortcut.

Phone saves stay in that phone's browser; they do not sync with a computer or another phone. Avoid private browsing if you want to keep saves, and be aware that clearing browser data can remove them.

## Prototype scope

**Start a new world to play the expanded campaign.** Existing saves continue their original story; starting over replaces only the selected slot.

Choose male or female, then receive a random identity, personality, background, family, and starting Attributes. Eight numerical stats share 7–21 starting points, with at most four point transfers. Choices appear five at a time; stars save favorites separately for each scene.

- **12 assigned First Nightmares**, each with three staged decisions and **12 distinct survival endings (144 total)**. Successful aid, investigation, force, and evasion unlock different ending attempts. Failed final attempts kill the character.
- **100 assigned Aspects**, spanning melee, utility, healing, sabotage, ranged, elemental, and buff categories. Each has a distinct paired Flaw with an active stat-check penalty. Appraisal influences the assignment; Divine Aspects remain exceptionally rare.
- **200 Spell Attributes**, drawn randomly at creation and earned without duplicates from matching quests or particular creature kills. Each adds a stated bonus to checks.
- **An ongoing waking-world hub**, with work, credits, training, field dressings, and a calendar. The winter solstice forces Sleepers into one of **six Dream Realm starts**, each with its own shelter, quest, creature, and gateway.
- **Turn-based Dream Realm combat**, reactions, retreats, critical injuries, deliberate core harvesting/absorption, rare charm Memory drops, region travel, and gateway escape. Returning through a gateway Awakens a Sleeper, unlocks essence, and permits later Dream Realm visits.
- **A continuing world clock after death**: successors begin with a new identity and no inherited belongings, while completed milestones remain in the world journal.

Aspect mechanics are deliberately compact: strikes deal damage in combat, healing restores health, and other abilities prepare a bonus to the next specified stat check. All cost two stamina; the initial Sleeper ability does not require essence. Flaws apply to every check using their named stat. Divine core progression is provisional.

This is a playable content-and-progression foundation, not a finished adaptation. The simultaneous character roster, soldier assignments, detailed injuries, Echo companions, advanced Nightmare trials beyond Awakening, evolving techniques, and truly dynamic story generation are **not implemented**. Starting family charms are keepsakes without active effects. Fate is hidden but does not yet influence events. Numerical check modifiers are `floor(score / 2)` through 20, then increase by one per five points, before Attribute, Memory, and Flaw adjustments. Higher First Nightmare ranks change difficulty, not the authored plot or guaranteed rewards. Replay duration and balance have not been established.

## Legacy saves and AI choices

New campaign runs use handcrafted choices rather than AI and require no model download or API setup. Existing fortress saves retain their routes; saves from the earlier five-scene prototype also retain optional AI controls.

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
