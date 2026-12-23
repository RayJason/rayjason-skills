# Card motion

> Repository Path: [`RayJason/rayjason-skills/amap-footprint-live`](https://github.com/RayJason/rayjason-skills/tree/main/amap-footprint-live)

Use [the presets](../references/customization-presets.md) for rendering options. The 10-second timeline has three phases. The entrance ends at 4.82 s, the first card receives the breeze at 4.96 s, and the final 0.28 s or more holds the resting poses. The photo zoom remains independent.

## How it works

- `layout.js` assigns resting poses and entrance times. Short breeze clips scale the entrance to leave time for the wave. Entrance-only clips keep their own timing.
- `gust.js` plans one wave per export. Arrival time follows radius in reference coordinates with a small angular variation shared by neighbours. The random stream for each chronological card controls its effective mass, damping and local wind. The motion is a damped spring approximation with no collision simulation.
- The sampler integrates a smooth pressure pulse at fixed steps. Tilt responds first, followed by twist, slide and lift. The last samples taper to zero. The HTML samples by absolute time, so seeking does not require replaying earlier frames.
- The tilt axis is tangent to the outward direction and passes through the card centre. CSS applies the offsets to the original 3D pose. The cover bypasses the wave. Keep the sampler self-contained because the HTML embeds its source.
- `generate.js` saves effective timing in the manifest. It captures `round(duration × fps)` frames starting at zero. Including the endpoint would add an extra frame.

Run `node --test tests/*.test.js` (or `bun test`) from this directory’s parent after changing motion. Inspect the inner cards, the outer corners and the final hold using the frame sampling procedure in [SKILL.md](../SKILL.md).
