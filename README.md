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
- At 70 trust, upgrade trade to an alliance for double shipments and five additional military power.
- Declaring war breaks the treaty. Both armies begin with 30 strength. Population, allies, reinforcements and chance decide damage every five simulation seconds. Signing a truce ends combat immediately. Victory earns 20 wood and food. Defeat costs up to 20 of each. The victor captures a province and the two sides return to peace.
- The family tree links grandparents, parents, siblings and children. Pick a relative to navigate or follow a villager. Older saves receive generated founding families because they lack ancestry records. As households fill, new arrivals can join unrelated parents or start a new line.
- Locate deer, rabbits and foxes or release one for five food. Foxes hunt rabbits. Herbivores reproduce outside winter.

The clock continues in Council unless paused. Save files include treaties, battles, family links and wildlife.

## Territorial conquest

Open **Borders** for a map of 42 provinces. Green belongs to Evergrove, orange to Amberfall and blue to Bluehaven. Crowns mark capitals, houses mark settlements and plus signs mark unclaimed land.

1. Pick an unclaimed province sharing an edge with yours. Claim it for 10 wood.
2. Pick an owned province with an open central site. Spend 25 wood and 15 food to found a settlement. Visit it to see the cottages and flag.
3. Each additional town adds two military power and provides three food and wood every 15 simulation seconds. Rival towns provide food and military power to their owner.
4. Win wars to capture provinces, prioritizing shared frontiers. The defending capital falls last. Captured cottages and farms no longer support Evergrove. If defeated, use Reclaim capital in Borders to restart from one province in the same world.

Rivals attempt expansion every minute, found settlements and clash when they share a border. Neutral neighbors with less than 20 trust can invade every three minutes. Conquer both rival capitals to win. The sandbox continues after victory.
