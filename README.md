# AMRsense Awareness Game: Snake & Ladder

**Play, learn and stop AMR.**

The AMRsense Awareness Game is the Snake & Ladder that families in India already
know, with one change: every snake is a bad medicine habit, every ladder is a good
one, and blue **?** squares ask short questions about antimicrobial resistance (AMR).
Players come for the game. They leave knowing a little more about how to keep
antibiotics working.

It runs on Android phones and inside the AMRsense app, works fully offline, and is
available in **English, Hindi (हिन्दी) and Kannada (ಕನ್ನಡ)**.

---

## Why a game about AMR?

Antimicrobial resistance happens when bacteria and other germs change so that the
medicines meant to kill them stop working. Common infections then become harder,
costlier, and sometimes impossible to treat. In 2019, bacterial AMR was directly
responsible for an estimated 1.27 million deaths worldwide
([GRAM study, The Lancet, 2022](https://doi.org/10.1016/S0140-6736(21)02724-0)).

Much of the problem comes from everyday choices:

- taking antibiotics without a prescription,
- stopping a course early or sharing leftover tablets,
- asking for antibiotics for colds and flu, which are caused by viruses,
- giving antibiotics to healthy animals,
- throwing medicines into drains and open land.

Posters and lectures tell people this. A game lets them **feel** it: you climb when
you wash your hands or finish the course, and you slide down when you share
medicine. The lesson arrives at the moment it means something.

---

## How the game helps the community

### People learn without being taught
Nobody is asked to read a leaflet. A child lands on a snake, sees
"Shared medicine!", and slides from 38 to 3. That lesson is remembered because it
cost them the game.

### No penalty for not knowing
A wrong answer costs nothing: the player sees the right answer and a one-line
explanation. A right answer wins a reward card (an extra roll or a Vaccine Shield).
Learning feels like winning, not like a test.

### It is played together
One phone, up to 4 players, taking turns. Grandparents, parents and children play
the same round, read the same facts aloud, and talk about them. Elders often decide
how a family uses medicine, so having them in the game matters.

### It reaches people where they are
- **Works offline**, so it runs in villages and health camps without internet.
- **Hindi and Kannada** for people who are more comfortable in their own language.
- **Read aloud** for children and for people who do not read easily.
- **Large text, easy mode, colour-blind shapes and less animation** so elders and
  people with low vision can play.

### Built for classrooms and health camps
The **Classroom / Health camp** mode lets a teacher, ASHA worker or health volunteer
run a group game with 2 to 4 teams. A scoreboard keeps wins and points across many
games, so a whole session becomes a friendly competition.

### It spreads by itself
After a game, players can share a result image on **WhatsApp** ("Asha won Level 2,
4/5 AMR answers correct"). Finishing all 4 levels earns a named
**AMR Champion certificate**. Each share is a small, trusted AMR message reaching
another family.

### Reasons to come back
A **daily AMR question** with a 🔥 streak, **18 AMR cards** to collect (one for every
snake and ladder lesson), and **unlockable** avatars, dice and boards keep people
returning, and each visit is another short lesson.

---

## How to play

1. Tap **Play now** and choose a level on the level map.
2. Choose how to play: vs Computer, Friends & Family, AMR Learning Challenge, or
   Classroom / Health camp.
3. Each player picks an avatar and a token colour.
4. **Tap the dice** to roll. You have **15 seconds**, or your turn passes to the next
   player.
5. **Ladders** are good habits and lift you up. **Snakes** are superbugs and pull
   you down. Each one shows its own AMR lesson.
6. Land on a blue **?** to answer an AMR question. A right answer wins a reward card:
   - 🎲 **Extra roll**
   - 🛡️ **Vaccine Shield**: blocks your next superbug bite.
7. Reach **exactly 100** to finish (or choose "Bounce back" in the settings).

Short on time? **Quick play** starts a 2-player or vs-computer game in one tap.

---

## Levels: four worlds

You need **⭐⭐** in a level (60% of AMR answers right) to open the next one.

| Level | World | Board | AMR topics | New in this level |
|---|---|---|---|---|
| 1 Beginner | 🏡 Village | 8 snakes, 8 ladders | Hygiene, germs, using antibiotics | Reward cards for right answers |
| 2 Explorer | 🏥 Hospital | 8 snakes, 7 ladders | Doctors, vaccines, using antibiotics | 3 right answers in a row = combo bonus |
| 3 Expert | 🐄 Farm | 9 snakes, 6 ladders | Animal health, environment, community | Choose your own reward card |
| 4 AMR Champion | 🦠 Superbug's lair | 10 snakes, 5 ladders | All topics, hardest questions | The Superbug boss moves on the board |

Stars: ⭐ for finishing, ⭐⭐ for 60% right, ⭐⭐⭐ for 80% right.

---

## What players learn

There are **200 AMR questions** in all three languages, in 8 topics:

| Topic | Examples |
|---|---|
| 💊 Responsible antibiotic use | Who decides you need an antibiotic? Why finish the course? |
| 🦠 Bacteria vs viruses | Do antibiotics cure colds, flu or dengue? |
| 🧼 Hygiene | How long to wash hands, safe water, food safety |
| 💉 Vaccination | How vaccines reduce antibiotic use |
| 🩺 Doctor consultation | What to tell the doctor, what a prescription is |
| 🐄 Animal health | Vets, withdrawal periods for milk and meat |
| 🌍 Environment | Safe disposal of medicines, clean water and drains |
| 🤝 Community awareness | One Health, World AMR Awareness Week, sharing true facts |

Questions already seen are remembered, so new games bring new questions.

---

## Who it is for

- **Families** playing together at home.
- **Schools**, as a classroom activity on health and hygiene.
- **ASHA workers, health volunteers and NGOs** at camps and community meetings.
- **Farmers and animal keepers** (Level 3 covers animal antibiotics).
- **Anyone** who wants to understand AMR in 10 minutes of play.

---

## Content and accuracy

The questions and lessons follow common public-health advice on AMR. The game is
for **awareness only**. It is not medical advice: always follow your doctor's,
pharmacist's or vet's advice.

Before a public release:

- an **AMR or public-health expert** should review the questions and lessons, and
- **native speakers** should review the Hindi and Kannada text, which are draft
  translations.

---

## For developers

React 18 + Vite 5. Runs as an Android APK (Capacitor 7) or inside the AMRsense
React Native app (WebView).

```sh
npm install
npm run dev          # play in the browser (Network URL works on a phone on the same Wi-Fi)
npm run simulate     # plays hundreds of full games and checks every rule
npm run build        # web build in dist/
npm run build:rn     # single-file build for the AMRsense React Native app
```

- **Android APK:** `powershell -ExecutionPolicy Bypass -File build-apk.ps1`
  (output `AMRsense-SnakeLadder.apk`, debug build).
- **Inside the AMRsense app:** see [`rn-integration/README.md`](rn-integration/README.md).

| Folder | Contents |
|---|---|
| `src/engine` | Game rules (pure functions, fully tested) |
| `src/data` | Questions (EN/HI/KN), boards, lessons, levels, rewards |
| `src/screens`, `src/components` | Screens and UI |
| `src/i18n` | English, Hindi and Kannada text |
| `src/services` | Saving, sound, vibration, read aloud, sharing, app bridge |
| `src/art` | SVG avatars and mascots |
| `scripts` | Game simulator and board layout generator |
| `rn-integration` | Files for the AMRsense React Native app |

To change the download link on shared images, set `SHARE_URL` in `src/config.js`.

---

*AMRsense: every game played is one more family that knows antibiotics are precious.*
