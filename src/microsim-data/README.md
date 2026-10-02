# MicroSim map data generators

These scripts build the `*-data.js` files used by four map MicroSims
(`central-states`, `remaining-states`, `state-borders`, `major-cities`) from
[Natural Earth](https://www.naturalearthdata.com/) vector data, so the sims do
not depend on a tile basemap.

## Running

Download the Natural Earth GeoJSON files the scripts open into
`src/microsim-data/ne/` (or point `NE_DATA` at a directory that holds them),
then run a builder from anywhere:

```bash
python3 src/microsim-data/build_central.py
python3 src/microsim-data/build_remaining.py
python3 src/microsim-data/build_borders.py
python3 src/microsim-data/build_cities.py
```

Each builder writes its output into the matching `docs/sims/<sim-id>/` directory.
`base_data.py` and `borders_lib.py` are shared helpers.

The `ne/` directory is not committed.
