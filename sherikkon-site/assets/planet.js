/* The planet behind the page.
   A holographic wireframe globe (a cyan grid with bright nodes, coastlines traced in glowing gold, the far side
   seen faintly through the near one, a blue rim and an ember atmosphere) travelling on a thin tilted orbit,
   with a few faint stars far behind. One WebGL shader draws it all, no library.
   Everything is driven by the scroll alone, with a heavy, capped follow; no frame is drawn while the page is still.
   Through the page it is quiet so the copy leads. In the finale it comes to the middle, the orbit gathers into a
   tilted ring around it, everything brightens, and the SHERIKKON consulting mark rises. */

const VS = 'attribute vec2 aP;void main(){gl_Position=vec4(aP,0.0,1.0);}';
const FS = `precision highp float;
uniform vec2 uRes; uniform float uDpr; uniform vec2 uC; uniform float uR;
uniform float uYaw; uniform float uTilt; uniform float uRoll;
uniform float uDim; uniform float uGrid; uniform float uGlow; uniform float uHasTex;
uniform sampler2D uTex;
uniform vec2 uO; uniform vec2 uAB; uniform float uOTilt; uniform float uOrbitI; uniform float uPhase;
uniform float uStarY; uniform float uStarCell; uniform float uStarI;
const float PI = 3.14159265;
vec3 rotX(vec3 p, float a){ float c = cos(a), s = sin(a); return vec3(p.x, c * p.y - s * p.z, s * p.y + c * p.z); }
vec3 rotY(vec3 p, float a){ float c = cos(a), s = sin(a); return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z); }
vec3 rotZ(vec3 p, float a){ float c = cos(a), s = sin(a); return vec3(c * p.x - s * p.y, s * p.x + c * p.y, p.z); }
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
// the globe's own markings at a point of the unit sphere (view space): undo the roll, then the axis tilt, then the spin
vec3 surface(vec3 n, float px){
  vec3 q = rotY(rotX(rotZ(n, -uRoll), uTilt), uYaw);
  float lat = asin(clamp(q.y, -1.0, 1.0));
  float lon = atan(q.x, q.z);
  vec3 t = uHasTex > 0.5 ? texture2D(uTex, vec2(lon / (2.0 * PI) + 0.5, 0.5 - lat / PI)).rgb : vec3(0.0);
  float stepA = PI / 12.0;                                        // a line every 15 degrees
  float dLat = abs(fract(lat / stepA + 0.5) - 0.5) * stepA;
  float dLon = abs(fract(lon / stepA + 0.5) - 0.5) * stepA * cos(lat);
  float w = px * 1.15;
  float grid = max(1.0 - smoothstep(0.0, w, dLat), (1.0 - smoothstep(0.0, w, dLon)) * smoothstep(0.02, 0.18, cos(lat)));
  float node = (1.0 - smoothstep(0.0, px * 3.2, dLat)) * (1.0 - smoothstep(0.0, px * 3.2, dLon));
  vec3 cyan = vec3(0.30, 0.70, 1.00), ice = vec3(0.80, 0.94, 1.00);
  vec3 gold = vec3(1.00, 0.78, 0.36), ember = vec3(1.00, 0.44, 0.10);
  vec3 col = (cyan * grid * 0.5 + ice * node * 0.95) * uGrid;
  col += gold * t.r * 1.3 + ember * t.g * 0.85 * uGlow;
  col += vec3(0.015, 0.03, 0.05) * t.b;                           // the faintest hint of land
  return col;
}
// a few faint stars far behind, one at most per cell; they shift a little with the scroll and never on their own
vec3 stars(vec2 frag){
  vec2 q = vec2(frag.x, frag.y + uStarY);
  vec2 cell = floor(q / uStarCell);
  float h = hash(cell);
  if (h > 0.34) return vec3(0.0);
  vec2 pos = (cell + 0.2 + 0.6 * vec2(hash(cell + 7.1), hash(cell + 3.7))) * uStarCell;
  float r = mix(0.45, 1.35, hash(cell + 1.3));
  float b = mix(0.12, 0.6, pow(hash(cell + 9.2), 2.0));
  float dd = length(q - pos);
  vec3 tint = mix(vec3(0.75, 0.86, 1.0), vec3(1.0, 0.86, 0.72), hash(cell + 5.5));
  return tint * exp(-dd * dd / (r * r)) * b * uStarI;
}
void main(){
  vec2 frag = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr;
  // the orbit: a tilted ellipse, its approximate distance in CSS pixels; y points down, so its lower half is the near side
  vec2 o = frag - uO;
  float co = cos(-uOTilt), so = sin(-uOTilt);
  o = vec2(co * o.x - so * o.y, so * o.x + co * o.y);
  float k0 = length(o / uAB), k1 = length(o / (uAB * uAB));
  float od = k1 > 0.0 ? k0 * (k0 - 1.0) / k1 : 1e4;
  float phi = atan(o.y / uAB.y, o.x / uAB.x);
  float line = exp(-pow(od / 0.85, 2.0)) + exp(-abs(od) / 9.0) * 0.2;
  float dots = pow(0.5 + 0.5 * cos(phi * 26.0 - uPhase), 70.0) * exp(-pow(od / 2.3, 2.0)) * 1.8;   // points of light, moved by the scroll
  vec3 ocol = mix(vec3(1.0, 0.56, 0.18), vec3(0.24, 0.6, 1.0), smoothstep(-0.9, 0.9, cos(phi + 0.6)));
  vec3 orbit = ocol * (line + dots) * uOrbitI;
  float farSide = 1.0 - smoothstep(-0.18, 0.18, sin(phi));       // 1 on the far (upper) half
  vec3 back = orbit * farSide * 0.42, front = orbit * (1.0 - farSide);

  vec2 d = (frag - uC) / uR; d.y = -d.y;
  float r2 = dot(d, d), rr = sqrt(r2);
  float px = 1.0 / uR;                                             // one screen pixel, in sphere radii
  float cover = r2 < 1.0 ? 1.0 - smoothstep(1.0 - px * 1.5, 1.0, rr) : 0.0;
  vec3 globe = vec3(0.0);
  if (r2 < 1.0) {
    float z = sqrt(1.0 - r2);
    float pxs = px / max(z, 0.12);                                // lines stay a pixel wide even near the limb
    globe += surface(vec3(d, z), pxs);                             // the near side
    globe += surface(vec3(d, -z), pxs) * 0.2;                      // the far side, through the glass
    float edge = 1.0 - z;
    globe += vec3(0.25, 0.60, 1.00) * pow(edge, 2.4) * 0.6 * uGrid;    // the blue rim
    globe += vec3(1.00, 0.45, 0.12) * pow(edge, 5.0) * (0.45 + 0.4 * clamp(-d.x * 0.8 + 0.3, 0.0, 1.0)) * uGlow; // embers
    globe *= cover;
  }
  // atmosphere beyond the limb: warm on the left, cool on the right
  float out1 = max(rr - 1.0, 0.0);
  float halo = exp(-out1 * 10.0) * smoothstep(1.0 - px * 2.0, 1.0, rr);
  globe += (vec3(1.0, 0.42, 0.12) * (0.30 + 0.45 * clamp(-d.x, 0.0, 1.0)) * uGlow + vec3(0.20, 0.50, 1.00) * 0.16 * uGrid) * halo;
  // depth order: stars and the far half of the orbit behind the planet, the near half in front of it
  vec3 col = (stars(frag) + back) * (1.0 - cover) + globe * uDim + front;
  gl_FragColor = vec4(vec3(5.0, 7.0, 11.0) / 255.0 + col, 1.0);
}`;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (p, a, b) => { const t = clamp((p - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const DEG = Math.PI / 180;
const easeIO = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export function start({ canvas, env, logo, finale, reduceQuery, narrowQuery, lite }){
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const prog = gl.createProgram();
  try {
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  } catch (e) { console.warn('planet', e); return null; }
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'aP');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = {};
  ['uRes', 'uDpr', 'uC', 'uR', 'uYaw', 'uTilt', 'uRoll', 'uDim', 'uGrid', 'uGlow', 'uHasTex', 'uTex',
   'uO', 'uAB', 'uOTilt', 'uOrbitI', 'uPhase', 'uStarY', 'uStarCell', 'uStarI'].forEach(n => { U[n] = gl.getUniformLocation(prog, n); });
  gl.uniform1i(U.uTex, 0);
  gl.uniform1f(U.uHasTex, 0);

  // the coastlines arrive as one small texture; the grid draws before it lands
  const tex = gl.createTexture();
  const img = new Image();
  img.decoding = 'async';
  img.onload = () => {
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    // no mip levels: the seam where longitude wraps would otherwise pick a blurry level and draw a line
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1f(U.uHasTex, 1);
    draw(shown);
  };
  img.src = new URL('./planet/coast.webp', import.meta.url).href;

  let W = 1, H = 1, dpr = 1, narrow = false;
  function layout(){
    W = innerWidth; H = innerHeight;
    narrow = narrowQuery.matches;
    // phones and weak devices draw fewer pixels; very large screens are capped too
    dpr = Math.min(devicePixelRatio || 1, lite || narrow ? 1.25 : 1.5);
    if (W * H * dpr * dpr > 3.2e6) dpr = Math.sqrt(3.2e6 / (W * H));
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    draw(shown);
  }

  const maxScroll = () => Math.max(1, document.documentElement.scrollHeight - innerHeight);
  const progress = () => clamp(scrollY / maxScroll(), 0, 1);
  let shown = progress(), raf = null, last = 0, cache = { logo: -1, veil: -1 };

  // where on the orbit the planet is: one way round, no turning back. From the right (0) it goes over the far,
  // upper side to the left by the middle of the page, then along the near, lower side to the front centre for
  // the finale: two crossings in all, each one ease-in-out curve over a long stretch of the page
  function angleAt(p){
    const toLeft = easeIO(clamp((p - 0.06) / 0.44, 0, 1));        // 6% -> 50% of the page
    const toFront = easeIO(clamp((p - 0.55) / 0.35, 0, 1));       // 55% -> 90%
    return -Math.PI * toLeft - Math.PI / 2 * toFront;             // 0 right, -pi/2 far top, -pi left, -3pi/2 near bottom
  }

  function draw(p){
    const still = reduceQuery.matches;
    const q = still ? 0.3 : p;
    // the finale: a long stage with a sticky screen. The planet comes to the middle, grows and brightens over the
    // first 60% of it on an ease-in-out curve, the orbit gathers into a ring around it, and the mark rises last
    const fr = finale ? finale.getBoundingClientRect() : null;
    const fp = fr && fr.height ? clamp((H - fr.top) / fr.height, 0, 1) : smooth(q, 0.85, 1);
    const end = still ? 0 : easeIO(clamp(fp / 0.6, 0, 1));
    const markIn = easeIO(clamp((fp - 0.55) / 0.3, 0, 1));
    // the turn: full pace through the page, slowing smoothly to a stop across the finale (continuous slope)
    const f0 = fr && fr.height ? clamp((fr.top + scrollY - H) / maxScroll(), 0, 0.99) : 0.85;
    const t = q < f0 ? q : f0 + (1 - f0) * ((q - f0) / (1 - f0) - Math.pow((q - f0) / (1 - f0), 2) / 2);
    const yaw = 1.2 + t * Math.PI * 2 * 0.6;
    const tilt = mix(10 + 24 * Math.sin(t * Math.PI * 2 * 0.4 + 0.5), 24, end) * DEG;
    const roll = mix(12 * Math.sin(t * Math.PI * 2 * 0.3 + 1.9), 0, end) * DEG;

    // the orbit through the page: wide on a desktop, narrower on a phone so it stays near the screen
    const oTilt0 = -7 * DEG;
    const O0 = { x: W / 2, y: H * 0.5 };
    const a0 = narrow ? W * 0.26 : W * 0.31, b0 = narrow ? H * 0.07 : H * 0.15;
    // the planet sits on it; nearer means a touch bigger and brighter, farther a touch smaller and dimmer
    const th = still ? 0 : angleAt(q);
    const ex = a0 * Math.cos(th), ey = b0 * Math.sin(th);
    const onX = O0.x + ex * Math.cos(oTilt0) - ey * Math.sin(oTilt0);
    const onY = O0.y + ex * Math.sin(oTilt0) + ey * Math.cos(oTilt0);
    const depth = Math.sin(th);                                     // -1 far (top), +1 near (bottom)
    const R0 = (narrow ? Math.min(W * 0.3, H * 0.2) : Math.min(W * 0.2, H * 0.3)) * (1 + 0.12 * depth);
    const R1 = narrow ? Math.min(W * 0.36, H * 0.26) : Math.min(W * 0.27, H * 0.34);
    const R = mix(R0, R1, end);
    const lr = logo ? logo.getBoundingClientRect() : null;
    const ly = lr && lr.height ? clamp(lr.top + lr.height / 2, H * 0.3, H * 0.62) : H * 0.48;
    const cx = mix(onX, W / 2, end), cy = mix(onY, ly, end);
    // the orbit gathers into a tilted ring around the planet, like Saturn's, centred on it
    const Ox = mix(O0.x, cx, end), Oy = mix(O0.y, cy, end);
    const a = mix(a0, R * (narrow ? 1.3 : 1.85), end), b = mix(b0, R * (narrow ? 0.34 : 0.42), end);   // on a phone the ring stays on screen
    const oTilt = mix(oTilt0, -16 * DEG, end);
    // light: quiet through the page so the copy leads, full in the finale
    const dim = mix((narrow ? 0.26 : 0.32) * (0.82 + 0.18 * (depth + 1) / 2), 1, end);
    const orbitI = mix(narrow ? 0.16 : 0.22, 1, end);
    const y = q * maxScroll();
    gl.uniform2f(U.uRes, canvas.width, canvas.height);
    gl.uniform1f(U.uDpr, dpr);
    gl.uniform2f(U.uC, cx, cy);
    gl.uniform1f(U.uR, R);
    gl.uniform1f(U.uYaw, yaw);
    gl.uniform1f(U.uTilt, tilt);
    gl.uniform1f(U.uRoll, roll);
    gl.uniform1f(U.uDim, dim);
    gl.uniform1f(U.uGrid, mix(0.7, 1, end));
    gl.uniform1f(U.uGlow, mix(0.45, 1, end));
    gl.uniform2f(U.uO, Ox, Oy);
    gl.uniform2f(U.uAB, a, b);
    gl.uniform1f(U.uOTilt, oTilt);
    gl.uniform1f(U.uOrbitI, orbitI);
    gl.uniform1f(U.uPhase, t * 60);                                  // the points of light travel only with the scroll
    gl.uniform1f(U.uStarY, y * 0.04);                                // a slow parallax, far behind
    gl.uniform1f(U.uStarCell, narrow ? 150 : 110);                   // fewer stars on a phone
    gl.uniform1f(U.uStarI, mix(0.55, 0.85, end));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    // the veil that keeps the text column readable lifts for the finale
    const veil = 1 - 0.9 * end;
    if (env && Math.abs(veil - cache.veil) > 0.005) { env.style.setProperty('--veil', veil.toFixed(3)); cache.veil = veil; }
    if (logo) {
      const o = still ? smooth(fp, 0.4, 0.7) : markIn;
      if (Math.abs(o - cache.logo) > 0.004 || (o === 1 && cache.logo !== 1)) {
        logo.style.opacity = o.toFixed(3);
        logo.style.transform = still ? '' : `scale(${(0.94 + 0.06 * o).toFixed(4)})`;
        cache.logo = o;
      }
    }
  }
  // the scroll sets a target; the planet eases to it and stops: no frame runs while the page is still
  function frame(now){
    raf = null;
    const dt = Math.min(64, now - (last || now)); last = now;
    const target = progress();
    // heavy and unhurried: a slow follow (0.05 a frame at 60fps), and a speed limit, so a fast spin of the wheel
    // never makes it jump; it just keeps gliding after the page has stopped
    const k = 1 - Math.pow(1 - 0.05, dt / 16.667);
    const cap = 0.0035 * dt / 16.667;
    shown += clamp((target - shown) * k, -cap, cap);
    if (Math.abs(target - shown) < 0.0002) shown = target;
    draw(shown);
    if (shown !== target) raf = requestAnimationFrame(frame); else last = 0;
  }
  function need(){
    if (reduceQuery.matches) { shown = progress(); draw(shown); return; }   // reduced motion: the planet holds still, the mark just shows
    if (raf === null) raf = requestAnimationFrame(frame);
  }
  const onScroll = () => need();
  let rsT = null;
  const onResize = () => { clearTimeout(rsT); rsT = setTimeout(layout, 120); };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onResize);
  const onReduce = () => { shown = progress(); draw(shown); };
  reduceQuery.addEventListener('change', onReduce);
  layout();
  canvas.classList.add('on');
  return {
    refresh: need,
    stop(){ removeEventListener('scroll', onScroll); removeEventListener('resize', onResize); reduceQuery.removeEventListener('change', onReduce); if (raf) cancelAnimationFrame(raf); raf = null; }
  };
}
