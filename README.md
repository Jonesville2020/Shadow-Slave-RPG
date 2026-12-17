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

Generate a random name, personality, background, and family; redistribute up to four points; survive the fortress trial; fight or evade a creature; and receive an Aspect and Flaw if successful. The five scenes, three Aspects, skill rolls, family backgrounds, and rewards are an intentionally small starting set. The First Nightmare's role and Spell Attributes are randomized.

The shared-world roster, assignments, persistent Dream Realm, detailed injury system, and evolving techniques are **not implemented**. Fate is generated and hidden but does not yet influence events. Starting Memories and most Spell Attributes are descriptive for now. Combat uses a provisional `floor(attribute / 2)` modifier to fit the 7–21 total starting stat pool; this replaces the earlier proposed 10-centered scale pending playtesting. Higher trial ranks raise check difficulties, but do not yet change the story or rewards.

## Optional local AI choices

At a story decision, enter a free-text action and select **Ask local AI**. The interpreter compares it with the four authored choices and suggests an equivalent if one exists. Review the suggestion before confirming; it uses the normal game rules and rolls. The AI cannot create new outcomes or shortcuts yet. If it finds no match, you can revise your idea or use an authored choice. It can misinterpret an action, so check the suggestion before confirming.

This feature requires [Ollama](https://ollama.com/) and a compatible model already installed and running **on the same device as the browser**. Under **Local AI setup**, enter the model's installed name and local server origin (default `http://127.0.0.1:11434`). Ollama must allow the game's browser origin via `OLLAMA_ORIGINS`; for example, on a computer running the GitHub Pages version, configure `OLLAMA_ORIGINS=https://jonesville2020.github.io` before starting Ollama. A locally hosted game needs its own origin instead. Restart Ollama after changing its configuration. Your browser may also require permission for access to a local network service.

The game sends the current visible scene, recent events, character details, equipment, and typed action to this local server only when you ask. It never sends the hidden Fate score or enemy statistics. No external AI provider is used. On a phone, `localhost` refers to the phone itself, not a computer; the AI therefore requires a compatible local Ollama server on that phone. Normal authored choices work without AI on any supported browser. Remote AI servers and cross-device connections are not supported.
