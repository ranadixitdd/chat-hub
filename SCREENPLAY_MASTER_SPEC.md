# CHAT HUB — AI SCREENPLAY ENGINE SPECIFICATION & MASTER REFERENCE

> **Product Scope:** Authoritative technical specification, legacy audit, verified screenplay reference, multi-feature showcase episode, beginner guide, and validation checklist for **Manhwa Chat Hub** (`v3.3.2+`).
> **Runtime Sources Audited:** `app.js`, `system-windows.js`, `sakuga-vfx/chathub-vfx.js`, `index.html`, `storage.js`, `README.md`, `llms.txt`, and `scratch/test_master_prompt.js`.

---

## PART 0 — DUAL-TIER PROMPT ARCHITECTURE (CLIPBOARD & PLATFORM SAFETY)

Because browser clipboards, textarea controls, and AI web chat input boxes impose practical size and token limits, Chat Hub separates its prompt specification into two synchronized artifacts:

1. **Part A — Compact Master Prompt (`generateStudioAssetMarkdown()` in `app.js`):**
   - Triggered by **🎬 2. Copy Master AI Prompt** inside the Studio Modal and Asset Manager.
   - Dynamically injects the active **Cast**, **POV alignment**, **Custom Media Vault labels**, **7 Themes**, **18 Frames**, **36 SVG Icons**, **32 Built-in Stickers**, **11 Sound IDs**, **42 Visual Bursts**, **All 13 `[SYS_*]` tags**, **6 Genre Blueprints**, **3 Parser-Verified Mini-Examples**, and the **Validation Checklist**.
   - Aggressively compacted (~9.7 KB / ~108 lines with default cast) so copy/paste into ChatGPT, Claude, or Gemini never truncates.
2. **Part B — Full Documentation & Reference (`SCREENPLAY_MASTER_SPEC.md`, this file):**
   - Complete engineering & screenwriting specification with exhaustive parameter tables, parser edge cases, `[PROPOSED FEATURE]` boundaries, a full **Feature Showcase** episode, a 34-topic **Beginner Guide**, and the **Future Update Protocol**.

---

## PART 1 — COMPLETE AUDIT OF LEGACY MASTER PROMPT & STUDIO DOCS

Every item below was verified directly against `parseScriptLinesToMessages()` (`app.js`), `parseSysWindowLine()` (`system-windows.js`), and `renderSystemWindowElement()` (`system-windows.js`).

### 1.1 Critical Bugs, Contradictions & False Claims Found (Now Fixed)

| Category | Legacy Defect Found | Verified Reality in Codebase | Resolution Applied |
|---|---|---|---|
| **Length & Dead Code** | `generateStudioAssetMarkdown()` previously emitted ~15,564 chars while `genreBlueprintPresets` (6 genres) and `activePromptDirectorGenre` / `Length` sat partially orphaned. | Tight tabular syntax + dynamic `genreBlueprintPresets` loop cuts size to ~9.7 KB while adding more features cleanly. | Compacted `generateStudioAssetMarkdown()` & synced all 6 blueprints. |
| **Broken Test Suite** | `scratch/test_master_prompt.js` expected 6 old section headers (`STYLE 1`..`STYLE 6`) and **failed** out of the box after commit `5fa1bec`. | Old 6-style headers were removed earlier without updating `scratch/test_master_prompt.js`. | Rebuilt `test_master_prompt.js` to validate the live Compact Master Prompt AND parse every example & showcase line in VM. |
| **False Auto-Pause Claim** | Legacy prompt claimed: *"Auto-play pauses cleanly on `[CHOICE]` and `[SYS_QUEST]`."* | False in `playNextStep()` (`app.js`): ONLY `msg.type === 'choice'` sets `isCinemaWaitingForChoice = true` (8s timeout unless Step Mode ON). `[SYS_QUEST]` parses as `syswindow` and advances after scaled hold (`3.5s–5.2s`). | Corrected spec & Compact Prompt to state exact behavior accurately. |
| **Style 1 Unlisted Cast Violation** | Prompt enforced *"NEVER invent unlisted characters"*, yet Example Style 1 injected `[Gian:...]` even when default studio cast was `[Nobita, Doraemon, Shizuka]`. | `parseScriptLinesToMessages()` auto-created an unlisted character `c_auto_*` for `Gian`. | Fixed Example A to dynamically use active `squadPartners` so zero unlisted speakers appear. |
| **Style 2 Non-Boosting Shop Gear** | Style 2 `[SYS_SHOP]` wrote `Demon King's Daggers (80,000 G, LEGENDARY)` with **no stat text**, so `parseItemEffects()` returned `bonuses: []`. Buying & equipping gave `+0 ATK`. | `parseParenItemToken()` puts unrecognized comma tokens inside parens into `meta`; `parseItemEffects()` extracts stats like `ATK +240`. | Added `ATK +240`, `Instant 100% HP & Mana`, and `ATK +500` in Shop examples. |
| **Style 3 Invalid Sprite + Angry Confession Bug** | Style 3 used `[Nobita:bored]` (no default `bored` sprite) and `-> Nobita: 💖 Meet me at the rooftop tomorrow!`. | Because `msgBody.includes('!')` runs BEFORE `💖` in auto-emotion fallback (`app.js`), the romantic confession turned into `Nobita:angry`! | Fixed to `[Nobita:cry]` + explicit `[Nobita:love:sparkle]:` inside every `->` branch. |
| **Invalid Sticker & Banner Syntax in UI/Docs** | `index.html` (`About -> Things to Know`), `README.md`, and `llms.txt` showed `[BANNER: ...]`, `[SCENE: WhatsApp Group]`, `[Doraemon:smug]`, and `[Doraemon:laugh]: [STICKER: Dorayaki Feast]`. | `[BANNER:]` is **unsupported** (`[SYSTEM:]` is valid); `[SCENE:]` only accepts `whatsapp\|chatgpt\|gemini`; `smug` is NOT in `validExprs`; `[Doraemon:laugh]: [STICKER: ...]` renders literal bracket text instead of a sticker (`STICKER` must be inside the left bracket). | Fixed `index.html`, `README.md`, `llms.txt`, and documented strict syntax. |
| **Missing Stickers / Icons / Frames / Tags** | Old prompt listed only 16 of 32 built-in stickers, 20 of 36 SVG icons, omitted `frame=none`, omitted `[SPEED: Nx]`, omitted `:FAST`/`:SLOW`, and omitted `accent=` / `badge=` modifiers. | Verified 32 `builtInStickers`, 36 `NEON_SVG_ICONS`, 18 `BUILT_IN_FRAMES`, 8 `applyOptionalTagModifiers` keys, and `[SPEED: 0.4..8.0]`. | All complete lists added to both Compact Prompt & Full Spec. |
| **Parser Subtle Quirks** | 1) `[Name:angry:shock]` assigns `shock` to `explicitExpr`, not `explicitSfx`. 2) `:LEFT`/`:RIGHT` tags are parsed into a dead local variable and ignored. 3) Standalone `[IMAGE: label]` skips Vault lookup (`[Name:IMAGE]: label` does Vault lookup). 4) AI filter mentions `Claude`/`Copilot`, yet `[SCENE:]` only renders `whatsapp\|chatgpt\|gemini`. | Confirmed in `parseScriptLinesToMessages()`, `getEffectiveSideForMessage()`, and `switchAppMode()`. | Explicitly documented every restriction below so writers avoid silent traps. |

---

## PART 2 — COMPLETE VERIFIED FEATURE REFERENCE

> **Standard Entry Format:** What it does -> Exact syntax -> Parameters/options -> Example -> When to use it -> Important restrictions.
> **Spec Integrity:** Features not implemented in the current screenplay parser are explicitly badged **`[PROPOSED FEATURE]`** and never presented as live syntax.

---

### Section 1: Chat Hub Identity & Purpose
**Chat Hub** (Manhwa Chat Hub) is a vertical & landscape anime/manhwa chat screenplay studio simulating **WhatsApp**, **ChatGPT**, and **Google Gemini** inside one unified timeline. It combines sprite expression wardrobes, synthesized Web Audio + Sakuga comic canvas VFX, Interactive System Windows, an RPG economy (Coins, Quests, Bag, Gear stats, Consumables), Cinema auto-playback with adaptive typing indicators, Step Mode, and Pure View screen capture (`H` key) for YouTube Shorts, TikTok, and Reels.

### Section 2: Core AI Role
When generating scripts for Chat Hub, the AI acts simultaneously as:
1. **Showrunner / Screenwriter:** Crafts punchy vertical hooks, brisk comic/dramatic timing, sharp character voices, and retention cliffhangers.
2. **Strict Compiler Target:** Emits clean 1-line commands matching Chat Hub's regex parser (`parseScriptLinesToMessages` + `parseSysWindowLine`) with zero conversational chatter or markdown code fences.

### Section 3: Screenplay Output & Strict Formatting Rules
- **What it does:** Ensures pasted scripts import cleanly into **Dialogue Script Editor** with zero skipped lines or broken brackets.
- **Exact rules:**
  1. Output raw lines ONLY — no preamble (*"Here is your script:"*), no outro, no ``` code fences.
  2. One command per line (`\n`-separated).
  3. Always put `:` after the closing `]` on character lines (`[Nobita:cry]: Help!`).
  4. Never use markdown bullets (`-`, `*`, `1.`) before screenplay lines (though `Title:`, `Episode:`, `Chapter:` auto-convert to `[SYSTEM: ...]`).
  5. Note on auto-split: If dialogue and a directive share a line, the parser tries to split before `/delay`, `pause`, or known `[TAG]` directives and after `[.!?")]\s+[Tag]:`. Never rely on packing; always emit explicit newlines.

---

### Section 4: Character & Cast System
- **What it does:** Controls speaker identity, bubble alignment (Left vs Right), bubble accent color, vocal pitch, and expression avatars.
- **Exact syntax:** `[CharacterName]: dialogue` or `[CharacterName:expr]: dialogue`
- **Parameters / options:**
  - Case-insensitive exact or prefix match against Studio Cast (`characters` array).
  - Default Cast at boot: `Nobita` (Right / POV), `Doraemon` (Left), `Shizuka` (Left), plus AI apps `ChatGPT` & `Gemini` (Left in their own app scenes). Users may also add custom or Marketplace characters.
- **Example:**
  `[Nobita:shock]: Wait, who gave you my private key?!`
- **When to use it:** Every spoken line in the episode.
- **Important restrictions:**
  - **Strict AI Cast Constraint:** AI writers MUST ONLY use characters listed in Section 1 of the copied Master Prompt. Do not invent parents, teachers, cops, or narrators.
  - Unlisted names in *manual* pastes auto-create placeholder circular SVGs (2-letter monogram + `⚡`), alternating left/right — undesirable for curated sprite episodes.

### Section 5: Character Personality / Voice Bible
- **`Nobita` (Default POV / Right):** Anxious, reactive, clumsy, dramatic overreactions (`:cry`, `:shock`), soft spot for Shizuka.
- **`Doraemon` (Default Left):** Sarcastic 22nd-century guardian cat; impatient mentor; weak only to Dorayaki pastries and mice.
- **`Shizuka` (Default Left):** Warm, diplomatic, sharp when teasing; balances chaos or triggers romantic tension (`:love`, `:sparkle`).
- **`Gian` (Optional Cast Left):** Loud, ALL-CAPS intimidation (`:angry:punch`), surprisingly loyal or superstitious underneath.
- **`ChatGPT` (`[SCENE: chatgpt]` Left):** Deadpan analytical strategist giving hilariously over-specific probability breakdowns.
- **`Gemini` (`[SCENE: gemini]` Left):** Forensic lore scanner and cross-examiner exposing secrets across timelines.
- **Custom / Marketplace Cast (`Kaito`, `Hana`, `Kenji`, `Ren`, `Cassian`, `Valerie`, `Sylvie`, etc.):** Preserve each character's exact name spelling and match dialogue tone to their available expressions.

---

### Section 6: Character Expression System
- **What it does:** Swaps the speaker's avatar sprite (`getCharacterAvatarForExpr`), adds bubble CSS effects (`bubble-angry`, `bubble-shock`, `bubble-love`, `bubble-cry`, `bubble-whisper`), fires expression sound synthesis (`triggerExpressionEffects`), and renders Sakuga canvas particles/stamps (hearts, tears, anger veins, halftone shock bursts, lightning).
- **Exact syntax:**
  - Canonical: `[Name:expr]: dialogue`
  - Accepted parser aliases: `Name (expr): dialogue`, `Name [expr]: dialogue`, `Name: (expr) dialogue`
- **Parameters / options:**
  - **6 Universal Default Sprites (generated for all characters):** `normal`, `cry`, `shock`, `angry`, `love`, `laugh`
  - **31 Parser-Accepted Expression Keys (`validExprs`):** `normal`, `cry`, `laugh`, `angry`, `shock`, `love`, `whisper`, `smirk`, `shadow`, `combat`, `rage`, `panic`, `blush`, `wink`, `scheming`, `creepy`, `proud`, `tea`, `disdain`, `pout`, `confused`, `flustered`, `evil`, `scared`, `serious`, `sigh`, `bored`, `happy`, `sad`, `surprise` *(plus any custom expression key defined in `char.expressions` — e.g., Asset Manager custom uploads).*
  - *Audit Note:* `smug` and `bliss` are recognized by Sakuga VFX & old preset drafts (`loadDemoScriptIntoModal`), **but are NOT in `validExprs`**, so unless a character has a custom `smug` or `bliss` sprite key uploaded, the parser falls back to `normal` / `!` auto-detection. Prefer `smirk` or `happy`/`love` unless custom sprites exist.
- **Example:**
  `[Shizuka:love]: Nobody else knows I'm still awake.`
- **When to use it:** On almost every dialogue line to keep avatar acting dynamic and trigger matching comic VFX.
- **Important restrictions:**
  - **Always tag expressions explicitly:** If omitted, `parseScriptLinesToMessages()` inspects body emojis/punctuation — and because `msgBody.includes('!')` is checked *before* `?!`, `💖`, `😍`, `😭`, **any untagged text ending with `!` (even `I love you!`) defaults to `angry`!**
  - Sprites not uploaded on a character fall back cleanly to `normal` avatar while still playing CSS/Sakuga animation when mapped in `triggerExpressionEffects`.

---

### Section 7: Chat Modes (WhatsApp Sub-Threads)
- **What it does:** Switches WhatsApp between Squad Group Chat, 1-on-1 Private DM, and Global Broadcast Channel while preserving isolated message streams per thread (`waChatModeStreams`).
- **Exact syntax:**
  - `[CHAT: group]`
  - `[CHAT: private: PartnerName]` *(alias: `[CHAT: pvt: PartnerName]` or `[CHAT_MODE: private: PartnerName]`)*
  - `[CHAT: global]`
- **Parameters / options:**
  - `PartnerName` must match a WhatsApp Cast member name or ID (displayed in WhatsApp top header; speaker alignment forces Partner LEFT and POV owner RIGHT inside private DM; sender names hide in private mode like real WhatsApp 1-on-1).
- **Example:**
  ```text
  [Nobita:cry]: Shizuka, check your private DM right now!
  /delay 2sec
  [CHAT: private: Shizuka]
  [Nobita:shock]: Don't reply in the group chat—Doraemon is watching the logs.
  ```
- **When to use it:** Moving between open squad chaos (`group`), secret confessions/whispers (`private: Name`), and server-wide Hunter/World notices (`global`).
- **Important restrictions:**
  - Always put `/delay 1.5s–2.5s` after the last bubble *before* `[CHAT: ...]` so the viewer finishes reading before the room transitions.
  - Note: Typing `[SCENE: WhatsApp Group]` is **INVALID** — use `[CHAT: group]`.

### Section 8: App / Scene Switching
- **What it does:** Triggers the realistic mobile app-switcher overlay, plays the whoosh sound, isolates streams so messages never leak between apps (`appSceneStreams`), and switches theme/chrome between WhatsApp, ChatGPT, and Google Gemini.
- **Exact syntax:**
  - `[SCENE: whatsapp]` / `[SCENE: chatgpt]` / `[SCENE: gemini]`
  - Optional alias & inline transition hold: `[APP: chatgpt]` or `[SCENE: chatgpt : 3s]`
- **Parameters / options:** ONLY `whatsapp`, `chatgpt`, `gemini` are valid targets (`claude` and `copilot` are NOT implemented scenes).
- **Example:**
  ```text
  [Nobita:angry]: Wait—his story makes zero mathematical sense.
  /delay 2.2sec
  [SCENE: chatgpt]
  [Nobita]: ChatGPT, calculate how fast someone runs carrying 40 boxes of Dorayaki.
  /delay 2sec
  [ChatGPT]: Estimated top speed: 4.2 km/h. His "I sprinted away" alibi is 99.7% false.
  /delay 2.2sec
  [SCENE: whatsapp]
  ```
- **When to use it:** Mid-episode fact-checking, tactical planning, conspiracy verification, or multitasking jokes.
- **Important restrictions:**
  - **NEVER** put `[ChatGPT]` or `[Gemini]` inside WhatsApp (`group`/`private`/`global`). Always enter their scenes via `[SCENE: chatgpt]` or `[SCENE: gemini]` and exit with `[SCENE: whatsapp]`.
  - Preceding `/delay 2sec` gives viewers time to read the last bubble before the app switcher covers the screen.

---

### Section 9: Dialogue System
- **What it does:** Renders left/right aligned chat bubbles (or comic boxes), triggers typing indicators on LEFT speakers and letter-by-letter composer typing on RIGHT (POV) speakers, and applies adaptive reading pauses (`~1.6s–3.2s` at `1.0x`).
- **Exact syntax:**
  - Standard: `[Name:expr]: dialogue text`
  - With Web Audio SFX: `[Name:expr:sfx_id]: dialogue text`
  - With Speed Modifier: `[Name:expr:FAST]: text` (`750ms` hold, instant pop skipping typing animation) or `[Name:expr:SLOW]: text` (`3200ms` hold)
- **Example:**
  `[Doraemon:angry:boing:FAST]: RUN NOW QUESTIONS LATER!!`
- **Important restrictions:**
  - `:LEFT` / `:RIGHT` bracket tokens are accepted by regex **but ignored at runtime**; side alignment is strictly governed by Cast `side`, Chat Mode, and App Mode (`getEffectiveSideForMessage`).
  - Consecutive messages from the **same speaker + same side + same expression** visually group together unless separated by another speaker, `[SYSTEM:]`, or a different expression.
  - *Quoted Reply note:* UI editing supports `replyToId`, **but there is no screenplay script tag for quoted replies** (`[PROPOSED FEATURE]`).

---

### Section 10: SFX System (Web Audio Synthesizer)
- **What it does:** Plays crisp procedural Web Audio sound effects synchronized with a bubble arrival or avatar tap, with screen shake on impact sounds.
- **Exact syntax:** `[Name:expr:sfx_id]: dialogue text` (can also combine with `:sfx` burst or UI sticker pairing).
- **Parameters / options (11 built-in SFX IDs):**
  - Combat: `punch` (alias `hit`), `boom` (maps to `vineboom` in screenplay parser!), `sword` (alias `cut`)
  - Drama: `vineboom`, `sting`, `shock` *(quirk — see restriction!)*, `scifi`
  - Comedy & UI: `boing`, `sad`, `sparkle`, `pop`
  - Custom uploaded sounds: `sound_<id>` (when referenced by exact ID)
- **Example:** `[Nobita:angry:sword]: Shadow Fang Draw!!`
- **When to use it:** Emphasizing punches, revelations, magic sparkles, comedic drops, or quest alarms on normal dialogue bubbles.
- **Important restrictions:**
  - **Parser Quirk (`:shock`):** Because `shock` is listed in `knownExprs` and NOT in `knownSounds`, `[Name:angry:shock]: text` sets expression=`shock` instead of SFX=`shock`! However, any text bubble with `:shock` expression **automatically** plays `playShockSound()` via `triggerExpressionEffects()`. Use `:vineboom:`, `:sting:`, `:punch:`, etc. for explicit 3rd-tag audio.
  - Debounce: Synth SFX throttle within `65ms` to prevent clipping when rapid bursts fire.

### Section 11: Visual Manga SFX
- **What it does:** Renders a bold yellow/black tilted manga impact card (`type: 'sfx'`), shakes the phone frame, triggers Sakuga canvas slashes/halftone bursts/lightning/stamps, and plays matching impact audio automatically.
- **Exact syntax:** `[Name:sfx]: 💥 TEXT` (aliases: `:BURST`, or `[Name:expr:sfx_id:sfx]: TEXT`)
- **Parameters / options (42 built-in bursts matched cleanly for audio/VFX):**
  - **Combat:** `👊 POW!!`, `💥 BAM!!`, `💢 CRITICAL HIT!!`, `💥 K.O.!!`, `🥊 ORA ORA!!`, `⚔️ CLASH!!`, `🩸 SLASH!!`, `🛡️ BLOCKED!!`, `🔨 BONK!!`, `💫 SMACK!!`, `💨 WHOOSH!`, `⚡ CRACKLE!!`
  - **Drama:** `⚡ NANI?!`, `❗ WAIT WHAT?!`, `🤫 PLOT TWIST!!`, `😰 PANIC!!`, `💔 HEARTBREAK...`, `👀 GULP...`, `💀 OMAE WA MOU...`, `⚠️ MENACING (ゴゴゴ)`, `❄️ SHIVER...`, `👀 STARE...`
  - **Comedy:** `🤣 BWAHAHA!`, `🤡 BRUH...`, `😭 EMOTIONAL DAMAGE!!`, `🫣 SHEESH!!`, `💀 RIP!!`, `🏃 YEET!!`, `🤡 CAP!!`, `🗿 CHAD SILENCE`, `🪗 BOING!!`, `😭 WAAAHH!!`, `💨 NIGERUNDAYO!!`
  - **Aura / Power:** `👑 ARISE!!`, `⬆️ LEVEL UP!!`, `🔥 AWAKEN!!`, `⚡ BANKAI!!`, `🌀 PLUS ULTRA!!`, `🌌 DOMAIN EXPANSION!!`, `⚡ 100% POWER!!`, `👁️ SHARINGAN!!`, `🟦 SYSTEM QUEST!!`
- **Example:**
  ```text
  [Doraemon:sfx]: ⚡ NANI?!
  ```
- **When to use it:** Peak comic impacts, anime power awakenings, sword clashes, dramatic stings.
- **Important restrictions:** `:sfx` overrides text-bubble styling into an impact burst card (`sfx-burst-bubble`). Put spoken sentences on a separate dialogue line `[Name:expr:sfx_id]: sentence`.

---

### Section 12: Stickers
- **What it does:** Sends a visual reaction sticker card (`type: 'sticker'`), plays paired sound + Sakuga sticker shockwave & comic stamp (`HAHA!!`, `NANI?!`, `R.I.P!!`, etc.), and swaps the sender's expression sprite.
- **Exact syntax:** `[Name:STICKER]: sticker_label` (or `[Name:expr:STICKER]: sticker_label`; `:GIF` alias also works)
- **Parameters / options:**
  - **32 Built-in Sticker Labels:** `ROFL`, `WAAH`, `RAGE`, `SHOCK`, `LOVE`, `SALUTE`, `DEAD`, `PARTY`, `CLOWN`, `CHAD`, `FIRE`, `STARE`, `PLEASE`, `COLD`, `BLOWN`, `SLAY`, `COOL`, `SECRET`, `SLEEPY`, `DROOL`, `CRINGE`, `MELT`, `HYPE`, `THINK`, `DEVIL`, `SPOOKY`, `BOLT`, `HEART`, `CAKE`, `BOMB`, `CROWN`, `PUNCH`
  - Plus any custom uploaded sticker/GIF label from Section 2 of the live asset inventory.
- **Example:** `[Doraemon:laugh:STICKER]: CLOWN`
- **When to use it:** Punctuating jokes, deadpan moments, romantic beats, or ending an act on a punchline.
- **Important restrictions:**
  - NEVER write `[Doraemon]: [STICKER: ROFL]` — `STICKER` MUST be inside the speaker brackets (`[Doraemon:STICKER]: ROFL`).
  - Matching uses partial case-insensitive search and falls back to `builtInStickers[0]` (`ROFL`) if nothing matches. Always stick to exact built-in or Vault labels.

---

### Section 13: Images / Photos
- **What it does:** Sends a clickable lightbox-enabled photo bubble (`type: 'image'`) inside the chat stream (with automatic paired sound if configured in Vault).
- **Exact syntax:** `[Name:IMAGE]: exact_vault_label_or_valid_asset_path` (`:PHOTO` alias works; standalone `[IMAGE: url]` uses active character without Vault label lookup).
- **Parameters / options:**
  - Exact custom photo label uploaded in **Studio Asset Manager**, OR a verified bundled asset path like `assets/characters/sample_anime_vn_scene.png`, `assets/characters/sample_clash_duo.png`.
- **Example:** `[Shizuka:IMAGE]: assets/characters/sample_anime_vn_scene.png`
- **When to use it:** Showing leaked CCTV evidence, status screenshots, dungeon maps, selfies, or crime scene photos.
- **Important restrictions:** AI screenwriters MUST NEVER invent fake image filenames (`rooftop_photo.jpg`). Only emit `[Name:IMAGE]:` if an uploaded photo label exists in the asset list or uses a verified existing `assets/...` file!

### Section 14: Video Clips
- **What it does:** Sends an inline video player bubble (`type: 'video'`) with native controls and fullscreen lightbox (`⛶ Full`).
- **Exact syntax:** `[Name:VIDEO]: exact_video_label_or_url` (`:VID` alias supported).
- **Parameters / options:** Exact label of a video uploaded in **Studio Asset Manager -> Videos & Media**, or valid reachable video URL/data URI.
- **Example:** `[Shizuka:VIDEO]: CCTV_ROOFTOP` *(when `CCTV_ROOFTOP` is uploaded in Asset Vault)*
- **When to use it:** Security footage leaks, portal breaches, reaction clips.
- **Important restrictions:** Chat Hub ships with zero bundled `.mp4`/`.webm` video files; use ONLY uploaded Video Vault labels in production scripts.

### Section 15: Audio / Voice Messages
- **What it does:** Sends an interactive WhatsApp-style voice/music player card (`type: 'audio'`) with play/pause toggle and seek scrubber, auto-playing during Cinema playback.
- **Exact syntax:** `[Name:AUDIO]: exact_audio_label_or_url` (`:VOICE` alias supported).
- **Parameters / options:** Exact label from **Studio Asset Manager -> Songs & Audio** or valid audio URL/data URI.
- **Example:** `[Doraemon:AUDIO]: MIDNIGHT_ALARM` *(when `MIDNIGHT_ALARM` is uploaded in Audio Vault)*
- **When to use it:** Eerie midnight recordings, boss OST drops, voice-note confessions.
- **Important restrictions:** Chat Hub bundles synthesized Web Audio SFX (`:vineboom:`, etc.) but zero `.mp3`/`.wav` voice tracks; `[Name:AUDIO]:` requires an uploaded Audio Vault clip or valid URL.

---

### Section 16: Reading Delays & Timing (`calculateAdaptiveTypingTiming`, `/delay`, `[SPEED]`)
- **What it does:** Controls natural human reading pace, typing indicator duration, composer letter-by-letter animation speed, and playback speed shifts.
- **Exact syntax:**
  - `/delay 1.5sec` (units: `s`, `sec`, `secs`, `second`, `seconds`, `ms`; clamped `100ms–30000ms` per accumulated gap)
  - `[SPEED: 1.5x]` (multiplier clamped `0.4` to `8.0`)
- **Automatic engine timing (`1.0x` baseline):**
  - Dialogue bubbles auto-calculate hold time: `clamp(1600ms, 3200ms, 1250 + words * 145)` (`angry` bubbles are `200ms` punchier; min `1450ms`).
  - Adaptive typing duration: `260 + len^0.76 * 26` ms (POV: `260–2200ms`; incoming: `340–2400ms`).
  - System cards hold `estimateSystemWindowHoldMs`: scaled `3500ms–5200ms` (`3200 + items*220 + words*65`) — **note:** when using Cinema playback speed `0.25x–3.0x` slider or **Instant** or **Step Mode** (tap screen / `Space` / `→`), viewers control reading cadence manually too!
- **Example:**
  ```text
  [Nobita:shock]: Nobody open the basement door...
  /delay 2.2sec
  [SPEED: 1.35x]
  ```
- **When to use it:** **MANDATORY (`1.5s–2.5s`) immediately before every `[SCENE:]` or `[CHAT:]` switch** so readers finish reading the final bubble of the old room before the transition card covers it! Use `[SPEED:]` to tighten climax chases (`1.3x`) or slow dread scenes (`0.75x`).
- **Important restrictions:** Never place `/delay` on the same line after dialogue text unless separated by newline; `/delay` accumulates onto the *next* message's `preDelayMs` (holding Left typing indicator / Right wait before typing).

### Section 17: Pause / Suspense System
- **What it does:** Inserts dramatic beat timing before the next event.
- **Exact syntax:** `[PAUSE: 2s]` (accepts `s`, `sec`, `seconds`, `ms`; e.g., `[PAUSE: 1500ms]`)
- **Example:**
  ```text
  [Shizuka:normal]: Wait... I recognize that shadow.
  [PAUSE: 2s]
  [Shizuka:shock:sting]: IT'S STANDING RIGHT BEHIND YOU!!
  ```
- **Important restrictions:**
  - During script parsing (`parseScriptLinesToMessages`), `[PAUSE: Xs]` behaves identically to `/delay Xsec` by adding to `pendingDelayMs` before the *next* line (it renders a visible `Dramatic Pause` pill ONLY if placed at the very end of a script after the last line, or if inserted via UI/JSON).
  - Never use `[PAUSE:]` as a dialogue bubble.

---

### Section 18: Basic Banners & Simple Quests (`[SYSTEM:]`, `[QUEST:]`)
- **What it does:** Renders full-width inline banners for episode headers, time jumps, system narration, or classic non-interactive blue Quest alert boxes.
- **Exact syntax:**
  - `[SYSTEM: banner text]` *(auto-alias: lines starting with `Title:`, `Episode:`, `Chapter:` convert automatically into `[SYSTEM: ...]`)*
  - `[QUEST: mission text]` *(or `[SYSTEM QUEST: mission text]`)*
- **Example:**
  ```text
  [SYSTEM: EPISODE 1: 1:47 AM ANOMALY]
  [QUEST: ⚠️ URGENT SURVIVAL MISSION: Survive until sunrise!]
  ```
- **When to use it:** Opening/closing episode dividers, timestamp cuts (`2:47 AM`), brief narrations, or quick quests that do NOT require Accept/Decline buttons or RPG stats.
- **Important restrictions:** `[BANNER: ...]` does **NOT** exist in the parser — always use `[SYSTEM: ...]`. For interactive quests with Accept/Decline, rewards, penalties, and timers, use `[SYS_QUEST: ...]` instead!

---

### Section 19: Modular System Windows Architecture & Modifiers
- **What it does:** Renders 24 high-craft holographic manhwa windows (`type: 'syswindow'`) with optional visual themes, SVG/CSS frames, vector icons, stamps, live timers, progress bar animations, and interactive click handlers.
- **Exact syntax (append `| key=value` modifiers to ANY `[SYS_*]` tag):**
  - `theme=` **(7 presets):** `hunter_blue`, `shadow_violet`, `crimson_danger`, `murim_gold`, `cyber_green`, `otome_rose`, `comic_pop`
  - `frame=` **(18 presets):** `none`, `tech_brackets`, `cyber_bevel`, `imperial_ornate`, `demonic_thorn`, `void_seraph`, `abyssal_crown`, `frost_monarch`, `necromancer_rib`, `divine_lotus`, `celestial_arcane`, `cursed_chains`, `cyber_circuit`, `dragon_scroll`, `glitch_corrupted`, `glass_hud`, `comic_ink`, `blueprint_double`
  - `icon=` **(36 built-in Neon SVG IDs OR any emoji/symbol):** `demonic_eye`, `gold_exchange`, `neon_miners`, `death_skull`, `cursed_spear`, `shadow_crown`, `crimson_fangs`, `void_gate`, `broken_chains`, `aegis_shield`, `soul_flame`, `constellation_orb`, `hourglass_doom`, `guild_crest`, `heart_lock`, `level_wings`, `quest_scroll`, `debt_ledger`, `portal_rank`, `level_tower`, `guild_contract`, `warning_siren`, `brain_sync`, `key_artifact`, `trade_scale`, `prison_bars`, `abyss_reaper`, `dragon_fang`, `phoenix_crest`, `lightning_bolt`, `venom_serpent`, `necromancer_hand`, `magic_circle`, `blood_moon`, `crystal_core`, `cursed_grimoire`
  - `stamp=` (e.g. `stamp=LEVEL UP!`, `stamp=URGENT!`)
  - `accent=` (hex color, e.g. `accent=#a855f7`)
  - `badge=` (top-right pill text — overwritten on cards where 2nd positional arg sets `headerBadge`, such as `status`, `questboard`, `item`, `affection`, `constellation`)
  - `shopLayout=` (`rows` | `grid`)
  - `statusLayout=` (`sheet` | `compact`)
- **Advanced UI-Only Studio Features (JSON `[SYSWINDOW: {...}]` / Builder Modal):** Canva Free Layer Canvas (`cardStyle: 'canvas'`), per-element custom fonts/strokes/glows (`elementStyles`), full card background image with blur/tint, custom uploaded PNG/JPG shop item pedestals (`iconImage`), and custom SVG frames (`customFrameSvg`).
- **Important restrictions:** **AI Screenwriters MUST NEVER output `[SYSWINDOW: {...}]` raw JSON** — always use the 13 readable shorthand `[SYS_*]` tags below.

---

### Section 20: RPG / Manhwa Progression Windows (11 Shorthand Tags)

#### 20.1 `[SYS_STATUS]` — Player Status Window
- **What it does:** Displays Manhwa character sheet (Portrait auto-linked from Cast, HP/MP bars, STR/AGI/INT/VIT/PER/ATK stats grid or 2-column compact table, available Ability Points banner, Equipped Gear, Passive Skills, Immunities & Traits).
- **Exact syntax:** `[SYS_STATUS: Name | RankOrJob | HP:0..100 | MP:0..100 | STAT1:val, STAT2:val | modifiers]`
- **Options:** Bar segments (`HP`, `MP`, `SP`, `EXP`, `MANA`, `STAMINA`) **must each occupy their own `|` segment with numeric `0–100`** (`| HP:92 | MP:80 |`). Stat key/value pairs share one comma-separated `|` segment (`| STR:142, AGI:168, POINTS:+15 |`). `statusLayout=sheet|compact`.
- **Example:** `[SYS_STATUS: Nobita | S-RANK MONARCH | HP:92 | MP:80 | STR:142, AGI:168, INT:115, VIT:120, ATK:340, POINTS:+15 | statusLayout=compact | theme=hunter_blue]`
- **Restrictions:** Screenplay `[SYS_STATUS: ...]` inherits default Passives/Immunities from preset and sets `syncWithStoryRpg = false`. To inspect live Equipped Gear stat bonuses (`+240 ATK` green chips), open **Menu -> Player Bag & Boosted Profile** (or click `📊 Boosted Profile` on Shop/Inventory/Resolved Quest cards!).

#### 20.2 `[SYS_LEVELUP]` — Level-Up & Stat Surge
- **What it does:** Celebratory awakening card showing before->after level progression (`LV.1 ➔ LV.14`), unlocked skill box, animated stat delta grid, 100% EXP bar, and stamp.
- **Exact syntax:** `[SYS_LEVELUP: LV.1 -> LV.14 | NEW SKILL: SkillName | STR +15, AGI +12, ATK +20% | modifiers]`
- **Restrictions:** `NEW SKILL:` / `ABILITY:` / `UNLOCKED:` / `SKILL:` triggers the glowing skill callout box. Supports both `+15` flat and `+20%` percentage deltas.

#### 20.3 `[SYS_INVENTORY]` — Sub-Space Inventory Vault
- **What it does:** Rarity-bordered inventory grid (`common`, `rare`, `epic`, `legendary`, `mythic`) with Coin pill, stack counts (`x3`), `[EQP]` badges, and lock status.
- **Exact syntax:** `[SYS_INVENTORY: 125,400 G | Item1 (RARITY, EQUIPPED), Item2 (RARITY, x3), Item3 (RARITY, LOCKED REQ:LV.2) | modifiers]`
- **Restrictions:** Allowed parens tokens inside each item: rarity (`COMMON/RARE/EPIC/LEGENDARY/MYTHIC` or `UR/SSR/S/A/B/C/D/E`), `EQUIPPED` (`EQP`), `x3`, `LOCKED`, `REQ:LV.5` / `REQ:FLAG:name` / `REQ:ITEM:Key`.

#### 20.4 `[SYS_SHOP]` — Interactive System Coin Shop
- **What it does:** Renders an interactive Store (`rows` list or `2-column` `grid` pedestals) with rarity tags (`[LEGENDARY]`), category auto-classification (`[WEAPON]`, `[ARMOR]`, `[CONSUMABLE]`, `[SKILL]`, `[RELIC]`), stat/heal chips, Item Inspector modal on row click, and live **BUY** transactions that deduct Coins, add to **Player Bag**, and pop an actionable **`🎒 Bag / Equip`** toast!
- **Exact syntax:** `[SYS_SHOP: SHOP TITLE | Coins G | Item1 (Price G, RARITY, ATK +240), Potion (5,000 G, EPIC, Instant 100% HP & Mana), Item3 (LOCKED LV.50, MYTHIC) | shopLayout=rows|grid]`
- **Item stat rules (`parseItemEffects`):**
  - Weapon/Armor names matching `dagger/blade/sword/fang/cloak/armor/shield/crown/helm/ring/staff/spear/bow/axe/scythe/glove/boot/robe` extract `+X STAT` notes inside parens (`ATK +240`, `DEF +90`, `AGI +35%`, `CRIT +25%`).
  - Consumables (`potion/elixir/recovery/heal/serum/medkit/antidote/tonic`) extract `Instant 100% HP & Mana` (revives even from `0 HP`!) or `+50 HP`, `+25 MP`.
  - Conditional locks: `LOCKED LV.50` or `LOCKED REQ:FLAG:boss_cleared` auto-unlock live once Shared RPG State meets the condition!

#### 20.5 `[SYS_QUESTBOARD]` — Daily / Guild Checklist
- **What it does:** Progress bars for multi-step daily workouts or survival objectives.
- **Exact syntax:** `[SYS_QUESTBOARD: TITLE | BADGE | Push-ups 100/100, 10km Run 8/10]`
- **Restrictions:** Each comma-separated goal must end with `completed/total` numbers (`8/10`) to render as an animated bar; goals without `X/Y` become bottom pills.

#### 20.6 `[SYS_SHADOWARMY]` — Shadow Soldier Roster
- **What it does:** Lists summoned/extracted shadows with rarity & active deploy badges.
- **Exact syntax:** `[SYS_SHADOWARMY: ROSTER TITLE | 🌑 3/20 SLOTS | Igris (LEGENDARY, EQUIPPED), Beru (MYTHIC), Tank (EPIC)]`

#### 20.7 `[SYS_ITEM]` — Artifact / Loot Drop Card
- **What it does:** Spotlight drop card displaying item rank badge, stats grid, and flavor lore.
- **Exact syntax:** `[SYS_ITEM: Item Name | S-RANK | ATK:+185, Crit:+35% | Lore description]`

#### 20.8 `[SYS_LOADING]` — Animated System Boot / Progress Bar
- **What it does:** Shows glitch/boot synchronization bar animating from `0% -> target%`.
- **Exact syntax:** `[SYS_LOADING: TITLE | 95% | Progress status message]`

#### 20.9 `[SYS_RELIC]` — Ornate Unique Ability / Relic Card
- **What it does:** Headerless centered centerpiece showcase (`DEVOUR`-style) with radial starburst, twinkling sparkles, and matched inner emblem vector border.
- **Exact syntax:** `[SYS_RELIC: TITLE | SUBTITLE | Ability text (use \n for breaks) | icon=demonic_eye | frame=demonic_thorn]`

#### 20.10 `[SYS_CODEX]` — Blueprint System Rule / World Codex
- **What it does:** Crisp schematic header diagram (`gold_exchange`, `neon_miners`, `death_skull`, etc.) + bracketed `[TITLE]` + bulleted world rules.
- **Exact syntax:** `[SYS_CODEX: [WORLD RULE TITLE] | - Rule 1.; - Rule 2.; - Rule 3. | icon=gold_exchange]`
- **Restrictions:** Separate multiple bullet rules with `; ` (semicolon+space), `;;`, or `\n`.

#### 20.11 `[SYS_CONSTELLATION]` — Star Stream Sponsor Alert
- **What it does:** Constellation viewer broadcast awarding coins & cheering reaction.
- **Exact syntax:** `[SYS_CONSTELLATION: ConstellationName | +1,000 Coins | Broadcast message]`

---

### Section 21: Quest & Timer Systems

#### 21.1 `[SYS_QUEST]` — Interactive RPG Quest Contract
- **What it does:** Spawns a glowing Manhwa Quest Window with Accept/Decline (or custom) buttons, live optional countdown timer, RPG rewards/penalties, automatic `CLEARED` / `PENALTY!` / `YOU DIED!` (at `0 HP`) stamp, 1.8s fadeout, and auto-replacement with an animated **Before ➔ After Result Card** updating Shared Player RPG State (`LV`, `HP`, `MP`, `EXP`, `Coins`, `Bag`, `Flags`).
- **Exact syntax:**
  `[SYS_QUEST: Title | Objective? | reward=Text | penalty=Text | pass=+500G,+100EXP,ITEM:Key,FLAG:flag_id | fail=-50HP,FLAG:fail_flag | timer=10s | buttons=✔ ACCEPT / ✖ DECLINE | modifiers]`
- **Parameters / options:**
  - `pass=` tokens (`,`-separated): `+NG` / `+N COINS`, `+N EXP`, `+N HP`, `+N MP`, `ITEM:ExactName`, `FLAG:flag_name`
  - `fail=` tokens (`,`-separated): `-N HP`, `-N MP`, `-N G`, `FLAG:fail_flag`
  - `timer=`: e.g. `10s`, `2m` (letting timer hit `00:00` automatically triggers `fail`)
  - `buttons=`: `/` or `,`-separated button labels (first 2 map to Pass idx 0 / Fail idx 1).
- **Important restrictions:**
  - During Cinema playback, `[SYS_QUEST]` renders, ticks live if `timer=` is set, and holds card pacing cleanly (~3.5s–5.2s) — **it does NOT pause Cinema playback** (use **Step Mode** or tap **Accept/Decline** live while playing!).
  - Full multi-window `spawnTag` branching on `[SYS_QUEST]` is only supported via JSON `[SYSWINDOW: {...}]` / Studio Builder UI, not shorthand tags.

#### 21.2 `[SYS_TIMER]` — Urgent Penalty Countdown
- **What it does:** Renders a live ticking countdown clock (`MM:SS`) with danger progress bar; switches to urgent crimson pulse at `<=10s`, and slams **`PENALTY!`** with sting audio when hitting `00:00`.
- **Exact syntax:** `[SYS_TIMER: 10s | TITLE | Warning message | modifiers]` (accepts `10s`, `1:30`, `2m`).

---

### Section 22: Romance / Affection Systems
- **What it does:** Displays Otome/Romance status window with circular halo target portrait (auto-detected from Cast), computed `+N%` or `-N%` badge, and animated percentage bar jump (`40% ➔ 88%`).
- **Exact syntax:** `[SYS_AFFECTION: TargetName | 40->88 | Flustered reaction note | modifiers]`
- **Example:** `[SYS_AFFECTION: Shizuka | 45->86 | Glanced away blushing furiously! | theme=otome_rose]`
- **Important restrictions:** `TargetName` should match a character in Cast for portrait auto-linking. Arrow syntax supports `->`, `➔`, or `to` (e.g., `40->88`).

---

### Section 23: Memory & Continuity
- **What IS Currently Supported in Chat Hub:**
  1. **Isolated Scene Memory:** Separate persistent threads for `whatsapp` (plus separated sub-threads for `group`, each `private: Partner` DM, and `global`), `chatgptThreads`, and `geminiThreads`. Going WhatsApp -> ChatGPT -> WhatsApp restores previous messages accurately!
  2. **Shared Story RPG State (`storyScenes.rpgState`):** Persists `lv`, `hp`, `maxHp`, `mp`, `maxMp`, `exp`, `nextExp`, `coins`, `baseStats`, `inventory` (with `equipped` & `qty`), and unlocked story `flags` across reloads & Saved Stories!
  3. **Author Prompt Continuity Pattern:** When generating Part 2+, include a short `[STORY RECAP]` block in your prompt to the AI listing current `LV/Coins/Items/Flags/Conflicts` from Episode 1 so the AI writes consistent dialogue.
- **`[PROPOSED FEATURE]` (NOT Currently Supported in Parser):**
  - Inline script variable directives like `[MEMORY: set trust=3]` or conditional dialogue blocks `[IF flag=betrayed]: ...` do NOT exist in `parseScriptLinesToMessages()` yet.

### Section 24: Choices & Branching
- **What it does:** Renders an interactive Dilemma Card (`🎮 CHOOSE YOUR REPLY`) with 2–4 options. During Cinema playback, **Auto-Play pauses cleanly (`isCinemaWaitingForChoice = true`)** for `8s` (or indefinitely when **Step Mode** is ON) until the viewer picks an option, then injects the chosen `branchReply` script lines directly into the live timeline!
- **Exact syntax:** `[CHOICE: Dilemma Question? | Opt A label -> [Name:expr]: Reply A | Opt B label -> [Name:expr]: Reply B]`
- **Example:**
  `[CHOICE: Open the vault or destroy the key? | 🗝️ Open the Vault -> [Nobita:shock:scifi]: The floor is glowing blue!! | 🔥 Melt the Key -> [Doraemon:angry:boom]: YOU JUST DESTROYED OUR EXIT!!]`
- **Important restrictions:**
  - Always put explicit `[Name:expr]:` inside every `->` branch reply (otherwise `!` triggers `angry`!).
  - Never put literal `|` or a second `->` inside a branch reply because options split on `|` and `->`.

### Section 25: Story Routes
- **What IS Currently Supported in Chat Hub:**
  1. **Inline Choice Branches:** `[CHOICE: ... -> ...]` executes immediate route-specific character replies before rejoining the episode stream.
  2. **RPG Unlock Gating (`FLAG:` / `ITEM:` / `LV.`):** `[SYS_QUEST]` can award `FLAG:contract_accepted` / `ITEM:Abyssal Key`, which dynamically unlocks gated `[SYS_SHOP]` or `[SYS_INVENTORY]` gear (`LOCKED REQ:FLAG:contract_accepted`) on the player's current route!
  3. **UI Window Spawn (`rpgLink.passReward.spawnTag`):** Inside Studio Builder / JSON `[SYSWINDOW:]`, passing/failing a Quest can spawn an exclusive Relic/Boss follow-up card.
- **`[PROPOSED FEATURE]` (NOT Currently Supported in Parser):**
  - Multi-line named route jumps (`[ROUTE: dark_monarch]`, `[GOTO: ending_b]`) do NOT exist in `parseScriptLinesToMessages()`. Keep episode choices converging back into a clean shared climax + cliffhanger.

### Section 26: Camera & Presentation Controls
- **What IS Currently Supported in Chat Hub:**
  1. **Dynamic 3–5s Auto-Camera Engine (`Cam: ON`):** Automatically applies smooth `cam-zoom-left` / `cam-zoom-right` speaker switches (`3.2s`) and `cam-zoom-climax` on quests, SFX bursts, `angry`, `shock`, and `cry` lines (`app.js` L377–410, L5803–5822).
  2. **Automatic Screen Shake:** Fires on `:punch:`, `:sword:`, `:vineboom:`, `:boom:`, `:shock:`, angry/shock bursts, and `[CHOICE]` clicks.
  3. **Runtime Presentation Controls (UI toggles, not script tags):** Pure Chat View (`H` key), Aspect Ratios (`9:16 Shorts`, `16:9 YouTube`, `Full Screen`), Visual Themes (`Realistic WhatsApp` vs `Manhwa Comic`), 4 Sakuga VFX Skins (`Sakuga Classic`, `Hunter System`, `Shonen Clash`, `Kawaii Pop`), Speed Slider (`0.25x–3.0x` + `Instant`), Step Mode (`Space` / `→` / tap), and Built-in Screen Recorder (`REC`).
  4. **Script-Level Pace:** `[SPEED: 1.25x]` and `:FAST` / `:SLOW` speech modifiers work directly inside scripts.
- **`[PROPOSED FEATURE]` (NOT Currently Supported in Parser):**
  - Explicit script tags like `[CAMERA: zoom_in]`, `[SHAKE: heavy]`, `[THEME: comic]`, `[RATIO: 9:16]`, `[VFX: hunter]` do NOT exist in `parseScriptLinesToMessages()`.

---

### Section 27: Story Structure (Viral 4-Act Retention Formula)
Target **16–26 lines** (~35–60s vertical video) for normal Shorts/Reels episodes (longer multi-part episodes work great in Step Mode or full showcases):
- **Act 1 — The 3-Second Hook (Lines 1–3):** Zero small talk (*no "Hey", "U up?"*). Open inside chaos, dread, betrayal, a leaked photo, or an urgent System popup.
- **Act 2 — Escalation, Banter & Memes (Lines 4–10):** Rapid character exchanges, clear emotion sprite changes every beat, SFX bursts, at least one reaction sticker.
- **Act 3 — Midpoint Flip: Cross-App AI / Secret DM + Choice (Lines 11–18):** Switch scenes (`[SCENE: chatgpt|gemini]`) or drop into 1-on-1 DM (`[CHAT: private: Name]`) / Manhwa Shop & Upgrade, leading into an interactive `[CHOICE:]`.
- **Act 4 — Climax Punchline & Cliffhanger (Lines 19–24):** High-impact visual SFX + sticker punchline or fatal twist + `[SYSTEM: TO BE CONTINUED]`.

### Section 28: All 6 Audited Genre Blueprints & Fixed Mini-Examples

1. **Comedy (`comedy`)**: Panic group-chat blunder -> squad ALL CAPS escalation + `:punch:`/`:boing:` SFX -> AI probability check (`[SCENE: chatgpt]`) -> absurd `[CHOICE]` + `DEAD`/`CLOWN` sticker.
2. **Rom-Com (`romance`)**: 12:47 AM `[CHAT: private: Partner]` -> vulnerable text + `[PAUSE: 2s]` -> teasing reversal + `[SYS_AFFECTION]` surge -> flustered `[CHOICE]` + `LOVE` sticker.
3. **3 AM Horror (`horror`)**: `[SYSTEM: 2:47 AM — EMERGENCY BROADCAST]` -> `[CHAT: private]` panic whisper + evidence photo (`IMAGE`) -> `[SYS_TIMER]` countdown + `[PAUSE: 2s]` -> doorknob turns `[CHOICE]` + cut to black.
4. **Solo Leveling RPG (`quest`)**: `[SYS_LOADING]` awakening -> `[SYS_QUEST]` contract (`timer=`, `pass=`, `fail=`) -> `[SYS_SHOP]` stat weapon purchase (`ATK +240`) -> `👑 ARISE!!` + `[SYS_LEVELUP]` + `[SYS_RELIC]` + `[SYS_STATUS]`.
5. **Multiverse AI Investigation (`multiverse`)**: Sketchy squad claim in `[CHAT: group]` -> `/delay 2s` -> `[SCENE: chatgpt]` math/logic debunk -> `/delay 2s` -> `[SCENE: gemini]` timeline scan -> `/delay 2s` -> `[SCENE: whatsapp]` courtroom expose!
6. **Viral 3-Second Hook (`hook`)**: Line 1 shocking urgent accusation -> rapid `:vineboom:`/`:sting:` beats -> impossible `[CHOICE]` -> hard `[SYSTEM: TO BE CONTINUED — PART 2]`.

---

## PART 3 — LARGE FEATURE SHOWCASE STORY: "THE 1:47 AM MONARCH CIPHER"

> **How to Test This Showcase Immediately:**
> 1. **100% Out-of-the-Box Cast:** Uses ONLY Chat Hub's default cast (`Nobita` POV Right, `Doraemon` & `Shizuka` Left, plus `ChatGPT` & `Gemini` in their own app scenes) and a real bundled image (`assets/characters/sample_anime_vn_scene.png`).
> 2. **Optional Video & Audio Vault Setup:** Two showcase lines trigger `[Shizuka:VIDEO]: CCTV_ROOFTOP` and `[Doraemon:AUDIO]: MIDNIGHT_ALARM`. If you upload any short test video labeled `CCTV_ROOFTOP` and audio clip labeled `MIDNIGHT_ALARM` in **📦 Assets**, both media players will play natively inside the story! (If skipped, simply delete or keep those 2 lines — all other ~60 lines run identically without custom uploads.)
> 3. **Paste & Play:** Open **📜 Import Script**, paste the raw block below, click **🎬 Auto-Direct & Play** (try **Step Mode** or normal `1.0x` pacing!).

```text
[SYSTEM: 🎬 SPECIAL FEATURE SHOWCASE — THE 1:47 AM MONARCH CIPHER]
[CHAT: group]
/delay 1.2sec
[Nobita:shock:vineboom]: GUYS CHECK YOUR PHONES!! THE TIME MACHINE LOCK JUST OVERRODE OUR GROUP CHAT AT 1:47 AM!!
[Nobita:sfx]: ⚡ NANI?!
/delay 1.6sec
[Doraemon:angry:punch]: NOBITA!! WHAT DID YOU TOUCH INSIDE MY 4D POCKET WHILE I WAS ASLEEP?!
/delay 1.5sec
[Shizuka:shock:sting]: Wait... don't blame Nobita yet! Look at the automated CCTV screenshot that just uploaded to my feed!
[Shizuka:IMAGE]: assets/characters/sample_anime_vn_scene.png
/delay 2.4sec
[SYS_LOADING: MONARCH PROTOCOL v4.2 BREACH | 94% | Locking all exits across Sector 04... | theme=cyber_green]
/delay 1.8sec
[SYS_CODEX: [MIDNIGHT EXCHANGE RULE] | - Every debt inside the 4D Pocket must clear before 02:00 AM.; - Accepting the Shadow Contract unlocks Sovereign Gear.; - Lying inside Group Chat triggers Auto-Penalty. | icon=gold_exchange]
/delay 2sec
[Nobita:cry]: IT WASN'T ME!! I WAS STUDYING MATH!! (Okay fine I was eating Dorayaki crumbs near the console...)
[Doraemon:laugh:STICKER]: CLOWN
/delay 1.6sec
[Shizuka:cry:sad]: Stop fighting! My security cam literally caught a glowing purple silhouette climbing our school roof!
[Shizuka:VIDEO]: CCTV_ROOFTOP
/delay 2sec
[Doraemon:shock]: Hold on... do you hear that distorted chime coming through my speaker right now?!
[Doraemon:AUDIO]: MIDNIGHT_ALARM
/delay 2.2sec
[QUEST: ⚠️ GLOBAL ANOMALY ALERT: Unregistered Dimensional Rift detected above Tsukimi Clocktower!]
/delay 1.8sec
[SYS_QUESTBOARD: MIDNIGHT EMERGENCY CHECKLIST | ⚡ PHASE 1 | Barricade Pocket 1/1, Expose the Culprit 0/1, Survive Till 02:00 1/2 | theme=hunter_blue]
/delay 2sec
[SYS_QUEST: TRIAL OF THE CLOCKTOWER | Accept the Hidden Monarch Contract before 00:00? Rewards unlock Crown Gear! | reward=60,000 G + Abyssal Key | penalty=-45 HP | pass=+60000G,+120EXP,ITEM:Abyssal Key,FLAG:contract_accepted | fail=-45HP,FLAG:cursed | timer=12s | buttons=✔ ACCEPT / ✖ DECLINE | theme=crimson_danger | stamp=URGENT!]
/delay 2.2sec
[Nobita:angry:scifi]: No choice... I'm tapping ACCEPT! Wait—something is off about your alibi, Doraemon!
/delay 2.2sec
[SCENE: chatgpt]
[Nobita]: ChatGPT, analyze a 1:47 AM security log where a 22nd-century robot claims "mice chewed the firewall" while hiding 48 pastry boxes.
/delay 2.4sec
[ChatGPT]: Probability 99.6%: Mice cannot type RSA-4096 overrides. Suspect is concealing an unauthorized midnight snack transaction.
/delay 2.2sec
[SCENE: gemini]
[Nobita]: Gemini, cross-examine ChatGPT's report against Doraemon's 4D Pocket energy spike at 1:45 AM!
/delay 2.4sec
[Gemini]: Deep Timeline Scan Complete: Energy surge matches an S-Rank Coin Shop purchase AND a deleted private DM sent from this exact device!
/delay 2.2sec
[SCENE: whatsapp]
[CHAT: private: Shizuka]
/delay 1.4sec
[Nobita:cry]: Shizuka... did Doraemon message you privately right before the breach started? Be honest with me.
[PAUSE: 2s]
[Shizuka:love:sparkle]: He told me you stayed up till midnight practicing for tomorrow's test just so you wouldn't embarrass yourself in front of me... ❤️
/delay 1.8sec
[Nobita:shock:sparkle]: H-HE TOLD YOU THAT?! MY SECRET PRACTICE?!
[SYS_AFFECTION: Shizuka | 45->88 | Caught completely off-guard by your effort! | theme=otome_rose]
/delay 2sec
[CHOICE: How should Nobita respond in Private DM? | 💖 Own up bravely -> [Nobita:love:sparkle]: Alright, true! Meet me after we seal this glitch tomorrow! | 🙈 Panic & vanish -> [Nobita:shock:boing]: CONNECTION LOST! BATTERY AT 1%!!]
/delay 2sec
[Shizuka:love:STICKER]: LOVE
/delay 2.2sec
[CHAT: group]
/delay 1.4sec
[Doraemon:angry:boom]: FINE! CONFESSION TIME! The Cipher locked MY Dorayaki vault, NOT your math homework!!
[Doraemon:sfx]: 💀 OMAE WA MOU...
/delay 1.8sec
[SYS_TIMER: 10s | SHADOW LOCKDOWN COUNTDOWN | Equip weapon & break the Cipher seal before 00:00! | theme=crimson_danger]
/delay 2sec
[Nobita:angry:scifi]: Opening the Emergency Shop—AND look, accepting the Quest unlocked Sovereign Rank gear!!
[SYS_SHOP: EMERGENCY SYSTEM COIN SHOP | 120,000 G | Demon King's Daggers (80,000 G, LEGENDARY, ATK +240), Full Recovery Potion (5,000 G, EPIC, Instant 100% HP & Mana), Shadow Monarch Cloak (28,000 G, RARE, DEF +90), Crown of Abyss (LOCKED REQ:FLAG:contract_accepted, MYTHIC, ATK +500) | shopLayout=grid | theme=murim_gold]
/delay 2.4sec
[SYS_INVENTORY: 35,000 G | Demon King's Daggers (LEGENDARY, EQUIPPED), Abyssal Key (MYTHIC, x1), Full Recovery Potion (EPIC, x1) | theme=hunter_blue]
/delay 2sec
[SYS_ITEM: Chrono Lens | S-RANK | PER:+65, Crit:+25% | Reveals deleted timestamps across WhatsApp and AI logs]
/delay 2sec
[SPEED: 1.35x]
[Nobita:angry:sword:FAST]: Equipped Demon King's Daggers! Breaking the seal RIGHT NOW!!
[Nobita:sfx]: 👑 ARISE!!
/delay 1.6sec
[SYS_RELIC: DEVOUR | UNIQUE ABILITY OF THE NIGHTFALL KEY | CONVERTS PANIC AND FATIGUE DIRECTLY INTO STRIKE VELOCITY WHEN HP FALLS BELOW HALF. | icon=demonic_eye | frame=demonic_thorn | theme=crimson_danger]
/delay 2sec
[SYS_LEVELUP: LV. 1 -> LV. 15 | NEW SKILL: Shadow Extraction | STR +18, AGI +24, ATK +40% | theme=shadow_violet | stamp=LEVEL UP!]
/delay 2sec
[SYS_SHADOWARMY: EMERGENCY POCKET ROSTER | 🌑 3/20 SLOTS | Igris (LEGENDARY, EQUIPPED), Beru (MYTHIC, EQUIPPED), Tank (EPIC)]
/delay 2sec
[SYS_CONSTELLATION: Watcher of the 4D Pocket | +1,000 Coins | Cheers wildly: "Main character energy unlocked at 1:58 AM!!"]
/delay 2sec
[SYS_STATUS: Nobita | S-RANK MONARCH | HP:96 | MP:88 | STR:142, AGI:168, INT:115, VIT:120, ATK:340, POINTS:+15 | theme=hunter_blue | statusLayout=compact]
/delay 2.4sec
[SCENE: whatsapp]
[CHAT: global]
/delay 1.4sec
[SPEED: 1.0x]
[Doraemon:shock:vineboom]: Wait... WHY IS NOBITA'S HUNTER ID NUMBER MATCHING THE ADMIN ACCOUNT WHO LOCKED THE POCKET?!
[Nobita:shock:sting]: NANI?! Wait... THAT'S MY HANDWRITING ON THE ORIGINAL CONTRACT?!
[Nobita:STICKER]: SHOCK
[PAUSE: 2s]
[SYSTEM: 🎬 TO BE CONTINUED IN EPISODE 2 — THE ADMIN IDENTITY]
```

> **Continuity Hook Check:** Look how every thread pays off inside Episode 1 and seeds Episode 2: the missing key + Coin Shop lock reacts to `FLAG:contract_accepted`; ChatGPT + Gemini confirm the 1:45 AM log wasn't mice; Shizuka's Private DM reveals *why* Nobita was awake; the countdown triggers combat gear; and the Global Channel drop reveals the plot twist connecting back to the opening breach!

---

## PART 4 — COMPLETE BEGINNER GUIDE TO CHAT HUB

Welcome! Even if you have never written a screenplay or used an AI video tool before, this guide walks you through every part of **Chat Hub**.

1. **What Chat Hub Is:** A free browser studio that looks and plays just like **WhatsApp**, **ChatGPT**, and **Google Gemini**, turning text scripts into animated anime/manhwa chat episodes ready to screen-record for Shorts, Reels, TikTok, or YouTube.
2. **What the Master Prompt Does:** It is an instruction manual + live list of your studio's characters, stickers, and sounds that you copy and hand to an external AI (ChatGPT, Claude, or Gemini) so the AI writes a formatted script Chat Hub understands on the first paste.
3. **How to Give the Prompt to an AI:** Open **📜 Script Studio** in Chat Hub -> click **🎬 2. Copy Master AI Prompt** -> paste it into ChatGPT/Claude/Gemini -> add one sentence underneath like: *"Write a funny 22-line episode where Doraemon blames Nobita for eating golden Dorayaki."* Copy the AI's raw output back into **📜 Script Studio** and click **🎬 Auto-Direct & Play**.
4. **How to Create a Story:** Either use **AI Script Importer** (`📜 Script` modal -> paste lines -> `🔄 Replace Story`), or build line-by-line manually using the bottom chat composer, **Director Deck** character pills, **😊 Sticker/SFX Drawer**, and **🖥️ Manhwa System Studio**.
5. **How Characters Work:** Every Cast member has a Name, Bubble Color, Voice Pitch, and Side (**Right = Phone Owner / POV**, **Left = Incoming Squad**). Open **👥 Cast Manager** to rename, customize avatars, upload PNG sprites, or switch who owns the phone.
6. **How Expressions Work:** Put a colon + mood word inside the speaker bracket (`[Nobita:shock]: ...`). Six expressions (`normal`, `cry`, `shock`, `angry`, `love`, `laugh`) work for every character automatically and trigger avatar changes, shake/pulse styling, sound effects, and Sakuga comic sparks.
7. **How Chat Modes Work:** Switch between **Group Chat**, **1-on-1 Private DM**, and **Global Channel** mid-story using `[CHAT: group]`, `[CHAT: private: Shizuka]`, or `[CHAT: global]`. Always add `/delay 2sec` right before switching so viewers finish reading first.
8. **How Private / Group / Global Chats Differ:**
   - **Group:** All squad speakers show colored names above left bubbles; POV stays right.
   - **Private (`[CHAT: private: Shizuka]`):** Top bar displays Shizuka's profile/online status, left bubbles belong ONLY to Shizuka, and repeated sender name headers hide just like real DMs!
   - **Global:** Simulates a public server/hunter broadcast channel with independent message history.
9. **How ChatGPT & Gemini Scenes Work:** Never invite ChatGPT into a WhatsApp group. Switch apps with `[SCENE: chatgpt]` or `[SCENE: gemini]`, ask a question as POV (`[Nobita]: ...`), let `[ChatGPT]:` or `[Gemini]:` respond, wait `/delay 2sec`, then return with `[SCENE: whatsapp]`.
10. **How Delays Work:** Write `/delay 2sec` on its own line *above* an event. Chat Hub waits 2 seconds (holding the opponent's `"is typing..."` indicator or POV pause) before delivering that next bubble or switching apps.
11. **How Pauses Work:** `[PAUSE: 2s]` creates dramatic beat tension before a reveal. In script text it schedules an invisible pause wait before the next line just like `/delay 2s`.
12. **How SFX Work:** Add a sound ID after the expression (`[Gian:angry:punch]: COME HERE!!`). Available built-in IDs include `:vineboom:`, `:punch:`, `:boom:`, `:sword:`, `:sting:`, `:scifi:`, `:boing:`, `:sad:`, `:sparkle:`, `:pop:`.
13. **How Stickers Work:** `[Doraemon:laugh:STICKER]: ROFL` drops a large comic sticker card. All 32 built-ins (`DEAD`, `CLOWN`, `LOVE`, `HYPE`, `WAAH`, etc.) or your custom uploaded PNG/GIF stickers work.
14. **How Images Work:** Upload photos in **📦 Assets -> Photos & Images**, give them a short clean label (like `CLUE_01`), and write `[Shizuka:IMAGE]: CLUE_01`. Viewers can tap any photo for a full lightbox view.
15. **How Videos Work:** Upload `.mp4`/`.webm` clips in **📦 Assets -> Videos & Media**, note the label, and write `[Shizuka:VIDEO]: CLIP_LABEL` to drop an inline playable video card.
16. **How Audio Works:** Upload `.mp3`/`.wav`/`.ogg` clips in **📦 Assets -> Songs & Audio** and write `[Doraemon:AUDIO]: SONG_LABEL` to spawn an interactive voice-note/BGM player bar.
17. **How System Windows Work:** Single-line tags starting with `[SYS_...]` generate glowing Manhwa holographic cards (`STATUS`, `LEVELUP`, `SHOP`, `INVENTORY`, `RELIC`, `CODEX`, etc.). Customize colors/borders effortlessly via `| theme=... | frame=... | icon=...`.
18. **How Quests Work:** Use `[QUEST: simple alert]` for quick banners, OR `[SYS_QUEST: Title | Objective? | reward=... | penalty=... | pass=+500G | fail=-30HP | timer=10s]` for interactive clickable contracts that morph into animated **Before ➔ After** result cards!
19. **How Timers Work:** `[SYS_TIMER: 10s | TITLE | Warning]` counts down in real time (`00:10 -> 00:00`), pulses red below `10s`, and slams a **`PENALTY!`** stamp at zero. (Timers also attach inside `[SYS_QUEST: ... | timer=10s]`).
20. **How Choices Work:** `[CHOICE: Question? | Opt A -> [Nobita:shock]: Reply A | Opt B -> [Doraemon:angry]: Reply B]` pauses Cinema playback cleanly for `8s` (or waits forever in **Step Mode**), lets the viewer click a card, shakes the screen, and injects that exact reply into the stream!
21. **How Branching Routes Work:** Combine `[CHOICE:]` replies with `[SYS_QUEST]` RPG flags (`pass=...,FLAG:contract_accepted`). Then lock elite `[SYS_SHOP]` gear with `LOCKED REQ:FLAG:contract_accepted` — accepting the Quest literally unlocks hidden route rewards later in the shop!
22. **How to Create Suspense:** Darken the clock (`2:47 AM` `[SYSTEM:]` header), switch to 1-on-1 DM (`[CHAT: private: Name]`), use `:whisper` or `:shock`, drop `[PAUSE: 2s]` before major truths, and run a `10s` `[SYS_TIMER]`.
23. **How to Create Comedy:** Contrast hyper-dramatic POV panic (`:cry`, `:vineboom`) against deadpan straight-man replies (`Doraemon`, `ChatGPT`), exaggerate threats in ALL CAPS, and punctuate punchlines with `CLOWN` / `DEAD` / `ROFL` stickers.
24. **How to Create Romance:** Set late-night timestamps, use Private DM so sender headers disappear into an intimate conversation, pair `[PAUSE: 2s]` with `:love:sparkle`, trigger `[SYS_AFFECTION: Partner | 45->85 | note | theme=otome_rose]`, and end on a teasing `[CHOICE:]`.
25. **How to Create Horror:** Start mid-emergency (`[SYSTEM: 2:47 AM — EMERGENCY BROADCAST]`), attach a dark evidence image, insert `[PAUSE: 2s]` silences, slow pace slightly (`[SPEED: 0.85x]`), trigger `:sting:`/`👻 SPOOKY` cues, and cut right before revealing the threat.
26. **How to Create Action / Manhwa Stories:** Kick off with `[SYS_LOADING]`, snap into `[SYS_QUEST]` + `[SYS_SHOP]` (`ATK +240`), fire `[Name:sfx]: 👑 ARISE!!` bursts, display `[SYS_RELIC]` + `[SYS_LEVELUP]` + `[SYS_STATUS]`, and boost climax velocity with `[SPEED: 1.35x]`.
27. **How to Maintain Character Consistency:** Keep Cast rules pinned at the top of your AI prompt, maintain distinct speech cadence (e.g., caps/slang vs calm formality), and never assign POV `Right` characters to incoming squad roles.
28. **How to Maintain Story Continuity:** Use **💾 Saved Stories**, export full studio JSON backups (`📦 Backup All`), and when writing Part 2 with an AI, paste a 4-line `[RECAP: ...]` note summarizing the cliffhanger, RPG level/coins/flags, and active secrets.
29. **How to Avoid Invalid Syntax:** Never wrap output in ``` code fences, never omit `:` after `]`, always keep 1 command per line, never write `[BANNER:]` or `[SCENE: WhatsApp Group]`, and never nest `[STICKER:]` inside the message body.
30. **How to Test a Generated Script:** Paste into **📜 Script Studio -> Dialogue Script**, tap **🔄 To JSON** (optional quick check: count how many objects parsed vs how many lines you pasted!), then click **🔄 Replace Story** and hit **▶ Cinema Play** (or **👆 Step Mode**) to watch pacing line by line.
31. **How to Fix Common AI Mistakes:**
    - *AI invented "Mom" or "Teacher":* Tell AI *"Rewrite strictly using ONLY [Cast list]; replace Mom with Doraemon."*
    - *Sticker showed as raw text `[STICKER: ROFL]`:* Change `[Doraemon]: [STICKER: ROFL]` -> `[Doraemon:STICKER]: ROFL`.
    - *Scene switched before viewer read previous line:* Insert `/delay 2sec` on the line right above `[SCENE: ...]`.
    - *Sweet line looked Angry:* Add explicit `[Nobita:love]:` because any `!` without an expression defaults to `angry`.
32. **How to Write a Good Story Hook:** Delete Lines 1–3 if they say *"Hey"*, *"Are you awake?"*, or *"What's up?"*. Replace Line 1 with a problem already happening (*"Shizuka just sent a photo of someone standing on my roof!"*).
33. **How to Control Pacing:** Rely on automatic bubble timing (`1.6s–3.2s`) for normal chat, reserve `/delay 2s` for scene switches & slow beats, use `:FAST` for rapid-fire yelling, `[SPEED: 1.3x]` for fight sequences, and toggle **Step Mode** during manual voiceover recording.
34. **How to End With a Cliffhanger:** Never explain the twist away in the final line. Drop a shocking clue, trigger `[PAUSE: 2s]`, throw an impossible `[CHOICE:]` or `:SHOCK` sticker, and cut immediately on `[SYSTEM: 🎬 TO BE CONTINUED — PART 2]`.

---

## PART 5 — FINAL VALIDATION CHECKLIST (AI PRE-FLIGHT VERIFICATION)

Before returning ANY generated Chat Hub script, verify every single box:

- [ ] **Cast Discipline:** Only allowed WhatsApp Cast speakers appear; zero unlisted characters, parents, teachers, or narrators invented.
- [ ] **AI App Separation:** `ChatGPT` and `Gemini` appear ONLY inside `[SCENE: chatgpt]` / `[SCENE: gemini]` — never inside WhatsApp chats.
- [ ] **POV & Alignment:** Phone Owner is consistently on Right; Squad Partners and AIs are on Left.
- [ ] **Scene & Mode Delay Rule:** `/delay 1.5sec`–`2.5sec` appears right before EVERY `[SCENE: ...]` and `[CHAT: ...]` transition (after preceding dialogue).
- [ ] **Exact Bracket Syntax:** Every dialogue/media line matches `[Name:expr]: text` (`:` right after `]`). Zero `[BANNER:]` tags.
- [ ] **Sticker & Media Safety:** Stickers use `[Name:STICKER]: LABEL` from the 32 built-ins or listed custom labels; Photos/Videos/Audio only use verified Vault labels or existing `assets/...` files (zero invented filenames).
- [ ] **Explicit Expressions:** No relied-on `!` default (`[Name:love]:` explicitly tagged on happy/romantic exclamations; avoid `smug`/`bliss` unless uploaded).
- [ ] **SFX Separation:** Bubble+Audio uses `[Name:emotion:sfx_id]: text`; animated burst cards use `[Name:sfx]: TEXT` (`shock` audio uses `:shock` expression).
- [ ] **System Windows Shorthand:** Only `[SYS_*]` shorthand tags used — zero `[SYSWINDOW: {...}]` JSON blobs; all themes/frames/SVG icons exist in valid catalogs; Shop items include stat bonuses (`ATK +240`) so equip/Bag/Profile sync works; `[SYS_STATUS]` keeps bars (`HP:90`, `MP:80`) in separate `|` slots.
- [ ] **Interactive Choice Safety:** `[CHOICE: Question | Opt -> [Name:expr]: Reply | ...]` uses explicit expression tags in branches and zero extra `|` or `->` inside branch replies.
- [ ] **Story Quality & Formatting:** Opens with a 3-second hook (zero greeting filler), escalates via Act 2 & Act 3 twist, ends on a crisp punchline/cliffhanger, and outputs raw plain text with 1 command per line, zero code fences, zero bullets, and zero intro/outro chatter.

---

## PART 6 — FUTURE UPDATES & GOVERNANCE PROTOCOL

Whenever Chat Hub adds or modifies a screenplay feature in `app.js`, `system-windows.js`, `sakuga-vfx/`, or `index.html`, follow this mandatory 10-step process (never simply append unorganized lines to the bottom of `generateStudioAssetMarkdown`):

1. Re-audit the parser (`parseScriptLinesToMessages` + `parseSysWindowLine`) against all existing docs & UI help pills (`index.html`).
2. Preserve compatible functionality and update deprecations explicitly cleanly.
3. Document the new feature inside the appropriate hierarchical section of `SCREENPLAY_MASTER_SPEC.md` (`What it does -> Syntax -> Params -> Example -> When to use -> Restrictions`).
4. Verify no conflicts with Chat Modes, Scene Switches, POV rules, or System Modifiers.
5. Update or add an audited example (and run it through `parseScriptLinesToMessages` in VM!).
6. Update the Final Validation Checklist in both Part A & Part B.
7. Remove redundant prose and merge overlapping rules cleanly.
8. Aggressively re-optimize the **Compact Master Prompt** (`generateStudioAssetMarkdown()` in `app.js`) — verify byte size stays **under ~10–11 KB** for safe mobile/AI clipboard copy/paste.
9. Synchronize `index.html` (`About -> Things to Know`, Quick Tag Pills), `README.md`, `llms.txt`, and `copyRawStudioAssetList()`.
10. Run `node scratch/test_master_prompt.js`, `node scratch/test_system_windows.js`, and `node scratch/test_expressions_parsing.js` to prove 100% parser compatibility before committing.
