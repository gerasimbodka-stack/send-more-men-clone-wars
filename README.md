<div align="center">

# Clone Wars mod for SEND MORE MEN

**Clone armies, droids, walkers, Force heroes and fleet battles under the Death Star**

**English** · [Русский](README.ru.md)

[**Download the auto-installer**](https://github.com/gerasimbodka-stack/send-more-men-clone-wars/releases/latest/download/SMM-CloneWars-AutoInstall.bat) · [**Uninstall**](https://github.com/gerasimbodka-stack/send-more-men-clone-wars/releases/latest/download/SMM-Uninstall.bat)

[Space](#fleet-battles) · [Ground](#ground-war) · [Install](#install) · [Controls](#flying-a-fighter) · [Uninstall](#uninstall)

![Clone Wars mod cover](intro/splash.jpg)

</div>

## Fleet battles

Pick **Rebel Squadron** or **Imperial Squadron** and the fight moves to open space.

- 3D capital ships with rotating turrets, shields that light up where they are hit, and hulls that shed plates and break apart.
- X-wings and TIE fighters that fly attack runs, evade and launch from their carriers.
- A Death Star with a working superlaser.
- The game opens on its own title picture, which fades into a fleet battle.

| ![Two cruisers trading fire](docs/screenshots/fleet-duel.jpg) | ![The superlaser fires](docs/screenshots/superlaser.jpg) |
|:-:|:-:|

## Ground war

- **Galactic Republic** and **Separatist Droid Army**: clone squads, B1 and B2 battle droids, Droidekas with rechargeable shields.
- **Force Heroes**: Jedi and Sith who deflect blaster fire and use the Force.
- **Vehicles**: AT-RT scouts, AAT tanks and heavy walkers.

| ![A big ground battle](docs/screenshots/mass-battle.jpg) | ![Battle droids advance](docs/screenshots/droid-army.jpg) |
|:-:|:-:|
| ![Clones around a walker](docs/screenshots/clone-walkers.jpg) | ![A shield dome](docs/screenshots/shield-dome.jpg) |

| ![Battle on an open field](docs/screenshots/open-field.jpg) | ![Droids under fire](docs/screenshots/droid-fire.jpg) |
|:-:|:-:|

![Shields over a clone position](docs/screenshots/shields-ground.jpg)

## Install

[![GitHub repository and releases](docs/branding/github-releases.jpg)](https://github.com/gerasimbodka-stack/send-more-men-clone-wars/releases/latest)

[![All Steam Workshop creations by FG38](docs/branding/steam-workshop.jpg)](https://steamcommunity.com/profiles/76561199086253537/myworkshopfiles/)

[Public SEND MORE MEN mods on GitHub](https://github.com/gerasimbodka-stack?tab=repositories&q=send-more-men)

Windows, SEND MORE MEN **1.11.5** on Steam.

1. Close the game.
2. [Download `SMM-CloneWars-AutoInstall.bat`](https://github.com/gerasimbodka-stack/send-more-men-clone-wars/releases/latest/download/SMM-CloneWars-AutoInstall.bat) and run it. It downloads the latest release, finds the game and patches it. If it cannot find the game, it asks you to point at `SendMoreMen.exe`.
3. Start the game through Steam, open **Custom Battle**, then **Change Army**.

Windows may warn about a downloaded script: choose **More info**, then **Run anyway**.

Manual install: download the source ZIP of the [latest release](https://github.com/gerasimbodka-stack/send-more-men-clone-wars/releases/latest), extract it and run `install_mod.bat`.

The original game archive is saved as `app.asar.bak`. A game update removes the mod; run the installer again. If the update changed the code the mod relies on, the installer stops and leaves the game untouched.

## Flying a fighter

In a space battle:

The X-wing and TIE have distinct cockpit interiors with live speed, altitude, heading, hull, thrust, and weapon status.

| Key | Action |
|---|---|
| **V** / **Esc** | **V** enters the cockpit; either key leaves it |
| **B** | Switch between the cockpit and the forward-facing chase camera |
| **N** | Switch to the next friendly fighter |
| Mouse | Aim and steer. Click to capture the mouse if needed |
| **A D** or **← →** | Turn left and right |
| **↑ ↓** or **R F** | Climb and dive. Press **X** to level off |
| **W S** / **Shift** | Speed up, slow down, or boost |
| Left click or **Space** | Fire |
| **C** | Barrel roll |

On the ground, put the cursor on a unit and press **F** to control it (MAN VIEW is only an info panel). **Alt+Q** uses a hero's Force ability.

## Keep the mod after game updates

A game update removes script mods. If you installed from the ZIP (keep the folder), you can have the mod put back automatically: in Steam open *SEND MORE MEN > Properties > Launch options* and enter, with your own folder path:

```
"C:\path\to\this-folder\SMM-Launch.bat" %command%
```

If a game update changes too much for the installer, the game starts without the mod and you need a newer mod version.

## Uninstall

Run `uninstall_mod.bat` from the release ZIP. It restores the saved original archive.

## Good to know

- Local Custom Battle only.
- Gameplay and sprite data are in `src/clone-wars.js`.
- This is an unofficial fan project, not affiliated with Lucasfilm, Disney or the developers of SEND MORE MEN. Star Wars and its artwork belong to their owners.

<a href="https://boosty.to/altart/donate"><img src="docs/branding/boosty-altart.jpg" alt="Support on Boosty"></a>
