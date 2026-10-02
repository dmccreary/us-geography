import os
REPO=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import os, json, collections
from borders_lib import load_states, shared_chains, chain, rings, key, km
from base_data import js, great_lakes, neighbor_land, write_obj, HEADER_NE
OUT=os.path.join(REPO, 'docs/sims/state-borders/state-borders-data.js')

R,M,L,S,O='river','mountain','lake','straight','other'
P37='37th parallel (37° N)'; P42='42nd parallel (42° N)'; P35='35th parallel (35° N)'; P41='41st parallel (41° N)'
P31='31st parallel (31° N)'; P3630='Parallel 36°30′ N'
NS='Surveyed line running north-south'; SV='Surveyed line'; COL='Colonial survey line'
MISS='Mississippi River'; OHIO='Ohio River'; MOR='Missouri River'
def lon(d): return f'Line of longitude ({d}° W)'
# Each border is listed in the order its points are stored. A tuple is
# (type, feature, cut) where cut is the (lng,lat) vertex at which this piece
# ends and the next piece begins (None = runs to the end of the border).
SPEC={
('Alabama','Florida'):[(S,P31,(-87.62,30.93)),(R,'Perdido River',None)],
('Alabama','Georgia'):[(S,SV,(-85.13,32.75)),(R,'Chattahoochee River',None)],
('Alabama','Mississippi'):[(S,SV,None)],
('Alabama','Tennessee'):[(S,P35,None)],
('Arizona','California'):[(R,'Colorado River',None)],
('Arizona','Nevada'):[(R,'Colorado River',(-114.02,36.19)),(S,lon(114),None)],
('Arizona','New Mexico'):[(S,lon(109),None)],
('Arizona','Utah'):[(S,P37,None)],
('Arkansas','Louisiana'):[(S,'33rd parallel (33° N)',None)],
('Arkansas','Mississippi'):[(R,MISS,None)],
('Arkansas','Missouri'):[(S,P3630,(-90.11,36.46)),(R,'St. Francis River',(-90.32,36.02)),(S,'36th parallel (36° N)',None)],
('Arkansas','Oklahoma'):[(S,SV,None)],
('Arkansas','Tennessee'):[(R,MISS,None)],
('Arkansas','Texas'):[(S,SV,(-94.00,33.58)),(R,'Red River',None)],
('California','Nevada'):[(S,lon(120),(-120.00,39.00)),(S,'Slanted line from Lake Tahoe to the Colorado River',None)],
('California','Oregon'):[(S,P42,None)],
('Colorado','Kansas'):[(S,lon(102),None)],
('Colorado','Nebraska'):[(S,P41,(-102.05,41.00)),(S,lon(102),None)],
('Colorado','New Mexico'):[(S,P37,None)],
('Colorado','Oklahoma'):[(S,P37,None)],
('Colorado','Utah'):[(S,lon(109),None)],
('Colorado','Wyoming'):[(S,P41,None)],
('Connecticut','Massachusetts'):[(S,COL,None)],
('Connecticut','New York'):[(S,COL,None)],
('Connecticut','Rhode Island'):[(S,COL,(-71.79,41.47)),(R,'Pawcatuck River',None)],
('Delaware','Maryland'):[(S,'Mason-Dixon survey lines',None)],
('Delaware','New Jersey'):[(R,'Delaware River',None)],
('Delaware','Pennsylvania'):[(O,'Twelve-Mile Circle',None)],
('District of Columbia','Maryland'):[(S,'Surveyed edges of the federal district',None)],
('District of Columbia','Virginia'):[(R,'Potomac River',None)],
('Florida','Georgia'):[(R,'Chattahoochee River',(-84.85,30.72)),(S,SV,(-82.23,30.53)),(R,'St. Marys River',None)],
('Georgia','North Carolina'):[(S,P35,None)],
('Georgia','South Carolina'):[(R,'Savannah River',None)],
('Georgia','Tennessee'):[(S,P35,None)],
('Idaho','Montana'):[(M,'Continental Divide and Bitterroot Range',(-115.97,47.95)),(S,lon(116),None)],
('Idaho','Nevada'):[(S,P42,None)],
('Idaho','Oregon'):[(S,lon(117),(-117.01,43.80)),(R,'Snake River',None)],
('Idaho','Utah'):[(S,P42,None)],
('Idaho','Washington'):[(R,'Snake River',(-117.00,46.33)),(S,lon(117),None)],
('Idaho','Wyoming'):[(S,lon(111),None)],
('Illinois','Indiana'):[(L,'Lake Michigan',(-87.52,41.76)),(S,NS,(-87.53,39.39)),(R,'Wabash River',None)],
('Illinois','Iowa'):[(R,MISS,None)],
('Illinois','Kentucky'):[(R,OHIO,None)],
('Illinois','Michigan'):[(L,'Lake Michigan',None)],
('Illinois','Missouri'):[(R,MISS,None)],
('Illinois','Wisconsin'):[(S,'Parallel 42°30′ N',(-87.81,42.50)),(L,'Lake Michigan',None)],
('Indiana','Kentucky'):[(R,OHIO,None)],
('Indiana','Michigan'):[(L,'Lake Michigan',(-86.82,41.76)),(S,'Surveyed line running east-west',None)],
('Indiana','Ohio'):[(S,NS,None)],
('Iowa','Minnesota'):[(S,'Parallel 43°30′ N',None)],
('Iowa','Missouri'):[(R,'Des Moines River',(-91.76,40.61)),(S,SV,None)],
('Iowa','Nebraska'):[(R,MOR,None)],
('Iowa','South Dakota'):[(R,'Big Sioux River',None)],
('Iowa','Wisconsin'):[(R,MISS,None)],
('Kansas','Missouri'):[(R,MOR,(-94.60,39.14)),(S,NS,None)],
('Kansas','Nebraska'):[(S,'40th parallel (40° N)',None)],
('Kansas','Oklahoma'):[(S,P37,None)],
('Kentucky','Missouri'):[(R,MISS,None)],
('Kentucky','Ohio'):[(R,OHIO,None)],
('Kentucky','Tennessee'):[(S,'Surveyed line near 36°30′ N',None)],
('Kentucky','Virginia'):[(M,'Cumberland Mountains',None)],
('Kentucky','West Virginia'):[(R,'Big Sandy River and Tug Fork',None)],
('Louisiana','Mississippi'):[(R,MISS,(-91.58,31.05)),(S,P31,(-89.76,31.01)),(R,'Pearl River',None)],
('Louisiana','Texas'):[(R,'Sabine River',(-94.00,31.94)),(S,NS,None)],
('Maine','New Hampshire'):[(S,COL,(-70.94,43.47)),(R,'Salmon Falls and Piscataqua Rivers',None)],
('Maryland','Pennsylvania'):[(S,'Mason-Dixon Line',None)],
('Maryland','West Virginia'):[(S,NS,(-79.49,39.21)),(R,'Potomac River',None)],
('Massachusetts','New Hampshire'):[(S,COL,(-71.25,42.72)),(R,'Merrimack River (the border runs 3 miles north of it)',None)],
('Massachusetts','New York'):[(S,COL,None)],
('Massachusetts','Rhode Island'):[(S,COL,None)],
('Massachusetts','Vermont'):[(S,COL,None)],
('Michigan','Minnesota'):[(L,'Lake Superior',None)],
('Michigan','Ohio'):[(S,SV,(-83.46,41.69)),(L,'Lake Erie',None)],
('Michigan','Wisconsin'):[(L,'Lake Superior',(-90.41,46.58)),(R,'Montreal River',(-90.10,46.38)),(S,SV,(-88.64,46.02)),(R,'Brule and Menominee Rivers',(-87.61,45.11)),(L,'Green Bay and Lake Michigan',None)],
('Minnesota','North Dakota'):[(R,'Red River of the North',None)],
('Minnesota','South Dakota'):[(S,NS,(-96.56,45.39)),(R,'Big Stone Lake, Lake Traverse, and the Bois de Sioux River',None)],
('Minnesota','Wisconsin'):[(L,'Lake Superior',(-92.01,46.71)),(R,'St. Louis River',(-92.27,46.66)),(S,NS,(-92.30,46.10)),(R,'St. Croix River',(-92.80,44.78)),(R,MISS,None)],
('Mississippi','Tennessee'):[(S,P35,None)],
('Missouri','Nebraska'):[(R,MOR,None)],
('Missouri','Oklahoma'):[(S,NS,None)],
('Missouri','Tennessee'):[(R,MISS,None)],
('Montana','North Dakota'):[(S,lon(104),None)],
('Montana','South Dakota'):[(S,lon(104),None)],
('Montana','Wyoming'):[(S,'45th parallel (45° N)',(-111.07,45.05)),(S,lon(111),None)],
('Nebraska','South Dakota'):[(S,'43rd parallel (43° N)',(-98.59,43.00)),(R,MOR,None)],
('Nebraska','Wyoming'):[(S,lon(104),None)],
('Nevada','Oregon'):[(S,P42,None)],
('Nevada','Utah'):[(S,lon(114),None)],
('New Hampshire','Vermont'):[(R,'Connecticut River',None)],
('New Jersey','New York'):[(S,SV,(-73.91,40.96)),(R,'Hudson River',None)],
('New Jersey','Pennsylvania'):[(R,'Delaware River',None)],
('New Mexico','Oklahoma'):[(S,lon(103),None)],
('New Mexico','Texas'):[(S,lon(103),(-103.00,32.00)),(S,'32nd parallel (32° N)',None)],
('New York','Pennsylvania'):[(R,'Delaware River',(-75.39,42.00)),(S,'Line of latitude 42° N',(-79.76,42.00)),(S,NS,None)],
('New York','Vermont'):[(S,COL,(-73.24,43.57)),(L,'Lake Champlain',None)],
('North Carolina','South Carolina'):[(S,COL,None)],
('North Carolina','Tennessee'):[(M,'Great Smoky Mountains and Unaka Range',None)],
('North Carolina','Virginia'):[(S,'Surveyed line near 36°30′ N',None)],
('North Dakota','South Dakota'):[(S,'Surveyed line near 46° N',None)],
('Ohio','Pennsylvania'):[(S,NS,None)],
('Ohio','West Virginia'):[(R,OHIO,None)],
('Oklahoma','Texas'):[(R,'Red River',(-100.00,34.57)),(S,'100th meridian (100° W)',(-100.00,36.50)),(S,P3630,None)],
('Oregon','Washington'):[(S,'46th parallel (46° N)',(-118.98,45.99)),(R,'Columbia River',None)],
('Pennsylvania','West Virginia'):[(S,NS,(-80.52,39.72)),(S,'Mason-Dixon Line',None)],
('South Dakota','Wyoming'):[(S,lon(104),None)],
('Tennessee','Virginia'):[(S,'Surveyed line near 36°30′ N',None)],
('Utah','Wyoming'):[(S,lon(111),(-111.05,41.03)),(S,P41,None)],
('Virginia','West Virginia'):[(M,'Allegheny Mountains',None)],
}
# Maryland-Virginia is stored as three separate lines; classify each by its first point.
MULTI={('Maryland','Virginia'):{(-77.72,39.32):(R,'Potomac River'),(-77.04,38.79):(R,'Potomac River'),(-75.72,37.94):(S,'Surveyed line across the Delmarva Peninsula')}}

# ---- "Why is the border here?" text, written for grades 3-6 ----
WHY_FEATURE={
MISS:'The Mississippi River was the western edge of the United States in 1783. As new states were made on each side, the river stayed as their border.',
OHIO:'In 1787 the Ohio River became the southern edge of the Northwest Territory. The states made from that territory kept the river as their border.',
MOR:'Lawmakers used this big, easy-to-find river as the edge of new states such as Iowa, Nebraska, and Kansas.',
'Red River':'In 1819 the United States and Spain agreed that the Red River would divide their lands. Later it became the border between Texas and Oklahoma.',
'Sabine River':'In 1819 the United States and Spain agreed that the Sabine River would divide their lands. Today it divides Louisiana and Texas.',
'Colorado River':'The Colorado River cuts through the desert, so it made a clear line between Arizona and its neighbors.',
'Columbia River':'When Washington Territory was split from Oregon in 1853, the wide Columbia River was chosen as the dividing line.',
'Snake River':'The Snake River flows through Hells Canyon, a very deep river gorge. It was a natural place to divide Idaho from Oregon and Washington.',
'Savannah River':'The Savannah River has divided Georgia and South Carolina since Georgia became a colony in 1732.',
'Potomac River':'Maryland was given the land up to the Potomac River in 1632, when it was still a colony.',
'Delaware River':'The Delaware River separated these colonies long before they became states.',
'Connecticut River':'In 1764 the king of England set this border at the Connecticut River.',
'Hudson River':'The Hudson River separates New Jersey from New York City.',
'Continental Divide and Bitterroot Range':'This border follows the top of the Rocky Mountains: first the Continental Divide, then the Bitterroot Range. High ridges are hard to cross, so they made a natural dividing line.',
'Allegheny Mountains':'West Virginia broke away from Virginia in 1863, during the Civil War. The new border followed the ridges of the Allegheny Mountains, part of the Appalachians.',
'Great Smoky Mountains and Unaka Range':'This border follows the highest ridges of the Appalachian Mountains, including the Great Smoky Mountains.',
'Cumberland Mountains':'This border follows long ridges of the Appalachian Mountains called Pine Mountain and Cumberland Mountain.',
P37:'Congress chose this line of latitude in the 1850s and 1860s to divide new territories. It is the bottom edge of Utah, Colorado, and Kansas.',
P42:'In 1819 the United States and Spain agreed on this line of latitude as a border. Today it is the top edge of California, Nevada, and Utah.',
P31:'In 1795 the United States and Spain agreed that this line of latitude would separate the United States from Spanish Florida.',
P3630:'In 1820 Congress used the line 36°30′ north to divide land where slavery was allowed from land where it was not. Later the line became a state border.',
'Mason-Dixon Line':'Two surveyors, Charles Mason and Jeremiah Dixon, measured this line in the 1760s to end an argument between Pennsylvania and Maryland.',
'Mason-Dixon survey lines':'Two surveyors, Charles Mason and Jeremiah Dixon, measured these lines in the 1760s to settle where Maryland ended and Delaware began.',
'100th meridian (100° W)':'An 1819 treaty with Spain used this line of longitude as a border. Today it is the east side of the Texas Panhandle.',
'Slanted line from Lake Tahoe to the Colorado River':'California\'s leaders drew this slanted line in 1849 to connect Lake Tahoe with the Colorado River.',
'Twelve-Mile Circle':'This curved border is part of a circle drawn 12 miles around the town of New Castle, Delaware, in the 1680s. Curved borders are very rare.',
COL:'Surveyors measured this border in colonial times, before the United States was a country. Their simple tools left the line a little crooked.',
'Surveyed edges of the federal district':'Washington, DC was laid out in 1791 as a square with sides 10 miles long. These straight edges are what is left of that square.',
'Rio Grande':'After the war with Mexico ended in 1848, the Rio Grande became the border between Texas and Mexico. It is a border between two countries.',
}
def why(t,feature):
    if feature in WHY_FEATURE: return WHY_FEATURE[feature]
    if t==R: return 'Rivers are easy to see and hard to move, so lawmakers often picked them as borders.'
    if t==L: return f'This border runs through the water of {feature.replace("Green Bay and ","")}. Each state owns part of the lake.'
    if t==M: return 'Mountain ridges are hard to cross, so they make natural dividing lines.'
    if 'parallel' in feature.lower() or 'latitude' in feature.lower():
        return 'This border follows a line of latitude. Lawmakers drew it on a map, and surveyors later marked it on the ground.'
    if 'longitude' in feature.lower():
        return 'This border follows a line of longitude. Many western states were made after surveying tools were common, so their borders are straight lines.'
    return 'Surveyors measured this straight line across the land. It does not follow a river or a mountain range.'

s=load_states(); ch=shared_chains(s)
def k2(p): return (round(p[0],2),round(p[1],2))
pieces=[]
assert set(ch)==set(SPEC)|set(MULTI), (set(ch)^(set(SPEC)|set(MULTI)))
for pair in sorted(ch):
    if pair in MULTI:
        for line in ch[pair]:
            t,feat=MULTI[pair][k2(line[0])]
            pieces.append((pair,t,feat,line))
        assert len(ch[pair])==len(MULTI[pair])
        continue
    assert len(ch[pair])==1,(pair,len(ch[pair]))
    line=ch[pair][0]; start=0
    for (t,feat,cut) in SPEC[pair]:
        if cut is None: end=len(line)-1
        else:
            idx=[i for i,p in enumerate(line) if k2(p)==cut and i>=start]
            assert idx,(pair,cut,[k2(p) for p in line])
            end=idx[-1] if len(idx)>1 and idx[-1]-idx[0]==1 else idx[0]
        assert end>start,(pair,cut,start,end)
        pieces.append((pair,t,feat,line[start:end+1])); start=end
    assert start==len(line)-1,(pair,start,len(line))

# Texas-Mexico border along the Rio Grande (edges of Texas that no other state shares)
edge=collections.defaultdict(set)
for f in s['features']:
    for r in rings(f):
        for a,b in zip(r,r[1:]): edge[tuple(sorted([key(a),key(b)]))].add(f['properties']['name'])
tx=chain([k for k,v in edge.items() if v=={'Texas'}])[0]
i0=[i for i,p in enumerate(tx) if k2(p)==(-97.14,25.87)][0]
rio=tx[i0:]; assert k2(rio[-1])==(-106.51,31.75)
pieces.append((('Texas','Mexico'),R,'Rio Grande',rio))

out=[]; stats=collections.Counter(); kmby=collections.Counter()
for pair,t,feat,line in pieces:
    length=sum(km(a,b) for a,b in zip(line,line[1:]))
    stats[t]+=1; kmby[t]+=length
    out.append({'a':pair[0],'b':pair[1],'type':t,'feature':feat,'why':why(t,feat),'km':round(length),
                'line':[[round(p[1],2),round(p[0],2)] for p in line]})
four=[p for f in s['features'] if f['properties']['name']=='Colorado' for r in rings(f) for p in r if k2(p)==(-109.05,37.00)][0]
special=[
 {'name':'Four Corners','at':[round(four[1],3),round(four[0],3)],'states':['Utah','Colorado','New Mexico','Arizona'],
  'text':'The only place where four states meet: Utah, Colorado, New Mexico, and Arizona. Two straight borders cross here, one along 37° north and one along 109° west.'},
 {'name':'Rectangle States','at':[41.0,-106.55],'states':['Colorado','Wyoming'],
  'text':'Every side of Colorado and Wyoming is a line of latitude or longitude, so both states look like rectangles on a map.'},
 {'name':'Oklahoma Panhandle','at':[36.75,-101.5],'states':['Oklahoma'],
  'text':'This strip is only about 34 miles from top to bottom. Texas gave up the land in 1850, and for years it belonged to no state. People called it No Man\'s Land.'},
 {'name':'Michigan\'s Two Peninsulas','at':[45.8,-84.75],'states':['Michigan'],
  'text':'Michigan is split into two pieces of land with water between them. The Mackinac Bridge connects the Upper and Lower Peninsulas.'},
 {'name':'West Virginia\'s Odd Shape','at':[39.4,-78.2],'states':['West Virginia'],
  'text':'West Virginia has two narrow "panhandles." It broke away from Virginia during the Civil War and became a state in 1863. Rivers and mountain ridges shape most of its edges.'},
]
with open(OUT,'w') as f:
    f.write('// State Borders MicroSim - geographic data\n'+HEADER_NE)
    f.write('//\n// BORDERS: every line where two states meet, cut into pieces by border type.\n')
    f.write('//   The lines are the shared edges of the state shapes in\n')
    f.write('//   ne_110m_admin_1_states_provinces.geojson, so they match the map exactly.\n')
    f.write('//   type: river | lake | mountain | straight | other.  km: length of the piece.\n\n')
    f.write('const BORDERS = [\n')
    for o in out: f.write('  '+js(o)+',\n')
    f.write('];\n\n')
    f.write('// Special places with unusual borders\nconst SPECIAL_PLACES = [\n')
    for o in special: f.write('  '+js(o)+',\n')
    f.write('];\n\n')
    write_obj(f,'GREAT_LAKES',great_lakes(),'Great Lakes: ne_110m_lakes.geojson')
    write_obj(f,'NEIGHBOR_LAND',neighbor_land(),'Neighboring countries (background only): ne_110m_admin_0_countries.geojson')
print(len(out),'pieces',dict(stats)); print({k:round(v) for k,v in kmby.items()})
print('four corners',special[0]['at'], os.path.getsize(OUT))
short=[(o['a'],o['b'],o['type'],o['feature'],o['km']) for o in out if o['km']<25]; print('short pieces:',short)
