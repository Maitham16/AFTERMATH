# AFTERMATH

**What Happens When Humans Disappear?**

Explore a fictional river city in 3D. Freeze time at a street corner, remove the people and return a thousand years later.

## Run locally

Download the [complete project](https://github.com/Maitham16/AFTERMATH/archive/refs/heads/main.zip), extract the archive and open `index.html` in a browser with WebGL 2 enabled. No server, network connection or API key is required. The [starter](https://github.com/Maitham16/AFTERMATH/archive/refs/tags/starter.zip) supplies the page, styles and bundled library for coding along. Its application scripts are intentionally absent.

1. Try **Street** and **Night view** to see how traffic, pedestrians, signals and lights work. Drag to orbit and scroll to zoom.
2. Select **Remove all people**. Press **Play**, change speed or enter a year. The small plus and minus controls advance or rewind one year.
3. Click a block to inspect its local vegetation and surviving buildings. Use **Map** to locate it. The collapse and bridge shortcuts always jump to the abandoned timeline.
4. Switch to **Compare maintained city** without changing the lens or date. Try different rainfall levels. Export CSV includes 1,001 annual snapshots per scenario with fractional road and vegetation scores.
5. For a close comparison, choose **Clock tower** and step back a year. Reset brings the city back to a normal afternoon with residents and utilities.

## Model

This is a deterministic toy model for visual experiments. The dates and rates are inventions. They cannot establish real building lifetimes, ecosystem recovery rates or engineering risks.

- `city.js` generates 64 blocks and 197 buildings for seed 73. The population is eight residents per floor. The maintained city has perfect repairs and fixed occupancy. A sample crowd and traffic represent activity on screen. The removal event cuts grid power, stops traffic and discontinues all maintenance immediately.
- Each year the same seeded rainfall sequence is multiplied by 0.45, 1 or 1.65. Road wear increases with water exposure, proximity to the river and plant growth. A block gains vegetation from its own growth, its neighbors, rain and cracks. The index is the average saturation across blocks. It does not measure canopy area.
- Structures accumulate damage against individual budgets. At damage 1 the structure becomes rubble. Bridge limits are 280, 535 and 351 corrosion units. After 235 units the banks retreat. The water and vegetation are illustrative geometry. There is no fluid solver, structural mechanics solver or model of population loss.
- `scenery.js` draws batched 3D geometry, the facades, vegetation, damage and camera. `streets.js` animates vehicles, simulated people, reflections and birds. `studio.js` manages time, camera controls, block inspection, the comparison chart and file export. The grid and traffic use an independent animation clock.

## Reproduce the experiment

With a recent Node.js release, run `node check.js 10` and `node --test tests.cjs`. Node is only needed for terminal checks.

| Rainfall | First collapse | Last bridge | Clock tower |
| --- | ---: | ---: | ---: |
| Dry | 122 | 935 | 784 |
| Normal | 74 | 509 | 524 |
| Wet | 52 | 333 | 381 |

The two histories share a map. Use the same seed to isolate rainfall as an input. All three empty scenarios finish with no intact buildings and no usable bridges. The maintained history retains the original city by construction.

## License

MIT. Bundled Three.js code is covered by the license in `assets/THREE-LICENSE.txt`. No telemetry or remote assets.
