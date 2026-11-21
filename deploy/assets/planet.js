/* The planet behind the page.
   A holographic wireframe globe: a cyan grid of latitudes and longitudes with bright nodes where they cross,
   coastlines traced in glowing gold, the far side seen faintly through the near one, a blue rim and an ember
   atmosphere on the limb. One WebGL shader draws it all, no library.
   It moves only with the scroll: page progress turns it, with a short, soft settle, and then it stands still.
   No frame is drawn while nothing moves. Near the end of the page the SHERIKKON consulting mark rises in the same light. */

const VS = 'attribute vec2 aP;void main(){gl_Position=vec4(aP,0.0,1.0);}';
const FS = `precision highp float;
uniform vec2 uRes; uniform float uDpr; uniform vec2 uC; uniform float uR;
uniform float uYaw; uniform float uTilt; uniform float uDim; uniform float uHasTex;
uniform sampler2D uTex;
const float PI = 3.14159265;
vec3 rotX(vec3 p, float a){ float c = cos(a), s = sin(a); return vec3(p.x, c * p.y - s * p.z, s * p.y + c * p.z); }
vec3 rotY(vec3 p, float a){ float c = cos(a), s = sin(a); return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z); }
// the globe's own markings at a point of the unit sphere (view space)
vec3 surface(vec3 n, float px){
  vec3 q = rotY(rotX(n, uTilt), uYaw);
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
  vec3 col = cyan * grid * 0.5 + ice * node * 0.95;
  col += gold * t.r * 1.3 + ember * t.g * 0.85;
  col += vec3(0.015, 0.03, 0.05) * t.b;                           // the faintest hint of land
  return col;
}
void main(){
  vec2 frag = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr;
  vec2 d = (frag - uC) / uR; d.y = -d.y;
  float r2 = dot(d, d), rr = sqrt(r2);
  float px = 1.0 / uR;                                             // one screen pixel, in sphere radii
  vec3 col = vec3(0.0);
  if (r2 < 1.0) {
    float z = sqrt(1.0 - r2);
    float pxs = px / max(z, 0.12);                                // lines stay a pixel wide even near the limb
    col += surface(vec3(d, z), pxs);                               // the near side
    col += surface(vec3(d, -z), pxs) * 0.2;                        // the far side, through the glass
    float edge = 1.0 - z;
    col += vec3(0.25, 0.60, 1.00) * pow(edge, 2.4) * 0.6;          // the blue rim
    col += vec3(1.00, 0.45, 0.12) * pow(edge, 5.0) * (0.45 + 0.4 * clamp(-d.x * 0.8 + 0.3, 0.0, 1.0)); // embers on the limb
    col *= 1.0 - smoothstep(1.0 - px * 1.5, 1.0, rr);              // a clean, antialiased edge
  }
  // atmosphere beyond the limb: warm on the left, cool on the right
  float out1 = max(rr - 1.0, 0.0);
  float halo = exp(-out1 * 10.0) * smoothstep(1.0 - px * 2.0, 1.0, rr);
  col += (vec3(1.0, 0.42, 0.12) * (0.30 + 0.45 * clamp(-d.x, 0.0, 1.0)) + vec3(0.20, 0.50, 1.00) * 0.16) * halo;
  col *= uDim;
  gl_FragColor = vec4(vec3(5.0, 7.0, 11.0) / 255.0 + col, 1.0);
}`;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (p, a, b) => { const t = clamp((p - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

export function start({ canvas, logo, reduceQuery, narrowQuery, lite }){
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
  ['uRes', 'uDpr', 'uC', 'uR', 'uYaw', 'uTilt', 'uDim', 'uHasTex', 'uTex'].forEach(n => { U[n] = gl.getUniformLocation(prog, n); });
  gl.uniform1i(U.uTex, 0);
  gl.uniform1f(U.uHasTex, 0);

  // the coastlines arrive as one small texture; the grid draws before it lands
  const tex = gl.createTexture();
  const img = new Image();
  img.decoding = 'async';
  img.onload = () => {
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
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

  // page progress, 0 at the top and 1 at the bottom
  const progress = () => { const max = document.documentElement.scrollHeight - innerHeight; return max > 0 ? clamp(scrollY / max, 0, 1) : 0; };
  let shown = progress(), raf = null, last = 0, logoOp = -1;
  function draw(p){
    const still = reduceQuery.matches;
    const q = still ? 0.3 : p;                                     // reduced motion: one still view of the planet
    const end = still ? 0 : smooth(q, 0.8, 0.97);                  // the last stretch: the planet steps back for the mark
    const swell = 1 + (narrow ? 0.06 : 0.1) * Math.sin(q * Math.PI);  // it comes a little closer mid-page, a fly-by
    let cx, cy, R;
    if (narrow) { cx = W * 0.5; cy = H * mix(0.4, 0.46, end); R = Math.min(W * 0.44, H * 0.3) * swell * mix(1, 0.86, end); }
    else { cx = W * mix(0.7, 0.5, end); cy = H * mix(0.53, 0.47, end); R = Math.min(W * 0.27, H * 0.39) * swell * mix(1, 0.86, end); }
    gl.uniform2f(U.uRes, canvas.width, canvas.height);
    gl.uniform1f(U.uDpr, dpr);
    gl.uniform2f(U.uC, cx, cy);
    gl.uniform1f(U.uR, R);
    gl.uniform1f(U.uYaw, 1.2 + q * Math.PI * 2 * 1.15);
    gl.uniform1f(U.uTilt, 0.38 + 0.1 * Math.sin(q * Math.PI * 2));
    gl.uniform1f(U.uDim, (narrow ? 0.48 : 0.74) * mix(1, 0.6, end));   // on a phone the text sits on top of it: quieter
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    // the mark: in from 80% of the page, fully lit by 96%; back out on the way up
    const o = smooth(p, 0.8, 0.96);
    if (logo && Math.abs(o - logoOp) > 0.004) {
      logo.style.opacity = o.toFixed(3);
      logo.style.transform = still ? 'translate(-50%,-50%)' : `translate(-50%,-50%) scale(${(0.94 + 0.06 * o).toFixed(4)})`;
      logo.style.visibility = o > 0.002 ? 'visible' : 'hidden';
      logoOp = o;
    }
  }
  // the scroll sets a target; the planet eases to it and stops: no frame runs while the page is still
  function frame(now){
    raf = null;
    const dt = Math.min(64, now - (last || now)); last = now;
    const target = progress();
    shown += (target - shown) * (1 - Math.pow(1 - 0.2, dt / 16.667));
    if (Math.abs(target - shown) < 0.0002) shown = target;
    draw(shown);
    if (shown !== target) raf = requestAnimationFrame(frame); else last = 0;
  }
  function need(){
    if (reduceQuery.matches) { shown = progress(); draw(shown); return; }   // only the mark follows, instantly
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
