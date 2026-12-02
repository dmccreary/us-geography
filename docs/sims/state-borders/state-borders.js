// State Borders MicroSim - Leaflet
// CANVAS_HEIGHT: 640
// Students tell natural borders (rivers, lakes, mountains) apart from
// straight-line borders and find out why each border is where it is.
//
// State shapes: Natural Earth 110m GeoJSON (loaded at run time).
// Border pieces, special places, Great Lakes, and neighboring countries:
// state-borders-data.js (generated from Natural Earth). The border lines are
// the shared edges of the state shapes, so they sit exactly on the map.
//
// No tile basemap is used. The whole map is drawn from Natural Earth vector
// data, so the MicroSim does not depend on a tile provider or an API key.

// =============================================================================
// MAP VIEW CONFIGURATION
// =============================================================================
// The starting view is a box: [[south, west], [north, east]] in degrees.
// The map zooms so the whole box fits, whatever the width of the page.
//   - Make the box bigger to zoom OUT (wider view).
//   - Make the box smaller to zoom IN (closer view).
//   - Move west/east numbers to shift the view left or right.
//   - Move south/north numbers to shift the view down or up.
// =============================================================================
const START_VIEW = [[24.4, -125.0], [49.6, -66.7]];
const MIN_ZOOM = 3;
const MAX_ZOOM = 8;
const SMALL_LABEL_ZOOM = 5.5;      // tiny Northeast states get labels at this zoom

// GeoJSON source - Natural Earth 110m US state boundaries
const STATES_GEOJSON_URL = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_admin_1_states_provinces.geojson';

const TOTAL_QUESTIONS = 6;
const CELEBRATION_SCORE = 5;       // stars burst when the quiz score reaches this

// =============================================================================
// BORDER TYPES
// =============================================================================
// group decides which "Show" button turns the color on and off.
const TYPES = {
    river:    { label: 'River border', group: 'natural', color: 'royalblue' },
    lake:     { label: 'Lake border', group: 'natural', color: 'deepskyblue' },
    mountain: { label: 'Mountain border', group: 'natural', color: 'saddlebrown' },
    straight: { label: 'Straight-line border', group: 'straight', color: 'crimson' },
    other:    { label: 'Curved survey line', group: 'other', color: 'dimgray' }
};

const SMALL_STATES = ['RI', 'CT', 'DE', 'NJ', 'MD', 'DC', 'MA', 'NH', 'VT'];

// =============================================================================
// STATE OF THE MICROSIM
// =============================================================================
let map;
let mode = 'explore';              // 'explore' or 'quiz'
const show = { natural: true, straight: true, special: true };
const borderLines = [];            // visible line for each entry of BORDERS
const stateLayers = {};            // state name -> Leaflet layer
let specialGroup;
let selectedBorder = -1;           // index into BORDERS, or -1
let selectedPlace = -1;            // index into SPECIAL_PLACES, or -1
let quiz = null;                   // { questions, index, score, locked }
let quizTimer = null;

// =============================================================================
// INITIALIZATION
// =============================================================================
async function init() {
    // Fill in the panels first so the map area has its final size
    showPlaceholder();

    map = L.map('map', {
        minZoom: MIN_ZOOM,
        maxZoom: MAX_ZOOM,
        zoomSnap: 0.25,
        zoomDelta: 0.5,
        scrollWheelZoom: false     // do not hijack page scrolling inside the iframe
    });
    map.fitBounds(START_VIEW);

    L.control.scale({ position: 'bottomleft', imperial: true, metric: true }).addTo(map);
    map.attributionControl.addAttribution('Map data: <a href="https://www.naturalearthdata.com/">Natural Earth</a>');

    // Panes control the drawing order:
    // neighbor countries, states, lakes, border lines, wide click targets
    map.createPane('land').style.zIndex = 350;
    map.createPane('states').style.zIndex = 360;
    map.createPane('lakes').style.zIndex = 370;
    map.createPane('borders').style.zIndex = 420;
    map.createPane('hit').style.zIndex = 430;
    ['land', 'states', 'lakes', 'borders'].forEach(p => { map.getPane(p).style.pointerEvents = 'none'; });

    // Keep the map correct if its box changes size (window resize, wrapped buttons)
    new ResizeObserver(() => map.invalidateSize()).observe(document.getElementById('map'));
    map.on('zoomend', updateSmallLabels);

    setupControls();
    addNeighborLand();
    addGreatLakes();
    addBorders();
    addSpecialPlaces();
    await loadStateBoundaries();
}

// State shapes are only a background here. The borders are drawn on top of them.
async function loadStateBoundaries() {
    try {
        const response = await fetch(STATES_GEOJSON_URL);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const geoData = await response.json();

        geoData.features.forEach(feature => {
            const props = feature.properties;
            stateLayers[props.name] = L.geoJSON(feature, {
                pane: 'states',
                interactive: false,
                style: stateStyle(false)
            }).addTo(map);

            if (typeof props.latitude === 'number' && typeof props.longitude === 'number') {
                const small = SMALL_STATES.includes(props.postal);
                L.marker([props.latitude, props.longitude], {
                    interactive: false,
                    icon: L.divIcon({
                        className: small ? 'state-label small-state' : 'state-label',
                        html: `<div>${props.postal}</div>`,
                        iconSize: [30, 14],
                        iconAnchor: [15, 7]
                    })
                }).addTo(map);
            }
        });
        updateSmallLabels();
    } catch (error) {
        console.error('Error loading state boundaries:', error);
        const msg = document.createElement('div');
        msg.className = 'load-message';
        msg.textContent = 'Could not load the state shapes. Please check your internet connection.';
        document.getElementById('map').appendChild(msg);
    }
}

function stateStyle(highlighted) {
    return {
        fillColor: highlighted ? 'khaki' : 'white',
        fillOpacity: 1,
        color: 'silver',
        weight: 1
    };
}

function updateSmallLabels() {
    document.getElementById('map').classList.toggle('zoomed-in', map.getZoom() >= SMALL_LABEL_ZOOM);
}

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
    Object.keys(GREAT_LAKES).forEach(name => {
        L.polygon(GREAT_LAKES[name].ring, {
            pane: 'lakes',
            interactive: false,
            fillColor: 'lightcyan',
            fillOpacity: 1,
            color: 'lightsteelblue',
            weight: 1
        }).addTo(map);
    });
}

// =============================================================================
// BORDERS
// =============================================================================
function addBorders() {
    BORDERS.forEach((border, i) => {
        // The line you see
        borderLines[i] = L.polyline(border.line, Object.assign({ pane: 'borders', interactive: false }, borderStyle(i))).addTo(map);

        // A wide invisible line on top, so thin borders are easy to hover and click
        const hit = L.polyline(border.line, { pane: 'hit', color: 'black', opacity: 0, weight: 16 }).addTo(map);
        hit.bindTooltip(`${border.a} – ${border.b}`, { sticky: true, direction: 'top' });
        hit.on('click', () => { if (mode === 'explore') selectBorder(i); });
        hit.on('mouseover', () => {
            if (mode === 'explore' && i !== selectedBorder) borderLines[i].setStyle({ weight: 7 });
        });
        hit.on('mouseout', () => borderLines[i].setStyle(borderStyle(i)));
    });
}

function borderStyle(i) {
    const border = BORDERS[i];
    const type = TYPES[border.type];

    if (mode === 'quiz') {
        const asked = quiz && quiz.questions[quiz.index] === i;
        if (asked) {
            // Gold while the question is open; the true color after it is answered
            return { color: quiz.locked ? type.color : 'gold', weight: 8, opacity: 1 };
        }
        return { color: 'silver', weight: 1.5, opacity: 1 };
    }
    if (i === selectedBorder) return { color: type.color, weight: 8, opacity: 1 };
    const visible = type.group === 'other' || show[type.group];
    return visible
        ? { color: type.color, weight: 3.5, opacity: 0.95 }
        : { color: 'silver', weight: 1.5, opacity: 1 };
}

function restyleBorders() {
    borderLines.forEach((line, i) => line.setStyle(borderStyle(i)));
    if (selectedBorder >= 0) borderLines[selectedBorder].bringToFront();
    if (mode === 'quiz' && quiz && quiz.index < quiz.questions.length) {
        borderLines[quiz.questions[quiz.index]].bringToFront();
    }
}

function selectBorder(i) {
    selectedBorder = i;
    selectedPlace = -1;
    highlightStates([]);
    restyleBorders();

    const border = BORDERS[i];
    const type = TYPES[border.type];
    const followsWord = border.type === 'straight' || border.type === 'other' ? 'Drawn as' : 'Follows';
    document.getElementById('infoStrip').innerHTML = `
        <div><h4>${border.a} – ${border.b}</h4><span class="type-chip" style="background:${type.color}">${type.label}</span></div>
        <div><span class="stat">${followsWord}:</span> ${border.feature}</div>
        <div><span class="stat">Why here?</span> ${border.why}</div>
    `;
}

// =============================================================================
// SPECIAL PLACES
// =============================================================================
function addSpecialPlaces() {
    specialGroup = L.layerGroup().addTo(map);
    SPECIAL_PLACES.forEach((place, i) => {
        const marker = L.marker(place.at, {
            icon: L.divIcon({
                className: 'special-marker',
                html: '<div>★</div>',
                iconSize: [22, 22],
                iconAnchor: [11, 11]
            })
        }).addTo(specialGroup);
        marker.bindTooltip(place.name, { direction: 'top', offset: [0, -8] });
        marker.on('click', () => { if (mode === 'explore') selectPlace(i); });
    });
}

function selectPlace(i) {
    selectedPlace = i;
    selectedBorder = -1;
    restyleBorders();
    const place = SPECIAL_PLACES[i];
    highlightStates(place.states);
    document.getElementById('infoStrip').innerHTML = `
        <div><h4>${place.name}</h4><span class="type-chip" style="background:darkorange">Special place</span></div>
        <div>${place.text}</div>
    `;
}

function highlightStates(names) {
    Object.keys(stateLayers).forEach(name => {
        stateLayers[name].setStyle(stateStyle(names.includes(name)));
    });
}

function showPlaceholder() {
    document.getElementById('infoStrip').innerHTML =
        '<div class="placeholder">Click any border or star to find out why it is there.<br>' +
        'What pattern do you see when you compare borders in the East and in the West?</div>';
}

// =============================================================================
// QUIZ MODE
// =============================================================================
function shuffle(list) {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

function startQuiz() {
    clearTimeout(quizTimer);
    mode = 'quiz';
    selectedBorder = -1;
    selectedPlace = -1;
    highlightStates([]);

    // Three natural borders and three straight-line borders, long enough to see clearly
    const indexes = BORDERS.map((b, i) => i);
    const natural = indexes.filter(i => ['river', 'mountain'].includes(BORDERS[i].type) && BORDERS[i].km >= 150);
    // Only ruler-straight lines are asked about (not the crooked colonial survey lines)
    const cleanLine = /parallel|longitude|meridian|Mason-Dixon Line|Slanted/i;
    const straight = indexes.filter(i => BORDERS[i].type === 'straight' && BORDERS[i].km >= 200 &&
        cleanLine.test(BORDERS[i].feature));
    const half = TOTAL_QUESTIONS / 2;
    const questions = shuffle([...shuffle(natural).slice(0, half), ...shuffle(straight).slice(0, half)]);
    quiz = { questions, index: 0, score: 0, locked: false };

    document.getElementById('quizBtn').classList.add('active');
    document.getElementById('quizBtn').textContent = 'Exit Quiz';
    ['naturalBtn', 'straightBtn', 'specialBtn'].forEach(id => { document.getElementById(id).disabled = true; });
    document.getElementById('infoStrip').classList.add('hidden');
    document.getElementById('quizPanel').classList.remove('hidden');
    document.getElementById('starsDisplay').innerHTML = '';
    document.getElementById('instruction').textContent =
        'Look at the shape of the gold border. Is it wiggly like a river or a ridge, or straight like a ruler line?';
    map.removeLayer(specialGroup);
    showQuestion();
}

function showQuestion() {
    if (quiz.index >= quiz.questions.length) {
        showQuizComplete();
        return;
    }
    quiz.locked = false;
    restyleBorders();
    const i = quiz.questions[quiz.index];
    const border = BORDERS[i];
    map.fitBounds(borderLines[i].getBounds().pad(0.9), { maxZoom: 5.5 });

    document.getElementById('quizProgress').textContent = `Question ${quiz.index + 1} of ${quiz.questions.length}`;
    document.getElementById('quizQuestion').textContent =
        `What kind of border is the gold line between ${border.a} and ${border.b}?`;
    const fb = document.getElementById('quizFeedback');
    fb.textContent = '';
    fb.className = 'quiz-feedback';

    const options = document.getElementById('quizOptions');
    options.innerHTML = '';
    [['natural', 'Natural border'], ['straight', 'Straight-line border']].forEach(([group, label]) => {
        const btn = document.createElement('button');
        btn.className = 'quiz-option';
        btn.textContent = label;
        btn.addEventListener('click', () => checkAnswer(group, btn));
        options.appendChild(btn);
    });
}

function checkAnswer(group, btn) {
    if (!quiz || quiz.locked) return;
    quiz.locked = true;
    const border = BORDERS[quiz.questions[quiz.index]];
    const correctGroup = TYPES[border.type].group;
    const detail = correctGroup === 'natural'
        ? `It is a natural border that follows the ${border.feature}.`
        : `It is a straight-line border: ${border.feature}.`;
    const fb = document.getElementById('quizFeedback');

    if (group === correctGroup) {
        btn.classList.add('correct');
        quiz.score++;
        fb.textContent = `Correct! ${detail}`;
        fb.className = 'quiz-feedback correct';
        const star = document.createElement('span');
        star.className = 'gold-star';
        star.textContent = '★';
        document.getElementById('starsDisplay').appendChild(star);
        setTimeout(() => star.classList.add('animated'), 10);
    } else {
        btn.classList.add('incorrect');
        fb.textContent = `Not quite. ${detail}`;
        fb.className = 'quiz-feedback incorrect';
    }
    restyleBorders();              // the gold line changes to its true color
    quizTimer = setTimeout(() => {
        if (mode !== 'quiz') return;
        quiz.index++;
        showQuestion();
    }, 3200);
}

function showQuizComplete() {
    restyleBorders();
    map.fitBounds(START_VIEW);
    document.getElementById('quizProgress').textContent = 'Quiz complete!';
    document.getElementById('quizQuestion').textContent =
        `You got ${quiz.score} of ${quiz.questions.length} borders right.`;
    document.getElementById('quizFeedback').textContent = '';
    const options = document.getElementById('quizOptions');
    options.innerHTML = '';
    const again = document.createElement('button');
    again.className = 'quiz-option';
    again.textContent = 'Try Again';
    again.addEventListener('click', startQuiz);
    const back = document.createElement('button');
    back.className = 'quiz-option';
    back.textContent = 'Back to the Map';
    back.addEventListener('click', endQuiz);
    options.appendChild(again);
    options.appendChild(back);
    if (quiz.score >= CELEBRATION_SCORE) showCelebration();
}

function endQuiz() {
    clearTimeout(quizTimer);
    mode = 'explore';
    quiz = null;
    document.getElementById('quizBtn').classList.remove('active');
    document.getElementById('quizBtn').textContent = 'Quiz Me!';
    ['naturalBtn', 'straightBtn', 'specialBtn'].forEach(id => { document.getElementById(id).disabled = false; });
    document.getElementById('infoStrip').classList.remove('hidden');
    document.getElementById('quizPanel').classList.add('hidden');
    document.getElementById('instruction').textContent =
        'Hover over a border to see which states it divides. Click on a border to learn why it is there.';
    if (show.special) specialGroup.addTo(map);
    showPlaceholder();
    restyleBorders();
    map.fitBounds(START_VIEW);
}

// =============================================================================
// CONTROLS AND CELEBRATION
// =============================================================================
function setupControls() {
    document.getElementById('naturalBtn').addEventListener('click', () => toggleGroup('natural', 'naturalBtn'));
    document.getElementById('straightBtn').addEventListener('click', () => toggleGroup('straight', 'straightBtn'));
    document.getElementById('specialBtn').addEventListener('click', toggleSpecial);
    document.getElementById('quizBtn').addEventListener('click', () => (mode === 'quiz' ? endQuiz() : startQuiz()));
    document.getElementById('resetBtn').addEventListener('click', resetAll);
}

function toggleGroup(group, buttonId) {
    show[group] = !show[group];
    document.getElementById(buttonId).classList.toggle('active', show[group]);
    restyleBorders();
}

function toggleSpecial() {
    show.special = !show.special;
    document.getElementById('specialBtn').classList.toggle('active', show.special);
    if (show.special) {
        specialGroup.addTo(map);
    } else {
        map.removeLayer(specialGroup);
        if (selectedPlace >= 0) {
            selectedPlace = -1;
            highlightStates([]);
            showPlaceholder();
        }
    }
}

function resetAll() {
    if (mode === 'quiz') endQuiz();
    show.natural = true;
    show.straight = true;
    show.special = true;
    ['naturalBtn', 'straightBtn', 'specialBtn'].forEach(id => document.getElementById(id).classList.add('active'));
    specialGroup.addTo(map);
    selectedBorder = -1;
    selectedPlace = -1;
    highlightStates([]);
    restyleBorders();
    showPlaceholder();
    map.fitBounds(START_VIEW);
}

function showCelebration() {
    const container = document.createElement('div');
    container.className = 'celebration-container';
    document.body.appendChild(container);
    const colors = ['gold', 'orange', 'crimson', 'royalblue', 'limegreen'];
    for (let i = 0; i < 36; i++) {
        setTimeout(() => {
            const star = document.createElement('div');
            star.className = 'exploding-star';
            star.textContent = '★';
            star.style.left = `${Math.random() * 96}%`;
            star.style.top = `${10 + Math.random() * 70}%`;
            star.style.color = colors[Math.floor(Math.random() * colors.length)];
            star.style.fontSize = `${18 + Math.random() * 22}px`;
            container.appendChild(star);
            setTimeout(() => star.remove(), 1600);
        }, i * 45);
    }
    setTimeout(() => container.remove(), 3600);
}

document.addEventListener('DOMContentLoaded', init);
