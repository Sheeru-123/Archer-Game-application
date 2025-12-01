
# 🎯 Archer Shooting Game

A fast-paced browser-based archery game built using **HTML, CSS, and JavaScript**.
Players shoot moving targets, earn points, track their performance, and compete on a local leaderboard.

---

## 📁 Project Structure

* **index.html** — Login page for entering username/password.
* **main.html** — Main gameplay screen, canvas, HUD, overlays, leaderboard, settings & help.
* **style.css** — Complete UI styling, animations, responsive layout.
* **script.js** — Entire game logic: movement, shooting, target spawning, collisions, scoring, leaderboard (localStorage), themes, overlays, HUD, countdown, etc.

---

## 🚀 Features

### 🔐 Login System

* Username & password check (local only)
* Redirects to game page on success

### 🏹 Gameplay

* Archer movement using **Arrow keys / W / S**
* Shoot with **Spacebar**
* Moving targets with random patterns
* Golden target gives **+50 points**
* Floating score effect on hit

### ⏱ Game Timer

* 60-second game duration
* Animated countdown (3 → GO!)

### 📊 HUD (In-Game Display)

* Player name
* Score
* Time left

### 🏆 Leaderboard (LocalStorage)

* Saves top 50 high scores
* Shows rank, score, date
* Reset option
* Displays **Your Position** after each game

### 👤 Player Profile Dropdown

* Save player name
* Settings
* Help
* Logout

### ⚙️ Settings

* Dark theme toggle
* Sound toggle (placeholder)

### 💬 Help Menu

* Shows controls, gameplay tips

### 🎨 UI / Styling

* Neon-styled HUD
* Gradient backgrounds
* Dropdown menus
* Responsive layout
* Smooth animations

---

## 🕹 Controls

| Action           | Key               |
| ---------------- | ----------------- |
| Move Up          | ↑ Arrow / W       |
| Move Down        | ↓ Arrow / S       |
| Shoot            | Space             |
| Start Game       | S or Start button |
| Open Leaderboard | L                 |

---

## 📦 Installation

1. Download or clone this project:

```bash
git clone https://github.com/your-username/archer-shooting-game.git
```

2. Open **index.html** in any browser.

3. Login → Play → Enjoy!

---

## 📈 How It Works (Technical Overview)

* Uses **HTML Canvas** for rendering game animations
* Collision detection using distance formula
* Animation handled via **requestAnimationFrame()**
* Player data & leaderboard stored in **localStorage**
* Fully custom UI (no libraries)

---

## 🧩 Possible Future Improvements

* Sound effects
* Difficulty levels
* More player avatars
* Online leaderboard
* Power-ups and obstacles

---

## 🤝 Contributing

Pull requests welcomed!
Feel free to open issues for suggestions.

---

## 📄 License

This project is free to use for learning and personal development.

