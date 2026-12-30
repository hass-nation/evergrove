# Evergrove

[Play on GitHub Pages](https://hass-nation.github.io/evergrove/)

Grow a village from eight settlers to twenty and keep building through the seasons. Choose Cozy Pixel Art, Modern Minimalist or Dark Fantasy anytime.

- Drag to explore, scroll or use + and − to zoom, and select the house icon to recenter.
- Inspect a villager to follow their work. Farmers harvest fields and foresters gather wood. Both return home to rest.
- Build cottages for 20 wood and plant fields for 10. Each cottage adds two beds. Every 12 simulation seconds each villager consumes one food. If a bed is available and at least 25 food remains, a newcomer joins for 15 food. The simulation supports 80 villagers.
- Use rain to increase harvests, bless a field for instant food, or clear structures with a meteor. Winter reduces yields. A day lasts 60 seconds and each season lasts three days.
- Open the journal for history, new worlds and save files. Browser saves are local to this site and device. Export a backup before clearing browser data.

## Run locally

Open index.html, or run python -m http.server 8000 in this directory and visit http://localhost:8000. No build, dependencies, backend or keys. GitHub Pages serves the root of main.

## Village council

Choose **Council** to visit Amberfall or Bluehaven. Both settlements grow as they gather food. Your actions affect their relationship with Evergrove.

- Gift 10 food for 20 trust. Trade opens at 40 trust. Amberfall delivers wood and Bluehaven delivers food. Trade raises trust and delivers six units every 15 simulation seconds.
- At 70 trust, upgrade trade to an alliance for double shipments and two additional soldiers.
- Declaring war breaks the treaty. Population, allies and towns determine army size. Infantry close in and archers fire from range. Signing a truce ends combat immediately. Victory earns 20 wood and food. Defeat costs up to 20 of each. A successful assault transfers a province. A repelled siege leaves borders unchanged.
- The family tree links grandparents, parents, siblings and children. Pick a relative to navigate or follow a villager. Older saves receive generated founding families because they lack ancestry records. As households fill, new arrivals can join unrelated parents or start a new line.
- Locate deer, rabbits and foxes or release one for five food. Foxes hunt rabbits. Herbivores reproduce outside winter.

Opening Council pauses the simulation. Save files include treaties, battles, family links and wildlife.

## Territorial conquest

Open **Borders** for a map of 42 provinces. Green belongs to Evergrove, orange to Amberfall and blue to Bluehaven. Crowns mark capitals, houses mark settlements and plus signs mark unclaimed land.

1. Pick an unclaimed province sharing an edge with yours. Claim it for 10 wood.
2. Pick an owned province with an open central site. Spend 25 wood and 15 food to found a settlement. Visit it to see the cottages and flag.
3. Each additional town adds one soldier and provides three food and wood every 15 simulation seconds. Rival towns provide food and military power to their owner.
4. Win wars to capture provinces, prioritizing shared frontiers. The defending capital falls last. Captured cottages and farms no longer support Evergrove. If defeated, use Reclaim capital in Borders to restart from one province in the same world.

Rivals attempt expansion every minute, found settlements and clash when they share a border. Neutral neighbors with less than 20 trust can invade every three minutes. Conquer both rival capitals to win. The sandbox continues after victory.

## Armies and sieges

- In **Borders**, select a green province. Walls cost 20 wood and absorb 80 damage. A castle costs 40 wood, absorbs 120 damage and fires at nearby attackers during a siege. Fortifying a contested province is locked until the campaign ends.
- In **Council → Realms**, declare war and choose **Command army**. The camera follows the troops. Drag to detach or click the battle banner to follow again. Pause or change speed with the regular clock controls.
- During war, send two archers for 10 wood or two infantry and one archer for 15 wood. They march from the capital. A truce recalls both armies.
- After the field battle, survivors march to the opposing province. Walls must fall before the castle. If the castle eliminates the last attackers, the province holds. Damage persists after combat. Destroyed defenses can be rebuilt.
- The game saves soldier positions, health, arrows in flight and fort damage. Existing single campaigns migrate into the new front list.

## Commanding multiple fronts

Evergrove can fight Amberfall and Bluehaven simultaneously. A third battle between the two rivals can run alongside yours. Each front has its own army, target provinces, shots and orders. Signing a truce only ends the selected war. Wood is shared across your forces.

Choose a front in the command bar to follow it. **Move** lets you pick dry land on the map. The army holds that position on arrival. **Hold** defends the current area, **Retreat** regroups at Evergrove and **Attack** resumes pursuit and siege. Pause to issue orders across several fronts.

Choose **Line** for a wide front, **Wedge** for a pointed advance or **Column** for a narrow march. Troops break formation for close combat. Orders affect the selected squad, or the whole front when no squad is selected.

New armies include cavalry and a catapult. In **Council → Realms**, spend 18 wood on two fast cavalry or 25 wood on a catapult. Stones damage nearby enemy soldiers and deal 36 damage against fortifications.

## Release guide

Use **How to play** in the main menu to start the guided objectives. **New world** lets you choose two or three kingdoms, 20 or 42 playable provinces, an island or valley setting, fog, a seed and a victory objective. New worlds replace your active game. The menu provides three manual slots plus one automatic backup, stored in the current browser. The journal can export a JSON file to move between devices.

| Council tab | What to try |
| --- | --- |
| Census and Family tree | Choose a citizen, change jobs and follow them across the map. |
| Economy | Build a quarry or mine. Watch the shipment return to town. Build a smithy to consume iron and coal. |
| Crown | Hold a festival to improve loyalty. Switch government for succession and income bonuses. When unrest starts, open Crown to negotiate a tax holiday or reinforce the local garrison before rebels attack. |
| Research | Invest science in eight fields. Each three discoveries unlock another age and a building plan. |
| Powers | Pair portals or test how the town recovers from a flood. |
| Military and Fleet | Build a dock and launch river ships. Check food reserves to avoid surrender. |
| Studio | Save a PNG, hide the interface or play a local audio file. |
| Guide | Check goals, achievement history and daily population and supply records. |

The clock pauses in dialogs. Press Space to pause on the map, WASD to pan, C for Council, B for Borders, M for the minimap or H for cinematic view. After an online load on GitHub Pages, the service worker stores game files for offline visits. Saves and local music stay on the device.

## Engineering and verification

The game uses Canvas and plain JavaScript without a build step. Simulation, terrain, rendering, military systems, economics and UI live in separate scripts loaded in dependency order. GitHub Pages deploys the root of main. See [release history](CHANGELOG.md).

For automated checks install Playwright in a test environment with Microsoft Edge available. Run these from the repository root.

```sh
node tests/controls.cjs
node tests/release.cjs
node tests/release.cjs https://hass-nation.github.io/evergrove/
```

The test browser uses an isolated profile. The HTTPS check also reloads with the network disabled.

## Scope

This release supports up to 80 villagers. Large-scale simulation, additional independent kingdoms beyond three, persistent rebel kingdoms and a bundled original score remain future work. The island setting uses the same province grid. The military simulation uses a river fleet and the central bridge.
