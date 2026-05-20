/* ═══════════════════════════════════════════════════
   AETHER-OMEGA — OVERWATCH DASHBOARD ENGINE
   ═══════════════════════════════════════════════════ */

'use strict';

// ── State ──────────────────────────────────────────
const STATE = {
  nodes: 57421, mesh: 99.7, events: 1247, pings: 2.41,
  layers: { heatmap: true, nodes: false, orbits: false },
  autoRotate: true, threatLevel: 3
};

// ── Anomaly Events ─────────────────────────────────
const EVENTS_POOL = [
  { id:'AEO-2024-0847', lat:36.2,  lon:-117.8, conf:0.921, cls:'PHYSICS_DEFYING_CONFIRMED',   alert:'CRITICAL',  upi:9.2, nodes:3 },
  { id:'AEO-2024-0831', lat:51.5,  lon:-0.1,   conf:0.876, cls:'ANOMALOUS_UNRESOLVED',         alert:'ELEVATED',  upi:6.4, nodes:4 },
  { id:'AEO-2024-0819', lat:-33.8, lon:151.2,  conf:0.961, cls:'TRANSMEDIUM_CONFIRMED',        alert:'CRITICAL',  upi:8.8, nodes:5 },
  { id:'AEO-2024-0802', lat:28.6,  lon:77.2,   conf:0.731, cls:'STRUCTURED_SIGNAL_CONFIRMED',  alert:'ELEVATED',  upi:5.1, nodes:2 },
  { id:'AEO-2024-0798', lat:55.7,  lon:37.6,   conf:0.994, cls:'SOVEREIGN_TIER_EVENT',         alert:'SOVEREIGN', upi:9.9, nodes:7 },
  { id:'AEO-2024-0787', lat:35.6,  lon:139.6,  conf:0.851, cls:'PHYSICS_DEFYING_CONFIRMED',    alert:'CRITICAL',  upi:7.7, nodes:3 },
  { id:'AEO-2024-0775', lat:-22.9, lon:-43.1,  conf:0.668, cls:'CONVENTIONAL_PROBABLE',        alert:'NONE',      upi:2.1, nodes:2 },
  { id:'AEO-2024-0764', lat:40.7,  lon:-74.0,  conf:0.903, cls:'ANOMALOUS_UNRESOLVED',         alert:'CRITICAL',  upi:7.3, nodes:4 },
];

const AGENT_MESSAGES = [
  { agent:'NEWTON',   cls:'newton',   color:'#4488ff', msgs:[
    'Analyzing 47g instantaneous acceleration vector — no exhaust plume detected.',
    'Kalman filter reconstructed trajectory. Angular momentum violation confirmed.',
    'UPI Score: 9.2. No known propulsion mechanism consistent with observation.',
    'Force reconstruction: external field interaction. Mass ~0.8kg equivalent.',
  ]},
  { agent:'CHRONOS',  cls:'chronos',  color:'#ffb700', msgs:[
    'Searching 80-year archive corpus (12,618 Blue Book cases + AARO Historical)…',
    'Match found: Edwards AFB incident 1994-08-11. Cosine similarity: 0.891.',
    'Geospatial cluster detected: 4 events within 40km radius over 30 years.',
    'Pattern emergence score: HIGH. Recurrence interval: 7.3 ± 1.1 years.',
  ]},
  { agent:'ROSETTA',  cls:'rosetta',  color:'#00ff88', msgs:[
    'FFT decomposition complete. Non-random emission detected in 14.7 GHz band.',
    'Kolmogorov complexity: 0.27 (far below random threshold of 0.92).',
    'Prime-number sequence identified in pulse timing. Base-12 harmonic grammar.',
    'Intentionality Score: 0.89. Decoded: ⟁◉⟁⬡◉⟁⬡⬡◉',
  ]},
  { agent:'THEMIS',   cls:'themis',   color:'#ff2d55', msgs:[
    'Adversarial analysis initiated. Testing 10 conventional hypotheses…',
    'H1 (weather balloon): REJECTED — velocity 8,400 m/s exceeds capability.',
    'H2 (military drone): REJECTED — no transponder, no thermal signature.',
    'Residual anomaly score: 0.921. Event certified for ledger commitment.',
  ]},
  { agent:'ORACLE',   cls:'oracle',   color:'#aa44ff', msgs:[
    'Geomagnetic anomaly map updated. High-probability zone: Great Basin region.',
    'Solar cycle correlation: Kp-index 7.4 — elevated UAP frequency expected.',
    'Predictive heatmap updated. 72h forward window generated.',
    'Swarm reallocation recommended: Deploy 47 Tier-2 nodes to 36°N 118°W.',
  ]},
  { agent:'SOVEREIGN',cls:'sovereign',color:'#00f5ff', msgs:[
    'Synthesizing all agent verdicts. Multimodal analysis via Gemini 1.5 Pro…',
    'Conventional explanations exhausted. Anomaly residual: 0.921.',
    'Classification: PHYSICS_DEFYING_CONFIRMED. Alert level: CRITICAL.',
    'Committing to Eternal Ledger. IPFS → Arweave → Ethereum notarization.',
  ]},
];

// ── Utility ────────────────────────────────────────
function latLonToXYZ(lat, lon, r) {
  const phi = (90 - lat) * Math.PI / 180;
  const theta = (lon + 180) * Math.PI / 180;
  return {
    x: -r * Math.sin(phi) * Math.cos(theta),
    y:  r * Math.cos(phi),
    z:  r * Math.sin(phi) * Math.sin(theta)
  };
}

function lerp(a, b, t) { return a + (b - a) * t; }

function alertColor(alert) {
  return { NONE:'#00ff88', ELEVATED:'#ffb700', CRITICAL:'#ff2d55', SOVEREIGN:'#aa44ff' }[alert] || '#00f5ff';
}

// ══════════════════════════════════════════════════
// THREE.JS PLANETARY TWIN GLOBE
// ══════════════════════════════════════════════════
let renderer, scene, camera, globe, atmosphere;
let markers = [], markerData = [];
let isDragging = false, prevMouse = { x: 0, y: 0 };
let globeGroup;

function initGlobe() {
  const canvas = document.getElementById('globe-canvas');
  const section = document.getElementById('globe-section');
  const W = section.clientWidth, H = section.clientHeight;

  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.setSize(W, H);
  renderer.setClearColor(0x000000, 0);

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(45, W / H, 0.1, 1000);
  camera.position.set(0, 0, 2.8);

  const ambient = new THREE.AmbientLight(0x111133, 1.5);
  scene.add(ambient);
  const sun = new THREE.DirectionalLight(0x4488ff, 1.2);
  sun.position.set(5, 3, 5);
  scene.add(sun);
  const rim = new THREE.DirectionalLight(0x00f5ff, 0.3);
  rim.position.set(-5, -3, -5);
  scene.add(rim);

  globeGroup = new THREE.Group();
  scene.add(globeGroup);

  const geo = new THREE.SphereGeometry(1, 64, 64);

  const earthMat = new THREE.ShaderMaterial({
    uniforms: { time: { value: 0 }, heatIntensity: { value: 0.6 } },
    vertexShader: `
      varying vec2 vUv; varying vec3 vNormal;
      void main() {
        vUv = uv; vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
      }`,
    fragmentShader: `
      uniform float time; uniform float heatIntensity;
      varying vec2 vUv; varying vec3 vNormal;
      float hash(vec2 p) { p=fract(p*vec2(234.34,435.345)); p+=dot(p,p+34.23); return fract(p.x*p.y); }
      float noise(vec2 p) { vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
      void main() {
        vec3 ocean = vec3(0.02,0.06,0.18);
        float landN = noise(vUv*8.0+1.3)*noise(vUv*4.0);
        vec3 land = vec3(0.04,0.10,0.06);
        vec3 base = mix(ocean,land,smoothstep(0.3,0.55,landN));
        vec2 grid = abs(fract(vUv*vec2(36.0,18.0))-0.5);
        float gridLine = smoothstep(0.48,0.50,max(grid.x,grid.y));
        base += gridLine*vec3(0.0,0.12,0.18)*0.3;
        float cityN = noise(vUv*40.0+time*0.01);
        float cities = pow(max(0.0,cityN-0.72),2.0)*6.0;
        base += cities*vec3(0.8,0.9,1.0)*0.4;
        float heat1=exp(-40.0*length(vUv-vec2(0.18,0.40)));
        float heat2=exp(-40.0*length(vUv-vec2(0.60,0.37)));
        float heat3=exp(-50.0*length(vUv-vec2(0.35,0.55)));
        float heat4=exp(-30.0*length(vUv-vec2(0.80,0.42)));
        float totalHeat=(heat1+heat2+heat3+heat4)*heatIntensity*(0.8+0.2*sin(time*2.0));
        vec3 heatColor=mix(vec3(0.0,0.96,1.0),vec3(1.0,0.18,0.33),totalHeat);
        base=mix(base,heatColor,smoothstep(0.0,0.3,totalHeat));
        float rimF=pow(1.0-abs(dot(vNormal,vec3(0,0,1))),3.5);
        base+=rimF*vec3(0.0,0.4,0.8)*0.7;
        float lat=abs(vUv.y-0.5)*2.0;
        base=mix(base,vec3(0.5,0.65,0.9),smoothstep(0.78,0.92,lat));
        gl_FragColor=vec4(base,1.0);
      }`
  });

  globe = new THREE.Mesh(geo, earthMat);
  globeGroup.add(globe);

  const atmoGeo = new THREE.SphereGeometry(1.06, 32, 32);
  const atmoMat = new THREE.ShaderMaterial({
    transparent: true, side: THREE.BackSide,
    uniforms: { time: { value: 0 } },
    vertexShader: `varying vec3 vNormal; void main(){ vNormal=normalize(normalMatrix*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `uniform float time; varying vec3 vNormal; void main(){
      float rim=pow(1.0-abs(dot(vNormal,vec3(0,0,1))),2.0);
      gl_FragColor=vec4(0.0,0.8,1.0,rim*0.35*(0.85+0.15*sin(time*1.5)));}`
  });
  atmosphere = new THREE.Mesh(atmoGeo, atmoMat);
  globeGroup.add(atmosphere);

  const orbitGeo = new THREE.TorusGeometry(1.25, 0.002, 8, 120);
  const orbitMat = new THREE.MeshBasicMaterial({ color: 0x00f5ff, transparent: true, opacity: 0.3 });
  const orbit1 = new THREE.Mesh(orbitGeo, orbitMat);
  orbit1.rotation.x = Math.PI / 3;
  globeGroup.add(orbit1);
  const orbit2 = new THREE.Mesh(orbitGeo, orbitMat.clone());
  orbit2.rotation.x = -Math.PI / 4; orbit2.rotation.y = Math.PI / 6;
  globeGroup.add(orbit2);

  EVENTS_POOL.forEach(ev => addMarker(ev));

  // Stars
  const starGeo = new THREE.BufferGeometry();
  const sv = [];
  for (let i = 0; i < 3000; i++) {
    const r = 80 + Math.random() * 120;
    const t2 = Math.random() * Math.PI * 2;
    const p2 = Math.acos(2 * Math.random() - 1);
    sv.push(r*Math.sin(p2)*Math.cos(t2), r*Math.cos(p2), r*Math.sin(p2)*Math.sin(t2));
  }
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(sv, 3));
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color:0xaabbcc, size:0.15, transparent:true, opacity:0.8 })));

  canvas.addEventListener('mousedown', e => { isDragging=true; STATE.autoRotate=false; prevMouse={x:e.clientX,y:e.clientY}; });
  window.addEventListener('mousemove', e => {
    if(!isDragging) return;
    const dx=e.clientX-prevMouse.x, dy=e.clientY-prevMouse.y;
    globeGroup.rotation.y+=dx*0.005;
    globeGroup.rotation.x=Math.max(-Math.PI/2,Math.min(Math.PI/2,globeGroup.rotation.x+dy*0.005));
    prevMouse={x:e.clientX,y:e.clientY};
    updateGlobeCoords();
  });
  window.addEventListener('mouseup', ()=>{ isDragging=false; });

  canvas.addEventListener('click', e => {
    const rect=canvas.getBoundingClientRect();
    const mouse=new THREE.Vector2(((e.clientX-rect.left)/rect.width)*2-1,-((e.clientY-rect.top)/rect.height)*2+1);
    const ray=new THREE.Raycaster();
    ray.setFromCamera(mouse,camera);
    const hits=ray.intersectObjects(markers);
    if(hits.length>0){ const idx=markers.indexOf(hits[0].object); if(idx>=0) showEventModal(markerData[idx]); }
  });

  window.addEventListener('resize', ()=>{
    const W2=section.clientWidth,H2=section.clientHeight;
    camera.aspect=W2/H2; camera.updateProjectionMatrix(); renderer.setSize(W2,H2);
  });

  animateGlobe();
}

function addMarker(ev) {
  const pos = latLonToXYZ(ev.lat, ev.lon, 1.01);
  const color = new THREE.Color(alertColor(ev.alert));
  const m = new THREE.Mesh(
    new THREE.SphereGeometry(0.018 + ev.conf * 0.012, 8, 8),
    new THREE.MeshBasicMaterial({ color, transparent:true, opacity:0.9 })
  );
  m.position.set(pos.x, pos.y, pos.z);
  m._pulsePhase = Math.random() * Math.PI * 2;
  globeGroup.add(m);
  markers.push(m);
  markerData.push(ev);
}

let globeT = 0;
function animateGlobe() {
  requestAnimationFrame(animateGlobe);
  globeT += 0.016;
  if (STATE.autoRotate) globeGroup.rotation.y += 0.0015;
  if (globe.material.uniforms) globe.material.uniforms.time.value = globeT;
  if (atmosphere.material.uniforms) atmosphere.material.uniforms.time.value = globeT;
  markers.forEach(m => {
    m._pulsePhase += 0.04;
    const s = 1.0 + 0.3 * Math.sin(m._pulsePhase);
    m.scale.setScalar(s);
    m.material.opacity = 0.6 + 0.4 * Math.abs(Math.sin(m._pulsePhase));
  });
  renderer.render(scene, camera);
}

function updateGlobeCoords() {
  const lat = (globeGroup.rotation.x * 180 / Math.PI).toFixed(4);
  const lon = (globeGroup.rotation.y * 180 / Math.PI % 360).toFixed(4);
  document.getElementById('gl-lat').textContent = `LAT ${lat}°`;
  document.getElementById('gl-lon').textContent = `LON ${lon}°`;
}

function toggleLayer(name) {
  STATE.layers[name] = !STATE.layers[name];
  document.getElementById(`btn-${name}`).classList.toggle('active', STATE.layers[name]);
}

// ══════════════════════════════════════════════════
// MATRIX RAIN
// ══════════════════════════════════════════════════
function initMatrixRain() {
  const canvas = document.getElementById('matrix-canvas');
  const container = document.getElementById('matrix-rain-container');
  const ctx = canvas.getContext('2d');
  canvas.width = container.clientWidth;
  canvas.height = container.clientHeight;
  const cols = Math.floor(canvas.width / 12);
  const drops = Array(cols).fill(1);
  const chars = '01アイウエオカキクケABCDF◈⟁⬡◉01';

  setInterval(() => {
    ctx.fillStyle = 'rgba(10,10,18,0.12)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.font = '10px JetBrains Mono,monospace';
    drops.forEach((y, i) => {
      const ch = chars[Math.floor(Math.random() * chars.length)];
      ctx.fillStyle = Math.random() > 0.85 ? '#00ff88' : '#00f5ff66';
      ctx.fillText(ch, i * 12, y * 12);
      if (y * 12 > canvas.height && Math.random() > 0.975) drops[i] = 0;
      drops[i]++;
    });
  }, 60);
}

// ══════════════════════════════════════════════════
// OSCILLOSCOPE + FFT
// ══════════════════════════════════════════════════
function initSignalViz() {
  const osc = document.getElementById('oscilloscope-canvas');
  const fft = document.getElementById('fft-canvas');
  const oscCtx = osc.getContext('2d');
  const fftCtx = fft.getContext('2d');

  function resize() {
    const w = osc.parentElement.clientWidth;
    osc.width = w; osc.height = 120;
    fft.width = w; fft.height = 80;
  }
  resize();
  window.addEventListener('resize', resize);

  let t = 0;
  function drawSignals() {
    t += 0.05;
    const W = osc.width, H = osc.height, FW = fft.width, FH = fft.height;

    oscCtx.fillStyle = '#0a0a12';
    oscCtx.fillRect(0, 0, W, H);
    oscCtx.strokeStyle = '#00f5ff';
    oscCtx.lineWidth = 1.5;
    oscCtx.shadowBlur = 8;
    oscCtx.shadowColor = '#00f5ff';
    oscCtx.beginPath();
    for (let x = 0; x < W; x++) {
      const xT = (x / W) * Math.PI * 12 + t;
      const y = H/2 + (Math.sin(xT)*0.4 + Math.sin(xT*3.1)*0.15 + Math.sin(xT*7)*0.08 + (Math.random()-0.5)*0.04) * H*0.38;
      x === 0 ? oscCtx.moveTo(x, y) : oscCtx.lineTo(x, y);
    }
    oscCtx.stroke();
    oscCtx.shadowBlur = 0;
    oscCtx.strokeStyle = '#1a1a2e'; oscCtx.lineWidth = 0.5;
    for (let g = 1; g < 4; g++) {
      oscCtx.beginPath(); oscCtx.moveTo(0, H*g/4); oscCtx.lineTo(W, H*g/4); oscCtx.stroke();
    }

    fftCtx.fillStyle = '#0a0a12';
    fftCtx.fillRect(0, 0, FW, FH);
    const bins = 64, bw = FW / bins;
    for (let i = 0; i < bins; i++) {
      const h = (Math.abs(Math.sin((i*0.4+t)*2.1))*0.7 + Math.abs(Math.sin((i*0.13+t)*5.7))*0.3 + (i===18||i===37||i===55?0.9:0)) * FH;
      const freq = i/bins;
      fftCtx.fillStyle = `rgb(${Math.floor(lerp(0,255,freq))},${Math.floor(lerp(245,100,freq))},${Math.floor(lerp(255,50,freq))})`;
      fftCtx.fillRect(i*bw+1, FH-h, bw-2, h);
    }
    requestAnimationFrame(drawSignals);
  }
  drawSignals();
}

// ══════════════════════════════════════════════════
// AGENT REASONING FEED
// ══════════════════════════════════════════════════
let feedQueue = [], agentCycle = 0, msgCycle = 0;

function initAgentFeed() {
  AGENT_MESSAGES.forEach(ag => {
    ag.msgs.forEach((msg, i) => {
      feedQueue.push({ agent:ag.agent, cls:ag.cls, color:ag.color, text:msg, delay: feedQueue.length * 1100 });
    });
  });
  processFeedQueue();
}

function processFeedQueue() {
  if (!feedQueue.length) {
    setTimeout(() => {
      const ag = AGENT_MESSAGES[agentCycle % AGENT_MESSAGES.length];
      feedQueue.push({ agent:ag.agent, cls:ag.cls, color:ag.color, text:ag.msgs[msgCycle % ag.msgs.length], delay:0 });
      msgCycle++;
      if (msgCycle % ag.msgs.length === 0) agentCycle++;
      processFeedQueue();
    }, 1800);
    return;
  }
  const item = feedQueue.shift();
  setTimeout(() => { addFeedEntry(item); processFeedQueue(); }, item.delay || 700);
}

function addFeedEntry({ agent, cls, color, text }) {
  const scroll = document.getElementById('feed-scroll');
  const entry = document.createElement('div');
  entry.className = `feed-entry ${cls}`;
  const ts = new Date().toISOString().split('T')[1].slice(0,8) + 'Z';
  entry.innerHTML = `<div class="feed-agent" style="color:${color}">◈ AGENT ${agent}</div><div class="feed-text" id="fe-${Date.now()}"></div><div class="feed-time mono">${ts}</div>`;
  scroll.appendChild(entry);
  while (scroll.children.length > 20) scroll.removeChild(scroll.firstChild);
  const textEl = entry.querySelector('.feed-text');
  let i = 0;
  const iv = setInterval(() => {
    if (i >= text.length) { clearInterval(iv); return; }
    textEl.textContent += text[i++];
    scroll.scrollTop = scroll.scrollHeight;
  }, 16);
}

// ══════════════════════════════════════════════════
// LIVE COUNTERS
// ══════════════════════════════════════════════════
function initCounters() {
  setInterval(() => {
    if (Math.random() > 0.6) STATE.events++;
    STATE.pings = (2.1 + Math.random() * 0.8).toFixed(2);
    STATE.mesh = (99.3 + Math.random() * 0.7).toFixed(1);
    document.getElementById('val-nodes').textContent = STATE.nodes.toLocaleString();
    document.getElementById('val-mesh').textContent = STATE.mesh + '%';
    document.getElementById('val-events').textContent = STATE.events.toLocaleString();
    document.getElementById('val-pings').textContent = STATE.pings + 'M';
    document.getElementById('pipe-recv').style.width = (88 + Math.random()*10).toFixed(0) + '%';
    document.getElementById('pipe-tnep').style.width = (65 + Math.random()*18).toFixed(0) + '%';
    document.getElementById('pv-recv').textContent = (STATE.pings * 2).toFixed(1) + 'M/s';
    document.getElementById('pv-tnep').textContent = STATE.pings + 'M/s';
  }, 1200);
}

// ══════════════════════════════════════════════════
// AGENT VERDICTS
// ══════════════════════════════════════════════════
function renderVerdicts() {
  const container = document.getElementById('agent-verdicts');
  const v = [
    { agent:'NEWTON',  score:0.921, color:'#4488ff' },
    { agent:'CHRONOS', score:0.876, color:'#ffb700' },
    { agent:'ROSETTA', score:0.891, color:'#00ff88' },
    { agent:'THEMIS',  score:0.921, color:'#ff2d55' },
    { agent:'ORACLE',  score:0.834, color:'#aa44ff' },
  ];
  container.innerHTML = v.map(a => `
    <div class="verdict-row">
      <span class="verdict-agent cinzel" style="color:${a.color}">${a.agent}</span>
      <div class="verdict-bar-track"><div class="verdict-bar-fill" style="width:${a.score*100}%;background:${a.color}"></div></div>
      <span class="verdict-score">${a.score.toFixed(3)}</span>
    </div>`).join('');
}

// ══════════════════════════════════════════════════
// EVENT MODAL
// ══════════════════════════════════════════════════
function showEventModal(ev) {
  document.getElementById('modal-title').textContent = ev.cls.replace(/_/g,' ');
  document.getElementById('modal-title').style.color = alertColor(ev.alert);
  document.getElementById('modal-content').innerHTML = `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:8px">
      <div>
        <div class="meta-row"><span class="meta-key">EVENT</span><span class="meta-val mono cyan">${ev.id}</span></div>
        <div class="meta-row"><span class="meta-key">LOC</span><span class="meta-val mono">${ev.lat}°N ${Math.abs(ev.lon)}°${ev.lon<0?'W':'E'}</span></div>
        <div class="meta-row"><span class="meta-key">CONF</span><span class="meta-val mono">${ev.conf}</span></div>
        <div class="meta-row"><span class="meta-key">UPI</span><span class="meta-val mono amber">${ev.upi}/10</span></div>
        <div class="meta-row"><span class="meta-key">NODES</span><span class="meta-val mono">${ev.nodes} corr.</span></div>
        <div class="meta-row"><span class="meta-key">ALERT</span><span class="meta-val cinzel" style="color:${alertColor(ev.alert)}">${ev.alert}</span></div>
      </div>
      <div>
        <div style="font-size:9px;color:var(--text-dim);margin-bottom:6px;letter-spacing:.1em">AGENT VERDICTS</div>
        ${['NEWTON','CHRONOS','ROSETTA','THEMIS','ORACLE'].map(a=>`
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:3px">
            <span class="cinzel" style="font-size:8px;width:60px">${a}</span>
            <div style="flex:1;height:3px;background:var(--surface3);border-radius:2px">
              <div style="height:100%;border-radius:2px;background:var(--cyan);width:${(ev.conf*100).toFixed(0)}%"></div>
            </div>
            <span class="mono" style="font-size:9px">${ev.conf.toFixed(3)}</span>
          </div>`).join('')}
      </div>
    </div>
    <div style="margin-top:12px;padding:10px;background:var(--surface2);border-radius:4px;border-left:2px solid var(--cyan-dim)">
      <div style="font-size:9px;color:var(--text-dim);margin-bottom:4px">SOVEREIGN NARRATIVE</div>
      <p class="mono small" style="line-height:1.7">Object at ${ev.lat}°N, ${Math.abs(ev.lon)}°${ev.lon<0?'W':'E'} exhibiting ${ev.upi>8?'extreme':'significant'} physics-anomalous behavior. ${ev.nodes} nodes corroborated. THEMIS residual: ${ev.conf.toFixed(3)}. Classification: ${ev.cls.replace(/_/g,' ')}. Committed to Eternal Ledger.</p>
    </div>
    <div style="display:flex;gap:8px;margin-top:12px">
      <button class="action-btn" onclick="verifyLedger()" style="flex:1">◈ VERIFY LEDGER</button>
      <button class="action-btn amber" onclick="exportAEO('${ev.id}')" style="flex:1">↓ EXPORT AEO</button>
      <button class="action-btn" onclick="closeModal()" style="flex:1">✕ CLOSE</button>
    </div>`;
  document.getElementById('event-modal').classList.remove('hidden');
}

function closeModal() { document.getElementById('event-modal').classList.add('hidden'); }

// ══════════════════════════════════════════════════
// LEDGER + EXPORT
// ══════════════════════════════════════════════════
function copyVal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  navigator.clipboard.writeText(el.textContent).catch(()=>{});
  const btn = el.parentElement.nextElementSibling;
  if (btn) { btn.textContent='✓'; setTimeout(()=>{btn.textContent='⎘';},1500); }
}

function verifyLedger() {
  const badge = document.getElementById('ledger-status');
  badge.textContent='⟳ VERIFYING…'; badge.style.color='var(--amber)'; badge.style.borderColor='var(--amber-dim)';
  setTimeout(()=>{ badge.textContent='✓ INTACT'; badge.style.color='var(--green)'; badge.style.borderColor='var(--green-dim)'; }, 2200);
}

function exportAEO(id) {
  const ev = EVENTS_POOL.find(e=>e.id===id) || EVENTS_POOL[0];
  const blob = new Blob([JSON.stringify({ event_id:ev.id, classification:ev.cls, confidence:ev.conf, coordinates:{lat:ev.lat,lon:ev.lon}, alert_level:ev.alert, upi_score:ev.upi, ipfs_cid:'bafybeig4x7v2zf3ka', arweave_txid:'7xK3mN9pQ2aRt', exported_at:new Date().toISOString() },null,2)],{type:'application/json'});
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=`${ev.id}.json`; a.click();
}

// ══════════════════════════════════════════════════
// THREAT LEVEL
// ══════════════════════════════════════════════════
function initThreatTicker() {
  const levels = [
    { bars:[1,2,3],   status:'NOMINAL',   color:'var(--green)' },
    { bars:[1,2,3],   status:'ELEVATED',  color:'var(--amber)' },
    { bars:[1,2,3,4], status:'CRITICAL',  color:'var(--crimson)' },
    { bars:[1,2,3,4,5],status:'SOVEREIGN',color:'#aa44ff' },
  ];
  setInterval(()=>{
    if (Math.random()>0.97) {
      STATE.threatLevel=Math.min(3,Math.max(0,STATE.threatLevel+(Math.random()>0.5?1:-1)));
      const l=levels[STATE.threatLevel];
      document.getElementById('threat-status').textContent=l.status;
      document.getElementById('threat-status').style.color=l.color;
      for(let i=1;i<=5;i++){
        const b=document.getElementById(`t${i}`);
        b.style.background=l.bars.includes(i)?l.color:'var(--border2)';
        b.style.boxShadow=l.bars.includes(i)?`0 0 8px ${l.color}`:'none';
      }
    }
  }, 5000);
}

// ══════════════════════════════════════════════════
// PARTICLES
// ══════════════════════════════════════════════════
function initParticles() {
  const canvas=document.getElementById('particle-canvas');
  const ctx=canvas.getContext('2d');
  canvas.width=window.innerWidth; canvas.height=window.innerHeight;
  const pts=Array.from({length:60},()=>({ x:Math.random()*canvas.width, y:Math.random()*canvas.height, r:Math.random()*1.5+0.3, vx:(Math.random()-0.5)*0.3, vy:(Math.random()-0.5)*0.3, color:Math.random()>0.5?'#00f5ff':'#ffb700' }));
  function draw(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    pts.forEach(p=>{
      p.x+=p.vx; p.y+=p.vy;
      if(p.x<0)p.x=canvas.width; if(p.x>canvas.width)p.x=0;
      if(p.y<0)p.y=canvas.height; if(p.y>canvas.height)p.y=0;
      ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
      ctx.fillStyle=p.color; ctx.globalAlpha=0.3; ctx.fill();
    });
    ctx.globalAlpha=1; requestAnimationFrame(draw);
  }
  draw();
  window.addEventListener('resize',()=>{ canvas.width=window.innerWidth; canvas.height=window.innerHeight; });
}

// ══════════════════════════════════════════════════
// BOOT
// ══════════════════════════════════════════════════
document.addEventListener('DOMContentLoaded', () => {
  initGlobe(); initMatrixRain(); initSignalViz(); initAgentFeed();
  initCounters(); initThreatTicker(); initParticles(); renderVerdicts();

  let evIdx=0;
  setInterval(()=>{
    evIdx=(evIdx+1)%EVENTS_POOL.length;
    const ev=EVENTS_POOL[evIdx];
    document.getElementById('detail-event-id').textContent=ev.id;
    document.getElementById('ev-class').textContent=ev.cls.replace(/_/g,' ');
    document.getElementById('ev-class').style.color=alertColor(ev.alert);
    document.getElementById('ev-alert').textContent=ev.alert;
    document.getElementById('ev-alert').style.color=alertColor(ev.alert);
    document.getElementById('ev-loc').textContent=`${ev.lat}°N ${Math.abs(ev.lon)}°${ev.lon<0?'W':'E'}`;
    document.getElementById('ev-upi').textContent=`${ev.upi} / 10.0`;
    document.getElementById('conf-val').textContent=ev.conf.toFixed(3);
    const arc=Math.round(ev.conf*213.6);
    document.getElementById('ring-arc').setAttribute('stroke-dasharray',`${arc} 214`);
    document.getElementById('ring-arc').style.stroke=alertColor(ev.alert);
    renderVerdicts();
  }, 6000);
});
