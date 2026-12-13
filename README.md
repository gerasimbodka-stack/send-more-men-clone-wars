# Clone Wars for SEND MORE MEN

## Force Heroes, squads and Droidekas

- **Star Wars** contains the Galactic Republic and Separatist Droid Army. Clone and B1 sprites have updated helmet and armor details. Republic blasters fire blue bolts, Separatist blasters fire red.
- **Force Heroes** contains the Jedi Order and Sith Order. Each starts with one original hero. In a regular faction, add its hero using the unit count control. During battle use **MAN VIEW** or hover the hero and press **F** to control them directly.
- A hero can reflect blaster fire coming from the front if their weapon arm is intact and they are free to defend. Repeated fire exhausts their focus, while attacks from outside the guard arc land normally. Focus returns after a brief break. A reflected bolt cannot be reflected again.
- The **Droideka** carries twin blasters and a rechargeable projectile shield. The shield has 365 points of charge and absorbs the strike that breaks it. Further hits reach the droid. Shield hits pulse along the bubble rim. Sustained hits delay recharge, and melee bypasses the shield.

- Clone squads spread out on the approach and slow their advance while reloading. B1s maintain more pressure. Support gunners and marksmen hold wider spacing. Player orders and native cover handling take priority.
- Clone grenadiers carry two frag grenades. AI throws at groups of at least three opponents, checks for nearby friendlies, and limits overlapping throws. Grenades also use the game's native animation and manual controls.
- Droidekas fold, roll at 6.5 m/s on open ground, then deploy before activating their shield and firing. Their two twin-barrel cannons fire in alternating bursts. The bolts have stronger tracers; per-bolt damage is unchanged. Rolling contact can damage an enemy, with a cooldown per enemy.

- B1s and B2s form ranks in squads of up to 24 and march upright under AI control. B1s carry their rifles near the hips, while charcoal-armored B2s raise their integrated wrist blaster to fire. B2 frontal armor deflects light ballistic fire and reduces plasma damage; rear hits and armor-piercing weapons are more effective. Dedicated sniper droids can still go prone.
- Droids show sparks on impact and retain a short-lived glow that cools into a scorch mark. The Jedi and Sith now swing their saber visibly on a successful deflection.

- B2s can engage a visible target at up to 102 m with autonomous fire and reload empty magazines. B1 riflemen and snipers share the same standing chassis with different paint and rifles.
- Droideka ramming checks the path ahead and can displace fallen enemies. Saber users alternate three guard sweeps.
- Add a Jedi Acrobat or Sith Arcanist using the unit count control. In MAN VIEW, press **Alt+Q** during battle. The Vanguard and Acrobat push enemies, the Duelist lifts and throws one enemy, and the Arcanist shocks up to three targets. The Acrobat can evade a shot while moving.

- B1s and B2s form separate platoons. A rifle or wrist blaster can fire from any unblocked position, and a unit with a friendly in its firing line sidesteps to get a new angle.
- Force heroes use their abilities under AI control. Direct control still supports Alt+Q. Deflections use stamina and a front arc.

- The **Vehicles** tab contains Republic Recon with the AT-RT scout walker. Separatist Armor contains the AAT repulsorlift tank, with a slow main cannon and a close-range coaxial blaster. Both vehicles are also optional units in their parent factions. B1 and B2 can fire while advancing.

## Install on Windows

1. Close the game.
2. [Download and run the auto-installer](https://github.com/gerasimbodka-stack/send-more-men-clone-wars/releases/latest/download/SMM-CloneWars-AutoInstall.bat). For a manual install, extract the release source ZIP and run `install_mod.bat`. The installer detects the Steam folder or asks for its path. It can upgrade earlier Clone Wars builds using the existing vanilla backup. For a different script mod, uninstall it before installing Clone Wars.
3. Launch through Steam. Open **Custom Battle**, then **Change Army** to find both tabs.

Run `uninstall_mod.bat` to restore the saved original archive. This package supports local Custom Battle on the tested Steam build. A future game update may require a new patch.

Editable gameplay and sprite data are in `src/clone-wars.js`.
