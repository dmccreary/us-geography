import os
REPO=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import os
from base_data import *
OUT=os.path.join(REPO, 'docs/sims/central-states/central-states-data.js')
want=['Mississippi','Missouri','Ohio','Arkansas','Tennessee']
rv=rivers(want)
with open(OUT,'w') as f:
    f.write('// Midwest and Southern States MicroSim - geographic data\n'+HEADER_NE+'\n')
    write_obj(f,'RIVER_LINES',rv,'Rivers: ne_50m_rivers_lake_centerlines.geojson (river + lake centerline segments)')
    write_obj(f,'GREAT_LAKES',great_lakes(),'Great Lakes: ne_110m_lakes.geojson')
    write_obj(f,'NEIGHBOR_LAND',neighbor_land(),'Neighboring countries (background only): ne_110m_admin_0_countries.geojson')
for n in want: print(n, len(rv[n]),'segments', sum(len(s) for s in rv[n]),'pts')
print(os.path.getsize(OUT))
