// Midwest and Southern States MicroSim - Leaflet
// CANVAS_HEIGHT: 600
// Students locate the Midwest and Southern states and compare their
// geographic features: region, farming, and the waterways that connect them.
//
// State shapes: Natural Earth 110m GeoJSON (loaded at run time).
// Rivers, Great Lakes, and neighboring countries: central-states-data.js
// (generated from Natural Earth).
//
// No tile basemap is used. The whole map is drawn from Natural Earth vector
// data, so the MicroSim does not depend on a tile provider or an API key.

// =============================================================================
// MAP VIEW CONFIGURATION
// =============================================================================
// HORIZONTAL_PAN: Shifts the map east or west
//   - Negative values move the map CENTER west (states appear to shift RIGHT)
//   - Positive values move the map CENTER east (states appear to shift LEFT)
//
// VERTICAL_PAN: Shifts the map north or south
//   - Positive values move the map CENTER north (states appear to shift DOWN)
//   - Negative values move the map CENTER south (states appear to shift UP)
//
// ZOOM: Controls the zoom level
//   - Higher values = more zoomed in (closer view)
//   - Lower values = more zoomed out (wider view)
// =============================================================================
const HORIZONTAL_PAN = 0;
const VERTICAL_PAN = 0;
const ZOOM = 4;

const BASE_CENTER_LAT = 38;
const BASE_CENTER_LNG = -92;

// GeoJSON source - Natural Earth 110m US state boundaries
const STATES_GEOJSON_URL = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_admin_1_states_provinces.geojson';

// =============================================================================
// DATA
// =============================================================================
const REGIONS = {
    Midwest: { label: 'Midwest', color: 'orange' },
    South: { label: 'South', color: 'mediumseagreen' }
};

const FARMING = {
    corn: { label: 'Corn & Soybeans', color: 'gold' },
    wheat: { label: 'Wheat', color: 'peru' },
    dairy: { label: 'Dairy', color: 'orchid' },
    livestock: { label: 'Horses & Cattle', color: 'rosybrown' },
    cotton: { label: 'Cotton & Peanuts', color: 'yellowgreen' },
    rice: { label: 'Rice & Sugarcane', color: 'mediumturquoise' },
    citrus: { label: 'Citrus Fruit', color: 'darkorange' }
};

// Water features that connect the two regions
const GL = 'Great Lakes';
const MS = 'Mississippi River';
const MO = 'Missouri River';
const OH = 'Ohio River';
const AR = 'Arkansas River';
const TN = 'Tennessee River';
const GULF = 'Gulf of Mexico';
const ATL = 'Atlantic Ocean';

const STATES = [
    // ---- Midwest ----
    { name: 'Illinois', abbr: 'IL', region: 'Midwest', capital: 'Springfield', farm: 'corn',
      farmNote: 'Corn and soybeans grow across central Illinois.',
      waters: [GL, MS, OH], knownFor: 'Chicago, the third-largest U.S. city' },
    { name: 'Indiana', abbr: 'IN', region: 'Midwest', capital: 'Indianapolis', farm: 'corn',
      farmNote: 'Corn and soybean fields cover much of the state.',
      waters: [GL, OH], knownFor: 'The Indianapolis 500 car race' },
    { name: 'Iowa', abbr: 'IA', region: 'Midwest', capital: 'Des Moines', farm: 'corn',
      farmNote: 'Grows more corn than any other state.',
      waters: [MS, MO], knownFor: 'Rich farmland between two great rivers' },
    { name: 'Kansas', abbr: 'KS', region: 'Midwest', capital: 'Topeka', farm: 'wheat',
      farmNote: 'Miles and miles of golden wheat fields.',
      waters: [MO, AR], knownFor: 'Flat plains and "The Wizard of Oz"' },
    { name: 'Michigan', abbr: 'MI', region: 'Midwest', capital: 'Lansing', farm: 'dairy',
      farmNote: 'Dairy farms and cherry orchards.',
      waters: [GL], knownFor: 'Two peninsulas and car making in Detroit' },
    { name: 'Minnesota', abbr: 'MN', region: 'Midwest', capital: 'St. Paul', farm: 'corn',
      farmNote: 'Corn, soybeans, and dairy farms.',
      waters: [GL, MS], knownFor: 'Over 10,000 lakes; the Mississippi starts here' },
    { name: 'Missouri', abbr: 'MO', region: 'Midwest', capital: 'Jefferson City', farm: 'corn',
      farmNote: 'Soybeans, corn, and cattle.',
      waters: [MS, MO], knownFor: 'The Gateway Arch in St. Louis' },
    { name: 'Nebraska', abbr: 'NE', region: 'Midwest', capital: 'Lincoln', farm: 'corn',
      farmNote: 'Corn and cattle. It is called the Cornhusker State.',
      waters: [MO], knownFor: 'Wide prairies of the Great Plains' },
    { name: 'North Dakota', abbr: 'ND', region: 'Midwest', capital: 'Bismarck', farm: 'wheat',
      farmNote: 'One of the top wheat-growing states.',
      waters: [MO], knownFor: 'Prairies and badlands' },
    { name: 'Ohio', abbr: 'OH', region: 'Midwest', capital: 'Columbus', farm: 'corn',
      farmNote: 'Corn and soybeans.',
      waters: [GL, OH], knownFor: 'Big cities, factories, and Lake Erie' },
    { name: 'South Dakota', abbr: 'SD', region: 'Midwest', capital: 'Pierre', farm: 'corn',
      farmNote: 'Corn, soybeans, and cattle ranches.',
      waters: [MO], knownFor: 'Mount Rushmore' },
    { name: 'Wisconsin', abbr: 'WI', region: 'Midwest', capital: 'Madison', farm: 'dairy',
      farmNote: 'America\'s Dairyland: milk and cheese.',
      waters: [GL, MS], knownFor: 'Making more cheese than any other state' },
    // ---- South ----
    { name: 'Alabama', abbr: 'AL', region: 'South', capital: 'Montgomery', farm: 'cotton',
      farmNote: 'Cotton and peanuts.',
      waters: [TN, GULF], knownFor: 'Civil Rights history in Montgomery' },
    { name: 'Arkansas', abbr: 'AR', region: 'South', capital: 'Little Rock', farm: 'rice',
      farmNote: 'Grows more rice than any other state.',
      waters: [MS, AR], knownFor: 'The Ozark Mountains and Hot Springs' },
    { name: 'Florida', abbr: 'FL', region: 'South', capital: 'Tallahassee', farm: 'citrus',
      farmNote: 'Oranges and other citrus fruit.',
      waters: [GULF, ATL], knownFor: 'Beaches, theme parks, and the Everglades' },
    { name: 'Georgia', abbr: 'GA', region: 'South', capital: 'Atlanta', farm: 'cotton',
      farmNote: 'Peanuts, peaches, and cotton.',
      waters: [ATL], knownFor: 'The Peach State and busy Atlanta' },
    { name: 'Kentucky', abbr: 'KY', region: 'South', capital: 'Frankfort', farm: 'livestock',
      farmNote: 'Horse farms, cattle, and hay.',
      waters: [OH, MS, TN], knownFor: 'The Kentucky Derby and Mammoth Cave' },
    { name: 'Louisiana', abbr: 'LA', region: 'South', capital: 'Baton Rouge', farm: 'rice',
      farmNote: 'Rice and sugarcane in the wet lowlands.',
      waters: [MS, GULF], knownFor: 'New Orleans, jazz, and Mardi Gras' },
    { name: 'Mississippi', abbr: 'MS', region: 'South', capital: 'Jackson', farm: 'cotton',
      farmNote: 'Cotton and soybeans on rich river soil.',
      waters: [MS, GULF], knownFor: 'The birthplace of blues music' },
    { name: 'Tennessee', abbr: 'TN', region: 'South', capital: 'Nashville', farm: 'livestock',
      farmNote: 'Cattle, soybeans, and cotton.',
      waters: [MS, TN], knownFor: 'Country music and the Great Smoky Mountains' }
];

const RIVER_INFO = {
    'Mississippi': { weight: 5, fact: 'Flows about 2,340 miles from Minnesota to the Gulf of Mexico.', label: [28.5, -87.6] },
    'Missouri': { weight: 4, fact: 'Joins the Mississippi River near St. Louis, Missouri.', label: [47.1, -107.6] },
    'Ohio': { weight: 4, fact: 'Flows from Pittsburgh to the Mississippi River. It separates Kentucky from Ohio, Indiana, and Illinois.', label: [39.9, -79.6] },
    'Arkansas': { weight: 3, fact: 'Flows across Kansas and Arkansas to the Mississippi River.', label: [38.9, -104.0] },
    'Tennessee': { weight: 3, fact: 'Loops through Tennessee, Alabama, and Kentucky to reach the Ohio River.', label: [36.0, -81.6] }
};

// Where to print each Great Lake's name (a point on the open water of the lake).
// Lake Michigan runs north-south, so its name is turned to fit inside the lake.
const LAKE_LABELS = {
    'Superior': { at: [47.6, -87.6], rotate: 0 },
    'Michigan': { at: [43.7, -87.0], rotate: -80 },
    'Huron': { at: [44.9, -82.5], rotate: 0 },
    'Erie': { at: [42.2, -81.2], rotate: 0 },
    'Ontario': { at: [43.65, -77.9], rotate: 0 }
};

// =============================================================================
// STATE
// =============================================================================
const stateByName = {};
STATES.forEach(s => { stateByName[s.name] = s; });

let map;
let colorMode = 'region';          // 'region' or 'farm'
let riversVisible = true;
let riverGroup;
const stateLayers = {};            // state name -> Leaflet layer
const selected = [null, null];     // slot A, slot B (state names)
let nextSlot = 0;
const SLOT_COLORS = ['navy', 'darkmagenta'];

// =============================================================================
// INITIALIZATION
// =============================================================================
async function init() {
    // Fill in the panels first so the map area has its final size
    updateLegend();
    updateSidePanel();

    const centerLat = BASE_CENTER_LAT + VERTICAL_PAN;
    const centerLng = BASE_CENTER_LNG + HORIZONTAL_PAN;

    // On a small screen the map area is short, so start one zoom level farther out
    const mapEl = document.getElementById('map');
    const startZoom = (mapEl.clientHeight < 340 || mapEl.clientWidth < 300) ? ZOOM - 1 : ZOOM;

    map = L.map('map', {
        center: [centerLat, centerLng],
        zoom: startZoom,
        minZoom: 3,
        maxZoom: 7,
        zoomSnap: 0.5,
        zoomDelta: 0.5,
        scrollWheelZoom: false     // do not hijack page scrolling inside the iframe
    });

    L.control.scale({ position: 'bottomleft', imperial: true, metric: true }).addTo(map);
    map.attributionControl.addAttribution('Map data: <a href="https://www.naturalearthdata.com/">Natural Earth</a>');

    // Panes control the drawing order:
    // neighbor countries, other states, our states, lakes, rivers, then labels
    map.createPane('land').style.zIndex = 350;
    map.createPane('context').style.zIndex = 360;
    map.createPane('lakes').style.zIndex = 410;
    map.createPane('rivers').style.zIndex = 420;
    ['land', 'context'].forEach(p => { map.getPane(p).style.pointerEvents = 'none'; });

    // Keep the map correct if its box changes size (window resize, wrapped legend)
    new ResizeObserver(() => map.invalidateSize()).observe(mapEl);

    setupControls();
    addNeighborLand();
    addGreatLakes();
    addWaterLabels();
    await loadStateBoundaries();
    addRivers();
}

// Load state boundaries from Natural Earth GeoJSON and keep only our 20 states
async function loadStateBoundaries() {
    try {
        const response = await fetch(STATES_GEOJSON_URL);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const geoData = await response.json();

        geoData.features.forEach(feature => {
            const stateName = feature.properties.name;
            const state = stateByName[stateName];
            if (!state) {
                // Other US states are drawn in plain gray for context
                L.geoJSON(feature, {
                    pane: 'context',
                    interactive: false,
                    style: { fillColor: 'whitesmoke', fillOpacity: 1, color: 'silver', weight: 1 }
                }).addTo(map);
                return;
            }

            const layer = L.geoJSON(feature, { style: () => baseStyle(state) }).addTo(map);
            layer.bindTooltip(state.name, { sticky: true, direction: 'top' });
            layer.on('click', () => selectState(state.name));
            layer.on('mouseover', () => layer.setStyle({ fillOpacity: 1 }));
            layer.on('mouseout', () => layer.setStyle({ fillOpacity: baseStyle(state).fillOpacity }));
            stateLayers[stateName] = layer;

            // Postal abbreviation at Natural Earth's label point for the state
            const lat = feature.properties.latitude;
            const lng = feature.properties.longitude;
            if (typeof lat === 'number' && typeof lng === 'number') {
                L.marker([lat, lng], {
                    interactive: false,
                    icon: L.divIcon({
                        className: 'state-label',
                        html: `<div>${state.abbr}</div>`,
                        iconSize: [30, 14],
                        iconAnchor: [15, 7]
                    })
                }).addTo(map);
            }
        });
    } catch (error) {
        console.error('Error loading state boundaries:', error);
        const msg = document.createElement('div');
        msg.className = 'load-message';
        msg.textContent = 'Could not load the state shapes. Please check your internet connection.';
        document.getElementById('map').appendChild(msg);
    }
}

function stateColor(state) {
    return colorMode === 'region' ? REGIONS[state.region].color : FARMING[state.farm].color;
}

function baseStyle(state) {
    const slot = selected.indexOf(state.name);
    return {
        fillColor: stateColor(state),
        fillOpacity: 0.75,
        color: slot >= 0 ? SLOT_COLORS[slot] : 'white',
        weight: slot >= 0 ? 4 : 1.5,
        opacity: 1
    };
}

function restyleStates() {
    Object.keys(stateLayers).forEach(name => {
        stateLayers[name].setStyle(baseStyle(stateByName[name]));
    });
    // Draw selected outlines on top of their neighbors
    selected.forEach(name => { if (name && stateLayers[name]) stateLayers[name].bringToFront(); });
}

// =============================================================================
// BACKGROUND AND WATER LAYERS
// =============================================================================
function addNeighborLand() {
    Object.keys(NEIGHBOR_LAND).forEach(country => {
        L.polygon(NEIGHBOR_LAND[country], {
            pane: 'land',
            interactive: false,
            fillColor: 'gainsboro',
            fillOpacity: 1,
            color: 'silver',
            weight: 1
        }).addTo(map);
    });
}

function addGreatLakes() {
    // Lakes sit above the states so a click on the water does not select a state
    Object.keys(GREAT_LAKES).forEach(name => {
        L.polygon(GREAT_LAKES[name].ring, {
            pane: 'lakes',
            fillColor: 'lightskyblue',
            fillOpacity: 1,
            color: 'steelblue',
            weight: 1
        }).bindTooltip(`<b>${name}</b><br>One of the five Great Lakes`, { sticky: true, direction: 'top' })
          .addTo(map);
    });
}

function addRivers() {
    riverGroup = L.layerGroup().addTo(map);
    Object.keys(RIVER_LINES).forEach(name => {
        const info = RIVER_INFO[name];
        const line = L.polyline(RIVER_LINES[name], {
            pane: 'rivers',
            color: 'royalblue',
            weight: info.weight,
            opacity: 0.9
        }).addTo(riverGroup);
        line.bindTooltip(`<b>${name} River</b><br>${info.fact}`, { sticky: true, direction: 'top' });
        line.on('mouseover', () => line.setStyle({ color: 'navy', weight: info.weight + 2 }));
        line.on('mouseout', () => line.setStyle({ color: 'royalblue', weight: info.weight }));

        waterLabel(info.label, `${name} R.`).addTo(riverGroup);
    });
}

function addWaterLabels() {
    Object.keys(LAKE_LABELS).forEach(name => {
        waterLabel(LAKE_LABELS[name].at, name, 'small', LAKE_LABELS[name].rotate).addTo(map);
    });
    waterLabel([26.4, -90.5], 'Gulf of Mexico').addTo(map);
    waterLabel([31.2, -78.3], 'Atlantic<br>Ocean').addTo(map);
}

function waterLabel(latlng, text, size, rotate) {
    const turn = rotate ? ` style="transform: rotate(${rotate}deg)"` : '';
    return L.marker(latlng, {
        interactive: false,
        icon: L.divIcon({
            className: size === 'small' ? 'water-label small' : 'water-label',
            html: `<div${turn}>${text}</div>`,
            iconSize: [100, 14],
            iconAnchor: [50, 7]
        })
    });
}

// =============================================================================
// SELECTION AND COMPARISON
// =============================================================================
function selectState(name) {
    if (selected.includes(name)) return;       // already in a card
    selected[nextSlot] = name;
    nextSlot = (nextSlot + 1) % 2;
    restyleStates();
    updateSidePanel();
}

function cardHtml(name, slotNumber) {
    if (!name) {
        const hint = slotNumber === 1 ? 'Click a state on the map.' : 'Click a second state to compare.';
        return `<div class="placeholder">State ${slotNumber}: ${hint}</div>`;
    }
    const s = stateByName[name];
    const region = REGIONS[s.region];
    return `
        <h4>${s.name}<span class="region-chip" style="background:${region.color}">${region.label}</span></h4>
        <div><span class="stat">Capital:</span> ${s.capital}</div>
        <div><span class="stat">Farming:</span> ${s.farmNote}</div>
        <div><span class="stat">Water:</span> ${s.waters.join(', ')}</div>
        <div><span class="stat">Known for:</span> ${s.knownFor}</div>
    `;
}

function compareHtml() {
    const [a, b] = selected.map(n => (n ? stateByName[n] : null));
    if (!a || !b) {
        return '<h4>Same or Different?</h4><div>Pick two states to see what they share.</div>';
    }
    const lines = [];
    if (a.region === b.region) {
        lines.push(`<div class="same">Same region: both are in the ${REGIONS[a.region].label}.</div>`);
    } else {
        lines.push(`<div class="diff">Different regions: ${REGIONS[a.region].label} and ${REGIONS[b.region].label}.</div>`);
    }
    if (a.farm === b.farm) {
        lines.push(`<div class="same">Same farming: ${FARMING[a.farm].label}.</div>`);
    } else {
        lines.push(`<div class="diff">Different farming: ${FARMING[a.farm].label} and ${FARMING[b.farm].label}.</div>`);
    }
    const shared = a.waters.filter(w => b.waters.includes(w));
    if (shared.length > 0) {
        lines.push(`<div class="same">Connected by water: ${shared.join(', ')}.</div>`);
    } else {
        lines.push('<div class="diff">They do not share one of these waterways.</div>');
    }
    return `<h4>Same or Different?</h4>${lines.join('')}`;
}

function updateSidePanel() {
    document.getElementById('cardA').innerHTML = cardHtml(selected[0], 1);
    document.getElementById('cardB').innerHTML = cardHtml(selected[1], 2);
    document.getElementById('compareBox').innerHTML = compareHtml();
}

// =============================================================================
// CONTROLS AND LEGEND
// =============================================================================
function setupControls() {
    document.getElementById('regionBtn').addEventListener('click', () => setColorMode('region'));
    document.getElementById('farmBtn').addEventListener('click', () => setColorMode('farm'));
    document.getElementById('riversBtn').addEventListener('click', toggleRivers);
    document.getElementById('resetBtn').addEventListener('click', resetView);
}

function setColorMode(mode) {
    colorMode = mode;
    document.getElementById('regionBtn').classList.toggle('active', mode === 'region');
    document.getElementById('farmBtn').classList.toggle('active', mode === 'farm');
    restyleStates();
    updateLegend();
}

function toggleRivers() {
    riversVisible = !riversVisible;
    document.getElementById('riversBtn').classList.toggle('active', riversVisible);
    if (!riverGroup) return;
    if (riversVisible) {
        riverGroup.addTo(map);
    } else {
        map.removeLayer(riverGroup);
    }
}

function resetView() {
    selected[0] = null;
    selected[1] = null;
    nextSlot = 0;
    const mapEl = document.getElementById('map');
    const startZoom = (mapEl.clientHeight < 340 || mapEl.clientWidth < 300) ? ZOOM - 1 : ZOOM;
    map.setView([BASE_CENTER_LAT + VERTICAL_PAN, BASE_CENTER_LNG + HORIZONTAL_PAN], startZoom);
    restyleStates();
    updateSidePanel();
}

function updateLegend() {
    const source = colorMode === 'region' ? REGIONS : FARMING;
    const items = Object.keys(source).map(key =>
        `<div class="legend-item"><i style="background:${source[key].color}"></i>${source[key].label}</div>`
    );
    items.push('<div class="legend-item"><i style="background:lightskyblue"></i>Great Lakes</div>');
    items.push('<div class="legend-item"><i class="line"></i>Major Rivers</div>');
    document.getElementById('legendItems').innerHTML = items.join('');
}

document.addEventListener('DOMContentLoaded', init);
