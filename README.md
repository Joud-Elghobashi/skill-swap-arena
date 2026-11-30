# Skill Swap Arena
**Live site:** https://joud-elghobashi.github.io/skill-swap-arena/

**Trade what you know for what you want to learn.**

Skill Swap Arena is a website where people exchange skills instead of paying for them. You teach something you're good at, and learn something you need from someone else: an hour of design for an hour of guitar, for example.

To keep it fun, Skill Swap Arena works like a game. Members earn XP for every swap, level up, unlock badges, take on weekly challenges and climb a leaderboard.

## Features

- **Skill matching quiz**: a few quick questions find your best swap partners
- **Explore skills**: search, filter and sort skill cards, and flip them for details
- **Profile**: your level, XP progress, badges and activity
- **Challenges and leaderboard**: weekly challenges for bonus XP, a live ranking and a daily reward wheel
- **Join and request a swap**: forms that check your input as you type
- **Saved progress**: your XP and progress stay in your browser between visits
- **Skill verification**: a 10-question test to prove you can teach a skill, with written answers marked partly by an AI   model
- **Automatic checks**: a test page that verifies the XP and level rules

## Pages

| Page | File | What it does |
|---|---|---|
| Home | `index.html` | Introduces Skill Swap Arena and how a swap works |
| Explore | `explore.html` | Browse and search all listed skills |
| Quiz | `quiz.html` | Finds your best matches |
| Profile | `profile.html` | Shows your level, XP and badges |
| Challenges | `challenges.html` | Weekly challenges, leaderboard and reward wheel |
| Join | `join.html` | Create a profile or request a swap |
| Verify | `verify.html` | Skill verification tests |
| Tests | `tests.html` | Automatic checks for the XP system |

## Built with

- **HTML5**: page structure, multimedia and forms
- **CSS3**: layout, styling, animations and responsive design for phones
- **JavaScript**: interactivity, input validation and the XP system
- **Transformers.js**: a small AI model that runs inside the browser to mark written answers. No server or API key; if it cannot load, the site falls back to plain JavaScript

The website is front-end only. There is no server or database: the skills data is stored in a JavaScript file, and each visitor's progress is saved in their browser with `localStorage`.

## Project structure

```
skill-swap-arena/
├── index.html, explore.html, quiz.html,
│   profile.html, challenges.html, join.html
├── css/      styles (one shared file + one per page)
├── js/       scripts (shared data and XP system + one per page)
├── images/   pictures and icons
└── media/    video and audio
```

## Team

| Member | Responsible for |
|---|---|
| Shaima | Home page and site layout |
| Yara | Explore page and skills data |
| Maria | Quiz, Profile and XP system |
| Joud | Join, Request a Swap and Challenges |

## Course

Web Programming (1501341), Department of Computer Science, University of Sharjah, Fall 2026–2027.
