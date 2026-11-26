/* The planet behind the page.
   A holographic wireframe globe (a cyan grid with bright nodes, coastlines traced in glowing gold, the far side
   seen faintly through the near one, a blue rim and an ember atmosphere), with a few faint stars far behind.
   One WebGL shader draws it all, no library.
   Through the page it holds one place on the right, quiet so the copy leads, and turns like a desk globe pushed by
   the scroll: the faster the page moves, the faster it spins, and it coasts to a stop when the page stops.
   If the page has a finale stage (#finale with a mark), the planet moves to the middle there, grows, brightens and
   settles under the mark; the page currently has none, so the planet keeps its place to the end.
   (The shader can still draw an orbit ring; it is switched off.) */

const VS = 'attribute vec2 aP;void main(){gl_Position=vec4(aP,0.0,1.0);}';
const FS = `precision highp float;
uniform vec2 uRes; uniform float uDpr; uniform vec2 uC; uniform float uR;
uniform float uYaw; uniform float uTilt; uniform float uRoll;
uniform float uDim; uniform float uGrid; uniform float uGlow; uniform float uHasTex;
uniform sampler2D uTex;
uniform vec2 uO; uniform vec2 uAB; uniform float uOTilt; uniform float uOrbitI;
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
  vec2 d = (frag - uC) / uR; d.y = -d.y;
  float r2 = dot(d, d), rr = sqrt(r2);
  vec3 bg = vec3(15.0, 26.0, 42.0) / 255.0;   // the page ground, #0F1A2A
  // far from the globe, with no orbit and no stars to draw (the phone planet, the finale), there is nothing to work out
  if (rr > 1.7 && uOrbitI < 0.0005 && uStarI < 0.0005) { gl_FragColor = vec4(bg, 1.0); return; }
  vec3 back = vec3(0.0), front = vec3(0.0);
  if (uOrbitI > 0.0005) {
  // the orbit: a still, tilted ellipse; y points down, so its lower half is the near side.
  // The distance to it is found by walking to the nearest point on the curve, so the line is one even width all round
  vec2 o = frag - uO;
  float co = cos(-uOTilt), so = sin(-uOTilt);
  o = vec2(co * o.x - so * o.y, so * o.x + co * o.y);
  float phi = atan(o.y * uAB.x, o.x * uAB.y);
  for (int i = 0; i < 4; i++) {
    vec2 e = vec2(uAB.x * cos(phi), uAB.y * sin(phi));
    vec2 tg = vec2(-uAB.x * sin(phi), uAB.y * cos(phi));
    phi += dot(o - e, tg) / dot(tg, tg);
  }
  float od = length(o - vec2(uAB.x * cos(phi), uAB.y * sin(phi)));
  float line = exp(-pow(od / 0.85, 2.0)) + exp(-od / 9.0) * 0.2;
  vec3 ocol = mix(vec3(1.0, 0.56, 0.18), vec3(0.24, 0.6, 1.0), smoothstep(-0.9, 0.9, cos(phi + 0.6)));
  vec3 orbit = ocol * line * uOrbitI;
  float farSide = 1.0 - smoothstep(-0.18, 0.18, sin(phi));       // 1 on the far (upper) half
  back = orbit * farSide * 0.42; front = orbit * (1.0 - farSide);
  }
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
  vec3 sky = uStarI > 0.0005 ? stars(frag) : vec3(0.0);
  vec3 col = (sky + back) * (1.0 - cover) + globe * uDim + front;
  gl_FragColor = vec4(bg + col, 1.0);
}`;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (p, a, b) => { const t = clamp((p - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const DEG = Math.PI / 180;
const easeIO = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/* Phones and tablets get a calmer, much lighter planet: a small canvas that only holds the globe, in place in the
   middle of the screen (no travel, no stars), softly blurred behind the text. It turns with the scroll like the
   computer one, and brightens and settles under the mark in the finale just the same. */
export function start({ canvas, env, logo, finale, reduceQuery, narrowQuery, miniQuery, lite }){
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
   'uO', 'uAB', 'uOTilt', 'uOrbitI', 'uStarY', 'uStarCell', 'uStarI'].forEach(n => { U[n] = gl.getUniformLocation(prog, n); });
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

  let W = 1, H = 1, dpr = 1, narrow = false, mini = false, mR = 1, mS = 1, mY = -1, mBlur = -1;
  const MINI_BLUR = 7;   // css px of blur on the phone planet while it sits behind the text
  function layout(){
    W = innerWidth; H = innerHeight;
    narrow = narrowQuery.matches;
    mini = !!(miniQuery && miniQuery.matches);
    if (mini) {
      // a square just big enough for the globe and its glow; its height never depends on the phone's address bar
      const sH = screen && screen.height ? Math.min(H, screen.height) : H;
      mR = Math.round(Math.min(W * 0.4, sH * 0.27, 260));
      mS = Math.ceil(mR * 2.7);
      dpr = Math.min(devicePixelRatio || 1, 2);
      const css = `inset:auto;left:50%;top:0;width:${mS}px;height:${mS}px;margin-left:${-mS / 2}px`;
      if (canvas.dataset.mini !== css) { canvas.style.cssText = css; canvas.dataset.mini = css; mY = -1; mBlur = -1; }
      const px = Math.round(mS * dpr);
      if (canvas.width !== px) { canvas.width = canvas.height = px; }   // resizing clears it: only when the size really changes
      gl.viewport(0, 0, canvas.width, canvas.height);
      draw(shown);
      loop();
      return;
    }
    canvas.style.cssText = ''; delete canvas.dataset.mini;
    // phones and weak devices draw fewer pixels; very large screens are capped too
    dpr = Math.min(devicePixelRatio || 1, lite || narrow ? 1.25 : 1.5);
    if (W * H * dpr * dpr > 3.2e6) dpr = Math.sqrt(3.2e6 / (W * H));
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    draw(shown);
    loop();
  }

  const maxScroll = () => Math.max(1, document.documentElement.scrollHeight - innerHeight);
  const progress = () => clamp(scrollY / maxScroll(), 0, 1);
  let shown = progress(), last = 0, cache = { logo: -1, veil: -1 };

  // the finale's mark and the reading veil, shared by both kinds of planet
  function marks(fp, end, markIn, still){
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
  // the phone planet: turns on its own clock, sits in the middle, rises to the mark in the finale
  let spin = 0;
  function drawMini(){
    const still = reduceQuery.matches;
    const fr = finale ? finale.getBoundingClientRect() : null;
    const fp = fr && fr.height ? clamp((H - fr.top) / fr.height, 0, 1) : 0;   // no finale on the page: it keeps its place
    const end = easeIO(clamp(fp / 0.6, 0, 1));
    const markIn = easeIO(clamp((fp - 0.55) / 0.3, 0, 1));
    const lr = logo ? logo.getBoundingClientRect() : null;
    const ly = lr && lr.height ? clamp(lr.top + lr.height / 2, H * 0.3, H * 0.62) : H * 0.48;
    const cy = Math.round(mix(H * 0.5, ly, end));
    if (cy !== mY) { canvas.style.transform = `translate3d(0,${cy - mS / 2}px,0)`; mY = cy; }
    // behind the text the globe is a soft blur, so it never competes with the words; it comes into focus for the mark
    const blur = Math.round(MINI_BLUR * (1 - end) * 4) / 4;
    if (blur !== mBlur) { canvas.style.filter = blur > 0 ? `blur(${blur}px)` : ''; mBlur = blur; }
    gl.uniform2f(U.uRes, canvas.width, canvas.height);
    gl.uniform1f(U.uDpr, dpr);
    gl.uniform2f(U.uC, mS / 2, mS / 2);
    gl.uniform1f(U.uR, mR * mix(0.88, 1, end));
    gl.uniform1f(U.uYaw, 1.2 + spin);
    gl.uniform1f(U.uTilt, 22 * DEG);
    gl.uniform1f(U.uRoll, mix(-8, 0, end) * DEG);
    gl.uniform1f(U.uDim, mix(0.34, 1, end));
    gl.uniform1f(U.uGrid, mix(0.75, 1, end));
    gl.uniform1f(U.uGlow, mix(0.5, 1, end));
    gl.uniform2f(U.uO, -9999, -9999);
    gl.uniform2f(U.uAB, 1, 1);
    gl.uniform1f(U.uOTilt, 0);
    gl.uniform1f(U.uOrbitI, 0);
    gl.uniform1f(U.uStarY, 0);
    gl.uniform1f(U.uStarCell, 200);
    gl.uniform1f(U.uStarI, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    marks(fp, end, markIn, still);
  }
  /* The spin works like a desk globe: the scroll gives it a push. The faster the page moves, the faster the globe
     turns (down one way, up the other); when the page stops it keeps turning a little on its own momentum and comes
     to rest. A still page draws nothing at all. */
  const SPIN_K = 0.0012;     // radians of turn per pixel of scroll while the page moves (momentum adds a little after)
  const SPIN_MAX = 0.008;    // the fastest it ever turns, in radians a millisecond
  let vel = 0, pY = scrollY;
  function stepSpin(dt){
    const y = scrollY, dy = y - pY; pY = y;
    const want = clamp((dy / Math.max(dt, 1)) * SPIN_K, -SPIN_MAX, SPIN_MAX);
    // it catches the push quickly, and lets go slowly: that slow letting go is the momentum
    const grab = want !== 0 && (Math.sign(want) !== Math.sign(vel) || Math.abs(want) > Math.abs(vel));
    vel += (want - vel) * (1 - Math.pow(1 - (grab ? 0.3 : 0.022), dt / 16.667));
    if (want === 0 && Math.abs(vel) < 3e-6) vel = 0;
    spin += vel * dt;
    return vel !== 0;
  }

  // the phone: draws only while the globe turns or the page has moved
  let mRaf = null, mLast = 0, mDirty = false;
  function miniFrame(now){
    mRaf = null;
    if (!mini || document.hidden) { mLast = 0; return; }
    const dt = mLast ? Math.min(64, now - mLast) : 16.667; mLast = now;
    let turning = false;
    if (reduceQuery.matches) pY = scrollY; else turning = stepSpin(dt);
    if (turning || mDirty) { mDirty = false; drawMini(); }
    if (turning) mRaf = requestAnimationFrame(miniFrame); else mLast = 0;
  }
  // the computer: the same, plus the heavy follow that carries the stars and the finale with the scroll
  let dRaf = null, dirty = false;
  function deskFrame(now){
    dRaf = null;
    if (mini || document.hidden) { last = 0; return; }
    const still = reduceQuery.matches;
    const dt = last ? Math.min(64, now - last) : 16.667; last = now;
    const target = progress();
    let moved = false;
    if (still) { moved = shown !== target; shown = target; pY = scrollY; }
    else {
      if (shown !== target) {
        // heavy and unhurried: a slow follow (0.05 a frame at 60fps) and a speed limit, so a fast spin of the wheel never jumps
        const k = 1 - Math.pow(1 - 0.05, dt / 16.667), cap = 0.0035 * dt / 16.667;
        shown += clamp((target - shown) * k, -cap, cap);
        if (Math.abs(target - shown) < 0.0002) shown = target;
        moved = true;
      }
      if (stepSpin(dt)) moved = true;
    }
    if (moved || dirty) { dirty = false; draw(shown); }
    if (moved) dRaf = requestAnimationFrame(deskFrame); else last = 0;
  }
  function loop(){
    if (document.hidden) return;
    if (mini) { if (mRaf === null) mRaf = requestAnimationFrame(miniFrame); }
    else if (dRaf === null) dRaf = requestAnimationFrame(deskFrame);
  }
  const onVis = () => { if (!document.hidden) loop(); };
  document.addEventListener('visibilitychange', onVis);

  function draw(p){
    if (mini) { drawMini(); return; }
    const still = reduceQuery.matches;
    // the finale: a long stage with a sticky screen. The planet leaves its place for the middle, grows and brightens
    // over the first 60% of it on an ease-in-out curve, and the mark rises last
    const fr = finale ? finale.getBoundingClientRect() : null;
    const fp = fr && fr.height ? clamp((H - fr.top) / fr.height, 0, 1) : 0;   // no finale on the page: it keeps its place
    const end = still ? 0 : easeIO(clamp(fp / 0.6, 0, 1));
    const markIn = easeIO(clamp((fp - 0.55) / 0.3, 0, 1));
    // through the page it holds one place, the right side the first screen leaves for it, and only turns
    const yaw = 1.2 + spin;
    const tilt = mix(18, 24, end) * DEG;
    const roll = mix(10, 0, end) * DEG;
    const onX = narrow ? W * 0.5 : W * 0.5 + W * 0.31 * Math.cos(-7 * DEG);
    const onY = narrow ? H * 0.6 : H * 0.5 + W * 0.31 * Math.sin(-7 * DEG);
    const R0 = narrow ? Math.min(W * 0.3, H * 0.2) : Math.min(W * 0.2, H * 0.3);
    const R1 = narrow ? Math.min(W * 0.36, H * 0.26) : Math.min(W * 0.27, H * 0.34);
    const R = mix(R0, R1, end);
    const lr = logo ? logo.getBoundingClientRect() : null;
    const ly = lr && lr.height ? clamp(lr.top + lr.height / 2, H * 0.3, H * 0.62) : H * 0.48;
    const cx = mix(onX, W / 2, end), cy = mix(onY, ly, end);
    // light: quiet through the page so the copy leads, full in the finale
    const dim = mix(narrow ? 0.26 : 0.3, 1, end);
    const y = p * maxScroll();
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
    gl.uniform2f(U.uO, -9999, -9999);                                // no orbit any more
    gl.uniform2f(U.uAB, 1, 1);
    gl.uniform1f(U.uOTilt, 0);
    gl.uniform1f(U.uOrbitI, 0);
    gl.uniform1f(U.uStarY, y * 0.04);                                // a slow parallax, far behind
    gl.uniform1f(U.uStarCell, narrow ? 150 : 110);                   // fewer stars on a phone
    gl.uniform1f(U.uStarI, mix(0.55, 0.85, end));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    // the veil that keeps the text column readable lifts for the finale
    marks(fp, end, markIn, still);
  }
  function need(){
    if (mini) mDirty = true; else dirty = true;                               // the next frame picks the scroll up
    loop();
  }
  const onScroll = () => need();
  let rsT = null;
  const onResize = () => { clearTimeout(rsT); rsT = setTimeout(layout, 120); };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onResize);
  const onReduce = () => { shown = progress(); draw(shown); loop(); };
  reduceQuery.addEventListener('change', onReduce);
  layout();
  canvas.classList.add('on');
  return {
    refresh: need,
    // the page jumped (a link on a touch screen): take the new place as the starting point, so it gives no spin
    jumped(){ pY = scrollY; vel = 0; shown = progress(); need(); },
    stop(){
      removeEventListener('scroll', onScroll); removeEventListener('resize', onResize);
      reduceQuery.removeEventListener('change', onReduce); document.removeEventListener('visibilitychange', onVis);
      if (dRaf) cancelAnimationFrame(dRaf); if (mRaf) cancelAnimationFrame(mRaf); dRaf = mRaf = null;
    }
  };
}
