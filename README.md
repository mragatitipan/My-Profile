# My-Profile — Interactive 3D LEGO Portfolio World

An interactive 3D web portfolio for **Muhammad Raga Titipan, S.T., M.T.** built with **Vanilla ES Modules**, **Three.js v0.160.0**, **PHP Native**, and a flat-file **JSON** backend (`data/profile.json`).

Explore a stylized LEGO-inspired Mini Jakarta world featuring **Monas**, **Telkom University**, **Rohtek · Pupuk Kujang**, **Nutech Integrasi**, **Projects**, **Contact**, and **Gelora Bung Karno Stadium**—complete with a **Career Quest (`0/5`–`5/5`)** exploration system.

---

## ✨ Key Features

- **Interactive 3D LEGO World:**
  - **Monas & Lapangan Merdeka** at the center with procedural PBR batik-patterned plazas, sidewalks, and curbs.
  - **Career Quest (`0/5`–`5/5`):** Visit 5 career milestones (`Telkom University`, `Rohtek · Pupuk Kujang`, `Nutech Integrasi`, `Projects`, `Contact`) and press `E` to inspect details.
  - **Gelora Bung Karno Stadium:** Full 360° stadium with open `GATE A · ENTRANCE`, red running track with white lane dividers & on-track joggers, floodlights, proportional goals, goalkeepers, and an active football match.
  - **Living City & Traffic:** Multi-speed vehicles (TransJakarta bus with drop-off, angkot, cars, motorcycles) with rotating wheels, two-way elevated MRT, 3 outer-ring trains (Commercial, Cargo, Express), news helicopter orbiting Monas, active construction crane + excavator + forklift with LEGO operators, and diverse citizen activities (live singer, selfie, vlogger, road repair, cyclists, spreading office crosswalk group).
- **NPC Voice & LEGO Speech Bubbles:**
  - Proximity-based NPC conversations about Muhammad Raga Titipan with Web Speech API (`speechSynthesis`) + Web Audio fallback and a **Sound ON/OFF** toggle.
- **Full EN ↔ ID Translator:**
  - Instant language switcher (`🌐 EN` / `🌐 ID`) across the Landing Page, 3D HUD, Stadium UI, modals, and NPC speech/voice.
- **Smooth Camera & Solid Colliders:**
  - Dive-in camera transition on **Explore 3D World**, zoom-out transition on **Exit World**, centered third-person camera (`WASD` + `Shift` + Mouse), and sliding collision against buildings and monuments.
- **Built-in Admin Studio (`admin.html`):**
  - Manage profile, education, experience, projects, and skills stored in `data/profile.json` via `api/admin.php` with automatic backup (`data/profile.bak.json`).

---

## 🛠️ Tech Stack

- **Frontend & 3D:** HTML5, CSS3, Vanilla JavaScript (ES Modules + `importmap`), Three.js `v0.160.0` (PBR `ACESFilmicToneMapping`, `RoomEnvironment`, `PCFSoftShadowMap`, `InstancedMesh`)
- **Backend:** Native PHP (`api/admin.php`, `api/config.php`)
- **Database:** Flat-file JSON (`data/profile.json`)
- **Server:** Apache / XAMPP

---

## 🎮 Controls

| Input | Action |
| :--- | :--- |
| `W` `A` `S` `D` | Move character |
| `Shift` + `WASD` | Run |
| `Space` | Jump |
| `Click` + `Mouse` | Rotate camera |
| `Scroll` | Zoom in / out |
| `E` | Interact / Open Career Quest info |

---

## 📁 Project Structure

```text
rga/
├── index.html          # Main landing page + 3D world canvas & HUD
├── admin.html          # Admin Studio UI
├── api/
│   ├── admin.php       # Session auth & JSON save endpoint
│   └── config.php      # Admin password configuration
├── css/
│   └── style.css       # Landing, HUD, LEGO speech bubble & loader styles
├── data/
│   └── profile.json    # Portfolio content & Career Quest data
└── js/
    ├── app.js          # App bootstrap
    ├── main.js         # Renderer, transitions, game loop & UI bindings
    ├── world.js        # 3D world, buildings, stadium, crane & colliders
    ├── player.js       # LEGO Minifigure MC & sliding collision
    ├── traffic.js      # Vehicles, trains, NPCs & citizen activities
    ├── cameraRig.js    # Third-person orbit camera
    ├── audio.js        # NPC speech synthesis & audio fallback
    ├── i18n.js         # EN <-> ID translator
    ├── ui.js           # Modals, prompts & Career Quest tracker
    ├── data.js         # Profile loader & quest spot mapper
    ├── landing.js      # Landing page renderer
    ├── input.js        # Keyboard & touch input handler
    └── config.js       # World, player & camera constants
```

---

## 🚀 Local Setup (XAMPP)

1. Clone or place this repository inside `C:\xampp\htdocs\rga`.
2. Start **Apache** in the XAMPP Control Panel.
3. Open `http://localhost/rga/` in your browser.
4. To edit portfolio data, open `http://localhost/rga/admin.html` (update `ADMIN_PASSWORD` in `api/config.php` before deploying online).

---

## 🔒 Cloning, Usage & Security Notice

- **Status:** Currently under active maintenance (`index.html` serves the maintenance page on GitHub Pages).
- **Cloning:**
  ```bash
  git clone https://github.com/mragatitipan/My-Profile.git
  ```
- **Security:** Never commit real credentials (`api/config.php`, `.env`, or `data/profile.bak.json`). Always configure your own `ADMIN_PASSWORD` locally before running `admin.html` on PHP/XAMPP.
- **License:** Licensed under the [MIT License](LICENSE). Please provide proper attribution if you reuse or adapt parts of this project.
