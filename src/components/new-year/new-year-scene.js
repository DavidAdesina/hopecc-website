// src/components/new-year/new-year-scene.js — Hope Community Church
// ─────────────────────────────────────────────────────────────────────────
// The moving picture behind the New Year countdown: the year standing in a
// sea of clouds, and the dawn that breaks behind it at midnight. It is only a
// picture — every word on the page is ordinary text on top of it. If anything
// here can't run (an old phone, no graphics chip, the cloud image didn't
// load), it steps aside, the section gets the class "is-flat", and
// new-year.css shows a simpler still version instead.
//
// Drawn with WebGL (the phone's graphics chip), in four layers, back to front:
//   sky → wings of light → the year and the clouds → stars and sparks
// The clouds are one still image (cloud-sea.webp). It isn't a normal photo:
// its red channel is "sunlight", green is "sky light" and blue is "how solid
// the cloud is", so the same picture can be lit as night, dawn or anything
// between, and gently flown over.
//
// The numerals are drawn from the shapes in DIGITS below, in the style of the
// church's HOPE logo (heavy letters with a line running inside them), so any
// year works — nothing needs redrawing for the next one.
// ─────────────────────────────────────────────────────────────────────────
(function () {
  var ny = window.hopeNewYear;
  var section = document.querySelector('.ny-scene');
  if (!ny || !section) return;

  var canvas = section.querySelector('.ny-canvas');
  var titleBox = section.querySelector('.ny-title');
  var yearBox = section.querySelector('.ny-year');
  var clockBox = section.querySelector('.ny-clock');
  var prayerBox = section.querySelector('.ny-prayer');
  var reduce = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : { matches: false };

  // EDIT: new year scene — how much detail to draw. PIXELS is the most the
  // picture is ever drawn at (it's then stretched to fit); slower devices are
  // stepped down from there by themselves.
  var PIXELS = 1900000;

  // ── The numerals ────────────────────────────────────────────────────────
  // Each digit is one or more pen strokes on a grid 100 units tall.
  // [x, y] is a straight line to that point; [cx, cy, r, from, to] is an arc
  // (angles in degrees, clockwise from 3 o'clock).
  var PEN = 26; // thickness of the strokes
  // prettier-ignore
  var DIGITS = {
    0: [102, [[51, 50, 38, -90, 270]]],
    1: [50, [[2, 25], [34, 8], [34, 102]]],
    2: [84, [[42, 37, 24.5, 196, 412], [15, 87], [86, 87]]],
    3: [80, [[38, 33, 20.5, 205, 450]], [[38, 65, 22.5, 270, 515]]],
    4: [92, [[62, 102], [62, 6], [12, 71], [92, 71]]],
    5: [82, [[76, 13], [22, 13], [19, 50]], [[39, 62, 25.5, 222, 508]]],
    6: [88, [[62, -4], [23, 47]], [[44, 62, 25.5, 0, 360]]],
    7: [82, [[2, 13], [70, 13], [26, 108]]],
    8: [84, [[42, 31, 19, 0, 360]], [[42, 64, 23.5, 0, 360]]],
    9: [88, [[26, 104], [65, 53]], [[44, 38, 25.5, 0, 360]]],
  };
  var GAP = 9;
  var MARGIN = 62; // room around the numerals for their glow

  // Turns the strokes into lists of points, laid out in a row.
  function layOutYear(text) {
    var strokes = [];
    var x = 0;
    for (var i = 0; i < text.length; i++) {
      var digit = DIGITS[text.charAt(i)];
      if (!digit) continue;
      for (var j = 1; j < digit.length; j++) {
        var points = [];
        digit[j].forEach(function (part) {
          if (part.length === 2) {
            points.push([x + part[0], part[1]]);
            return;
          }
          var steps = Math.ceil(Math.abs(part[4] - part[3]) / 4);
          for (var s = 0; s <= steps; s++) {
            var a = ((part[3] + ((part[4] - part[3]) * s) / steps) * Math.PI) / 180;
            points.push([x + part[0] + part[2] * Math.cos(a), part[1] + part[2] * Math.sin(a)]);
          }
        });
        strokes.push(points);
      }
      x += digit[0] + GAP;
    }
    return { strokes: strokes, width: x - GAP };
  }

  // Walks every stroke in even steps: calls fn(x, y, howFarAlong 0..1).
  function walk(year, step, fn) {
    var total = 0;
    var pass = function (visit) {
      year.strokes.forEach(function (pts) {
        for (var i = 1; i < pts.length; i++) {
          visit(
            pts[i - 1],
            pts[i],
            Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]),
          );
        }
      });
    };
    pass(function (a, b, len) {
      total += len;
    });
    var done = 0;
    pass(function (a, b, len) {
      for (var d = 0; d < len; d += step) {
        var k = d / len;
        fn(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, (done + d) / total);
      }
      done += len;
    });
  }

  function tracePath(ctx, points, dx) {
    ctx.beginPath();
    points.forEach(function (p, i) {
      if (i) ctx.lineTo(p[0] + dx, p[1]);
      else ctx.moveTo(p[0] + dx, p[1]);
    });
    if (isLoop(points)) ctx.closePath();
  }

  function isLoop(points) {
    var first = points[0];
    var last = points[points.length - 1];
    return points.length > 2 && Math.abs(first[0] - last[0]) + Math.abs(first[1] - last[1]) < 0.01;
  }

  // The same numerals as a plain drawing, for the still version. It waits in
  // the page, hidden, in case it's needed.
  function addStillYear() {
    var path = year.strokes
      .map(function (points) {
        var at = points.map(function (p) {
          return p[0].toFixed(1) + ' ' + p[1].toFixed(1);
        });
        return 'M' + at.join('L') + (isLoop(points) ? 'Z' : '');
      })
      .join('');
    yearBox.insertAdjacentHTML(
      'afterbegin',
      '<svg viewBox="0 0 ' +
        year.width +
        ' 100" aria-hidden="true">' +
        '<path d="' +
        path +
        '"/><path class="ny-thread" d="' +
        path +
        '"/></svg>',
    );
  }

  // Two small pictures of the numerals for the graphics chip to use.
  //   sharp: red = the shape, green = the line inside it, blue = how far along
  //   soft:  red = slightly blurred, green = very blurred, blue = the line's glow
  function drawYear(year, height) {
    var scale = height / (100 + MARGIN * 2);
    var w = Math.round((year.width + MARGIN * 2) * scale);
    var make = function () {
      var c = document.createElement('canvas');
      c.width = w;
      c.height = height;
      var ctx = c.getContext('2d');
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, w, height);
      ctx.setTransform(scale, 0, 0, scale, MARGIN * scale, MARGIN * scale);
      ctx.lineJoin = 'miter';
      ctx.miterLimit = 6;
      return ctx;
    };
    var sharp = make();
    sharp.save();
    // flat tops and feet, as in the logo
    sharp.beginPath();
    sharp.rect(-MARGIN, 0, year.width + MARGIN * 2, 100);
    sharp.clip();
    var along = make();
    along.lineCap = 'round';
    var previous = null;
    walk(year, 1.5, function (x, y, k) {
      if (previous && Math.abs(previous[0] - x) + Math.abs(previous[1] - y) < 5) {
        along.strokeStyle = 'rgb(0,0,' + Math.round(k * 255) + ')';
        along.lineWidth = 12;
        along.beginPath();
        along.moveTo(previous[0], previous[1]);
        along.lineTo(x, y);
        along.stroke();
      }
      previous = [x, y];
    });
    [
      ['#f00', PEN],
      ['#0f0', 4.2],
    ].forEach(function (pen) {
      sharp.strokeStyle = pen[0];
      sharp.lineWidth = pen[1];
      year.strokes.forEach(function (points) {
        // drawn as "keep the brightest" so crossing strokes don't add up
        sharp.globalCompositeOperation = 'lighten';
        tracePath(sharp, points, 0);
        sharp.stroke();
      });
    });
    sharp.setTransform(1, 0, 0, 1, 0, 0);
    sharp.globalCompositeOperation = 'lighter';
    sharp.drawImage(along.canvas, 0, 0);
    sharp.restore();

    var soft = make();
    var away = year.width + MARGIN * 4; // draw off to one side, keep only the blur
    [
      ['#f00', PEN, 9],
      ['#0f0', PEN, 62],
      ['#00f', 5, 20],
    ].forEach(function (pen) {
      var layer = make();
      layer.strokeStyle = '#fff';
      layer.lineWidth = pen[1];
      layer.shadowColor = pen[0];
      layer.shadowBlur = pen[2] * scale;
      layer.shadowOffsetX = away * scale;
      year.strokes.forEach(function (points) {
        layer.globalCompositeOperation = 'lighten';
        tracePath(layer, points, -away);
        layer.stroke();
      });
      soft.save();
      soft.setTransform(1, 0, 0, 1, 0, 0);
      soft.globalCompositeOperation = 'lighter';
      soft.drawImage(layer.canvas, 0, 0);
      soft.restore();
    });
    return { sharp: sharp.canvas, soft: soft.canvas };
  }

  // ── The shaders (small programs that run on the graphics chip) ──────────
  var SHARED = [
    'precision highp float;',
    'uniform vec2 uSize, uSun;', // the picture's size and the sun's place, in CSS pixels
    'uniform vec3 uYear;', // the numerals: centre, foot, height
    'uniform vec4 uBox;',
    'uniform float uDpr, uHz, uT, uDawn, uLight, uFlash, uRise;',
    'uniform sampler2D uSharp, uSoft, uSea;',
    'vec2 here(){ vec2 p = gl_FragCoord.xy / uDpr; return vec2(p.x, uSize.y - p.y); }',
    // not pow(x, 2.): with a negative x that gives nonsense on some phones
    'float sq(float x){ return x * x; }',
    'vec3 film(vec3 c){ return pow(1. - exp(-max(c, 0.) * 1.6), vec3(.4545)); }',
    'float grain(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }',
    'float wave(float x){ float i = floor(x), f = x - i; f = f * f * (3. - 2. * f);',
    '  return mix(fract(sin(i * 127.1) * 43758.5453), fract(sin((i + 1.) * 127.1) * 43758.5453), f); }',
    'float foot(){ return uYear.y + (1. - uRise) * uYear.z; }',
    'vec2 onYear(vec2 p){ return (vec2(p.x - uYear.x, p.y - foot()) * 100. / uYear.z - uBox.xy) * uBox.zw; }',
    // the blurred numerals, faded out before the edge of their little picture
    'vec3 softly(vec2 u){ vec2 e = abs(u - .5) * 2.; vec3 s = texture2D(uSoft, u).rgb;',
    '  return s * (1. - smoothstep(.70, .98, e.x)) * (1. - smoothstep(.55, .96, e.y)); }',
    // how much sunlight gets past the numerals to this spot: the shafts of light
    'float past(vec2 p){',
    '  float f = foot(), from = p.y > f ? (p.y - f) / max(p.y - uSun.y, 1.) : 0., s = 0., j = grain(gl_FragCoord.xy);',
    '  for (int i = 0; i < 12; i++) s += softly(onYear(mix(p, uSun, mix(min(from, .98), 1., (float(i) + j) / 12.)))).r;',
    '  return exp(-s * .20);',
    '}',
  ].join('\n');

  var FLAT = 'attribute vec2 aAt; void main(){ gl_Position = vec4(aAt, 0., 1.); }';

  var SKY = [
    'void main(){',
    '  vec2 p = here(); float v = clamp(p.y / uHz, 0., 1.);',
    '  vec3 night = mix(vec3(.0011, .0039, .0140), vec3(.0080, .0250, .0700), pow(v, 2.2));',
    '  vec3 day = mix(vec3(.0085, .0370, .1250), vec3(.0600, .1750, .3900), smoothstep(0., .8, v));',
    '  day = mix(day, vec3(.56, .32, .25), smoothstep(.50, 1.04, v) * .66);',
    '  vec3 c = mix(night, day, uDawn);',
    '  vec2 q = (p - uSun) / uYear.z; float r = length(q);',
    // before midnight: an ember lying along the horizon
    '  float band = exp(-abs(p.y - uHz) / (uYear.z * .30)) * exp(-q.x * q.x * .17);',
    '  float halo = exp(-abs(p.y - uHz) / (uYear.z * .85)) * exp(-q.x * q.x * .12);',
    '  c += (vec3(1., .48, .15) * band * .58 + vec3(.30, .25, .36) * halo * .10) * uLight * (1. - uDawn);',
    // after midnight: the sun behind the year, and its rays
    '  if (uDawn > .004) {',
    '    float a = atan(q.x, -q.y);',
    '    float ray = .60 * wave(a * 5. + uT * .05 + 40.) + .40 * wave(a * 13. - uT * .08 + 90.);',
    '    ray = smoothstep(.36, .92, ray);',
    '    float sun = exp(-r * 1.5) * .30 + exp(-r * .62) * .15 + ray * exp(-r * .60) * .52;',
    '    c += vec3(1., .72, .38) * sun * uDawn * mix(.25, 1., past(p));',
    '  }',
    '  c += vec3(1., .66, .28) * uFlash * exp(-r * .52);',
    '  gl_FragColor = vec4(film(c) + (grain(gl_FragCoord.xy + fract(uT)) - .5) / 160., 1.);',
    '}',
  ].join('\n');

  var FRONT = [
    'uniform float uFill, uRun, uIgnite, uWave, uCrest, uSeaW, uPulse, uWords; uniform vec2 uTip; uniform vec4 uGreet;',
    'void main(){',
    '  vec2 p = here(), u = onYear(p);',
    '  vec3 m = texture2D(uSharp, u).rgb, s = softly(u);',
    '  vec2 g = u / uBox.zw + uBox.xy;',
    '  float r = length(p - uSun) / uYear.z;',
    '  float up = clamp((foot() - p.y) / uYear.z, 0., 1.);', // 0 at the feet, 1 at the top
    // asleep: dark against the glow, with a thread of light running through it
    '  vec3 dark = mix(vec3(.0100, .0230, .0560), vec3(.0042, .0118, .0330), up);',
    '  float rim = 1. - smoothstep(.52, .84, s.r);',
    '  dark += rim * (vec3(1., .50, .16) * uLight * mix(.85, .16, up) + vec3(.040, .075, .150) * smoothstep(.2, 1., up));',
    '  float on = 1. - smoothstep(uFill - .010, uFill + .010, m.b);',
    '  float tip = exp(-length(g - uTip) * .30) * step(uFill, .99);', // the point of light writing the year
    '  float beat = exp(-sq((m.b - uRun) * 10.));',
    '  vec3 thread = mix(vec3(.022, .052, .115), vec3(1.25, .78, .32) * (1. + uPulse), on);',
    '  thread += vec3(1.5, 1.15, .68) * (tip * 1.6 + beat * on * 1.1);',
    '  dark = mix(dark, thread, m.g);',
    // awake: blazing, with the line now dark inside it, as in the church logo
    '  float ig = smoothstep(0., .45, uIgnite * 3.1 - r);',
    '  vec3 bright = mix(vec3(1.05, .62, .22), vec3(2.6, 2.25, 1.65), smoothstep(-.10, .55, up));',
    '  bright = mix(bright, vec3(.30, .150, .035), m.g * .92);',
    '  float shadow = s.r * (1. - m.r) * ig * .50;',
    '  float a = m.r;',
    '  vec3 c = film(mix(dark, bright, ig)) * a + vec3(.62, .42, .22) * shadow;',
    '  a = a + shadow;',
    '  float written = 1. - smoothstep(uTip.x - 8., uTip.x + 14., g.x);',
    '  vec3 bloom = vec3(1., .60, .22) * (s.b * s.b * written * (.85 + uPulse) + s.g * s.g * uPulse * uFill * .30) * (1. - ig);',
    '  bloom += vec3(1., .70, .36) * exp(-length(g - uTip) * .11) * step(uFill, .99) * (1. - ig) * (.55 + uPulse * .5);',
    '  bloom += vec3(1., .74, .38) * s.g * s.g * ig * .30;',
    '  c += film(bloom) * (1. - a);',
    // the clouds, gliding toward us: two copies of the same picture, each
    // drifting and starting again while the other covers for it
    '  vec2 w = vec2((p.x - uYear.x) / uSeaW + .5, (p.y - uHz) / uSeaW * 2. + .17);',
    '  float d = max(0., w.y - .17);', // 0 at the horizon, growing toward us
    '  vec2 flow = vec2((w.x - .5) * d, d * d) * .30;',
    '  float f1 = fract(uT / 26.), f2 = fract(uT / 26. + .5);',
    '  vec3 sea = mix(texture2D(uSea, w - flow * (f1 - .5)).rgb, texture2D(uSea, w - flow * (f2 - .5)).rgb, abs(1. - 2. * f1));',
    '  float sunlit = pow(sea.r, 2.2), sky = pow(sea.g, 2.2), solid = w.y < 0. ? 0. : sea.b;',
    '  float across = exp(-sq((p.x - uSun.x) / (uSize.x * .42 + uYear.z * .9)));',
    '  vec3 night = vec3(.0092, .0262, .0700) * sky + vec3(1., .52, .18) * sunlit * uLight * exp(-d * 7.5) * across * 1.15;',
    '  vec3 day = vec3(.0230, .0700, .1750) * sky * mix(1.25, .46, smoothstep(.0, .36, d));',
    '  if (uWave > .001) {',
    '    float shade = mix(1., past(p), smoothstep(.0, .05, d));',
    '    day += vec3(1., .66, .34) * sunlit * 1.75 * exp(-d * 5.2) * mix(.30, 1., across) * shade;',
    '    day += vec3(.80, .30, .22) * sky * exp(-d * 6.5) * .17;',
    '  }',
    '  float reach = smoothstep(0., .30, uWave * 1.2 - d);',
    '  vec3 cloud = mix(night, day, reach);',
    '  cloud += vec3(1., .74, .40) * sunlit * uCrest * exp(-sq((uWave * 1.2 - d - .16) * 7.));',
    '  vec3 haze = mix(vec3(.0100, .0290, .0760) + vec3(1., .50, .18) * uLight * .20 * across, vec3(.95, .60, .38), uDawn);',
    '  cloud = mix(cloud, haze, exp(-d * 26.) * .50);',
    '  cloud += vec3(1., .80, .5) * uFlash * sunlit * .8;',
    // calmer, darker cloud behind the words, so they're always easy to read
    '  float calm = smoothstep(uWords - 74., uWords + 8., p.y) * exp(-sq(sq((p.x - uYear.x) / min(uSize.x * .56, 460.))));',
    '  cloud = mix(cloud, vec3(.0095, .0270, .0720) * (.30 + .75 * sky), calm * mix(.50, .80, uDawn));',
    '  c = mix(c, film(cloud), solid); a = mix(a, 1., solid);',
    // and a deeper sky behind the greeting
    '  vec2 near = (p - uGreet.xy) / (uGreet.zw * 1.2 + vec2(34., 20.));',
    '  float hush = exp(-sq(sq(near.x)) - sq(sq(near.y))) * uDawn * .36 * (1. - a);',
    '  c += vec3(.060, .150, .310) * hush; a += hush;',
    // settle into the exact navy of the page below, so there's no seam
    '  float end = smoothstep(uSize.y * .62, uSize.y - 2., p.y);',
    '  c = mix(c, vec3(.0510, .1216, .2353), end); a = mix(a, 1., end);',
    '  gl_FragColor = vec4(c + (grain(gl_FragCoord.xy + fract(uT) * 7.) - .5) / 160. * a, a);',
    '}',
  ].join('\n');

  // Wings of light: each feather is a ribbon hung from a curved arm. uOpen
  // swings them from folded to spread.
  var WING_V = [
    'precision highp float;',
    'attribute vec4 aFeather;', // along the arm, along the feather, across it, which row
    'attribute vec2 aSide;', // left or right wing, a random number
    'uniform vec2 uSize; uniform vec4 uWing; uniform float uOpen, uT;',
    'varying vec3 vAt; varying float vLuck;',
    'void main(){',
    '  float s = aFeather.x, v = aFeather.y, row = aFeather.w;',
    '  float o = smoothstep(s * .30, s * .30 + .70, uOpen);',
    '  vec2 a = vec2(.02, .02), b = mix(vec2(.03, .30), vec2(.05, .56), o), c = mix(vec2(.09, .46), vec2(.30, 1.02), o), d = mix(vec2(.14, .26), vec2(.74, .90), o);',
    '  float k = 1. - s; vec2 arm = k * k * k * a + 3. * k * k * s * b + 3. * k * s * s * c + s * s * s * d;',
    '  float turn = mix(-1.50, mix(-1.30, .02, pow(s, 1.3)), o) + sin(uT * .50 - s * 2.6) * .022 * (.4 + s) + (aSide.y - .5) * .05;',
    '  float len = mix(.40, .62, s) * (row < .5 ? 1. : row < 1.5 ? .60 : .34) * mix(.6, 1., o) * (.94 + aSide.y * .12);',
    '  float bend = mix(.10, -.62, s) * o;',
    '  float at = turn + bend * v;',
    '  vec2 p = arm + len * v * vec2(cos(turn + bend * v * .5), sin(turn + bend * v * .5));',
    '  p += vec2(-sin(at), cos(at)) * aFeather.z * (row < .5 ? .074 : .064) * pow(sin(3.1416 * pow(.05 + v * .92, .66)), .75);',
    '  vec2 px = vec2(uWing.x + aSide.x * p.x * uWing.z, uWing.y - p.y * uWing.w);',
    '  vAt = vec3(v, aFeather.z, s); vLuck = aSide.y + row * .13;',
    '  gl_Position = vec4(px.x / uSize.x * 2. - 1., 1. - px.y / uSize.y * 2., 0., 1.);',
    '}',
  ].join('\n');
  var WING_F = [
    'precision highp float;',
    'uniform float uGlow, uT; varying vec3 vAt; varying float vLuck;',
    'void main(){',
    '  float v = vAt.x, side = abs(vAt.y), e = 1. - side;',
    '  float vane = smoothstep(0., .22, e) * (.42 + .58 * side) * (.86 + .14 * sin(v * 80. - side * 15.));',
    '  float quill = exp(-side * side * 160.);',
    '  float fade = smoothstep(0., .14, v) * sqrt(max(0., 1. - v));',
    '  float shimmer = .82 + .18 * sin(uT * .9 + vLuck * 40. - v * 4.);',
    '  float light = (vane * .105 + quill * .13) * fade * shimmer * uGlow * mix(.10, 1., smoothstep(.10, .62, vAt.z));',
    '  gl_FragColor = vec4(mix(vec3(1., .86, .60), vec3(.86, .93, 1.), v * .85) * light, 0.);',
    '}',
  ].join('\n');

  // Stars, drifting motes, and the sparks thrown off at midnight.
  var DOT_V = [
    'precision highp float;',
    'attribute vec4 aLuck; attribute vec3 aFrom;', // random numbers; kind of dot, and where a spark starts
    'uniform vec2 uSize, uSun; uniform vec3 uYear; uniform float uDpr, uHz, uT, uDawn, uLight, uSince;',
    'varying vec4 vTint;',
    'void main(){',
    '  vec2 p; float size, a; vec3 c = vec3(1., .84, .54);',
    '  if (aFrom.x < .5) {', // a star
    '    p = vec2(aLuck.x * uSize.x, pow(aLuck.y, 1.35) * uHz * .97);',
    '    size = 1.2 + 2.6 * aLuck.z * aLuck.z * aLuck.z;',
    '    a = (.30 + .70 * aLuck.w) * (.62 + .38 * sin(uT * (.5 + aLuck.z * 1.7) + aLuck.w * 40.)) * (1. - uDawn) * (1. - .8 * smoothstep(.70, 1., p.y / uHz));',
    '    c = mix(vec3(.78, .88, 1.), vec3(1., .93, .80), aLuck.w);',
    '  } else if (aFrom.x < 1.5) {', // a mote rising from the clouds
    '    float life = fract(aLuck.x + uT * (.016 + .020 * aLuck.y));',
    '    p = vec2(aLuck.z * uSize.x + sin(uT * .28 + aLuck.w * 30.) * 16., mix(uHz + uSize.y * .34, uHz * .05, life));',
    '    size = 2.2 + 3.4 * aLuck.y;',
    '    a = smoothstep(0., .22, life) * (1. - smoothstep(.5, 1., life)) * (.35 + .65 * sin(uT * (.7 + aLuck.y) + aLuck.w * 50.)) * mix(.34 * uLight + .10, .75, uDawn);',
    '  } else {', // a spark
    '    float e = uSince - aLuck.x * .55;',
    '    vec2 o = vec2(uYear.x, uYear.y) + aFrom.yz * uYear.z;',
    '    vec2 v = normalize(o - uSun + vec2(.01) + (aLuck.zw - .5) * uYear.z * .9) * uYear.z * (.7 + 4.6 * aLuck.y * aLuck.y) + vec2(0., -uYear.z * .55);',
    '    float drag = 1.25;',
    '    p = o + v * (1. - exp(-drag * e)) / drag + vec2(sin(e * 1.1 + aLuck.w * 20.) * 9. * smoothstep(1., 4., e), uYear.z * .055 * e * e);',
    '    size = mix(2.4, 5.6, aLuck.z * aLuck.z);',
    '    a = e < 0. ? 0. : smoothstep(0., .10, e) * exp(-max(0., e - .5) * (.28 + .42 * aLuck.w)) * (.55 + .45 * sin(e * (4. + 9. * aLuck.z) + aLuck.w * 60.));',
    '    c = mix(vec3(1., .72, .32), vec3(1., .95, .82), aLuck.w);',
    '  }',
    '  vTint = vec4(c, max(a, 0.));',
    '  gl_PointSize = a > .004 ? size * uDpr * 1.6 : 0.;',
    '  gl_Position = a > .004 ? vec4(p.x / uSize.x * 2. - 1., 1. - p.y / uSize.y * 2., 0., 1.) : vec4(9., 9., 0., 1.);',
    '}',
  ].join('\n');
  var DOT_F = [
    'precision highp float; varying vec4 vTint;',
    'void main(){ float r = length(gl_PointCoord - .5) * 2.; float g = exp(-r * r * 5.) * (1. - smoothstep(.8, 1., r)) + .8 * exp(-r * r * 40.);',
    '  gl_FragColor = vec4(vTint.rgb * vTint.a * g, 0.); }',
  ].join('\n');

  // ── Setting up the graphics chip ────────────────────────────────────────
  var gl = null;
  var parts = null;
  var year = layOutYear(section.getAttribute('data-year') || '');
  var seaImage = null;

  // Hands a pair of shaders to the graphics chip to prepare. That can take a
  // moment, so nothing asks for the result until program() below.
  function prepare(vertex, fragment) {
    var p = gl.createProgram();
    p.shaders = [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ].map(function (piece) {
      var shader = gl.createShader(piece[0]);
      gl.shaderSource(shader, piece[1]);
      gl.compileShader(shader);
      gl.attachShader(p, shader);
      return shader;
    });
    gl.linkProgram(p);
    return p;
  }

  function program(p) {
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      throw new Error(
        'shader: ' + (gl.getProgramInfoLog(p) || p.shaders.map(gl.getShaderInfoLog, gl).join(' ')),
      );
    }
    var places = {};
    return {
      use: function () {
        gl.useProgram(p);
      },
      // set('uName', 1, 2) → a two-part value, and so on; unused names are ignored
      set: function (name) {
        if (!(name in places)) places[name] = gl.getUniformLocation(p, name);
        var v = Array.prototype.slice.call(arguments, 1);
        if (places[name] !== null)
          gl['uniform' + v.length + 'f'](places[name], v[0], v[1], v[2], v[3]);
      },
      picture: function (name, unit) {
        var place = gl.getUniformLocation(p, name);
        if (place !== null) gl.uniform1i(place, unit);
      },
      at: function (name) {
        return gl.getAttribLocation(p, name);
      },
    };
  }

  function buffer(numbers) {
    var b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(numbers), gl.STATIC_DRAW);
    return b;
  }

  function texture(unit, source) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, source);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  }

  // The same "random" numbers every time, so the sky never jumps on a redraw.
  function dice(seed) {
    return function () {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
  }

  function buildParts(prepared) {
    parts = {
      sky: program(prepared[0]),
      front: program(prepared[1]),
      wings: program(prepared[2]),
      dots: program(prepared[3]),
      square: buffer([-1, -1, 3, -1, -1, 3]),
    };

    var pictures = drawYear(
      year,
      window.innerWidth * (window.devicePixelRatio || 1) > 1700 ? 768 : 512,
    );
    texture(0, pictures.sharp);
    texture(1, pictures.soft);
    texture(2, seaImage);

    // feathers: [along the arm, along the feather, across, row] + [side, random]
    var roll = dice(2027);
    var feathers = [];
    var LENGTHS = 9;
    [30, 24, 18].forEach(function (count, row) {
      for (var i = 0; i < count; i++) {
        var s = 0.08 + (0.92 * i) / (count - 1);
        var luck = roll();
        [-1, 1].forEach(function (side) {
          for (var n = 0; n < LENGTHS; n++) {
            var v0 = n / LENGTHS;
            var v1 = (n + 1) / LENGTHS;
            [
              [v0, -1],
              [v1, -1],
              [v0, 1],
              [v0, 1],
              [v1, -1],
              [v1, 1],
            ].forEach(function (c) {
              feathers.push(s, c[0], c[1], row, side, luck);
            });
          }
        });
      }
    });
    parts.feathers = buffer(feathers);
    parts.featherCount = feathers.length / 6;

    // dots: 4 random numbers + [kind, x, y]
    var dots = [];
    var add = function (kind, x, y) {
      dots.push(roll(), roll(), roll(), roll(), kind, x, y);
    };
    var i;
    for (i = 0; i < 170; i++) add(0, 0, 0);
    for (i = 0; i < 70; i++) add(1, 0, 0);
    parts.calmDots = dots.length / 7;
    walk(year, year.width / 230, function (x, y) {
      add(2, (x - year.width / 2) / 100, (y - 100) / 100);
    });
    parts.allDots = dots.length / 7;
    parts.dotList = buffer(dots);

    gl.disable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 1);
  }

  // Where on the numerals the light has got to, measured from their feet.
  var trail = [];
  walk(year, 1, function (x, y, k) {
    trail.push([k, x - year.width / 2, y - 100]);
  });
  function tipAt(fill) {
    var i = Math.min(trail.length - 1, Math.max(0, Math.round(clamp(fill) * (trail.length - 1))));
    return trail[i] ? [trail[i][1], trail[i][2]] : [0, 0];
  }

  // ── What the scene should look like at this moment ──────────────────────
  function clamp(x) {
    return x < 0 ? 0 : x > 1 ? 1 : x;
  }
  function ease(from, to, x) {
    var k = clamp((x - from) / (to - from));
    return k * k * (3 - 2 * k);
  }
  function settle(x) {
    return 1 - Math.pow(1 - clamp(x), 3);
  }

  var arrivedAt = 0;

  function moment(ts, still) {
    var left = (ny.midnight - ny.now()) / 1000; // seconds to go
    var gone = clamp(1 - left / ((ny.midnight - ny.from) / 1000)); // 0 on the first day → 1
    var since = ny.dawnAt === undefined || ny.dawnAt === null ? -1 : (ts - ny.dawnAt) / 1000;
    var waiting = ny.dawnAt === undefined || ny.dawnAt === null;
    if (!waiting) {
      left = 0;
      gone = 1;
    }
    if (still && !waiting) since = 60;
    var arrive = still ? 1 : settle((ts - arrivedAt) / 2600);
    var lastMinute = clamp(1 - left / 60);
    // a heartbeat of light on every second, stronger as midnight nears
    var beat = waiting && !still ? Math.exp(-(1 - (left % 1)) * 4.5) : 0;
    beat *= left <= 10 ? 1 : left <= 60 ? 0.45 : 0.16;
    var s = Math.max(since, 0);
    var dawn = since > 0 ? ease(0, 3.4, s) : 0;
    return {
      dawn: dawn,
      wave: since > 0 ? settle(s / 3.6) : 0,
      crest: since > 0 ? Math.exp(-s * 0.9) * 1.8 : 0,
      ignite: since > 0 ? clamp(s / 1.5) : 0,
      flash: since > 0 ? ease(0, 0.16, s) * Math.exp(-s * 1.7) * 1.25 : 0,
      showing: (0.6 + 0.14 * gone + 0.06 * lastMinute) * (0.62 + 0.38 * arrive), // of the year, above the clouds
      risen: since > 0 ? settle(s / 2.8) : 0,
      light: (0.42 + 0.4 * gone * gone + 0.3 * lastMinute + beat * 0.55) * (0.25 + 0.75 * arrive),
      pulse: beat * 0.9,
      fill: Math.max(0.05, gone) * arrive * 1.02,
      run: still ? -1 : ((ts / 1000) % 4.2) / 3.2,
      open: since > 0 ? settle((s - 0.7) / 4.2) : 0,
      glow:
        since > 0 ? ease(0.7, 3.2, s) * (0.62 + 0.75 * Math.exp(-Math.max(0, s - 3.2) * 0.45)) : 0,
      since: still ? 99 : since,
    };
  }

  // ── Drawing one frame ───────────────────────────────────────────────────
  var size = { w: 0, h: 0, dpr: 1 };
  var place = null;
  var measuredAt = 0;
  var quality = 1;

  function measure() {
    var c = canvas.getBoundingClientRect();
    var y = yearBox.getBoundingClientRect();
    var g = titleBox.getBoundingClientRect();
    if (!c.width || !c.height || !y.width) return false;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    dpr = Math.min(dpr, Math.sqrt(PIXELS / (c.width * c.height))) * quality;
    var w = Math.max(1, Math.round(c.width * dpr));
    var h = Math.max(1, Math.round(c.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    size = { w: c.width, h: c.height, dpr: w / c.width };
    var tall = Math.min((y.width / year.width) * 100, y.height);
    var words = [clockBox, prayerBox]
      .map(function (box) {
        return box ? box.getBoundingClientRect() : { height: 0 };
      })
      .filter(function (box) {
        return box.height > 0;
      })[0];
    place = {
      x: y.left - c.left + y.width / 2,
      foot: y.bottom - c.top,
      tall: tall,
      words: words ? words.top - c.top : 1e5,
      greet: [
        g.left - c.left + g.width / 2,
        g.top - c.top + g.height / 2,
        g.width / 2,
        g.height / 2,
      ],
    };
    measuredAt = window.performance.now();
    return true;
  }

  function draw(ts, still) {
    if (!gl || !parts || gl.isContextLost() || !place) return;
    var now = moment(ts, still);
    var seaWidth = Math.max(size.w * 1.1, ((size.h - place.foot) / 0.8) * 2);
    // the cloud heads stand a little above the horizon: keep the feet of the
    // numerals just in them once risen
    var horizon = place.foot + seaWidth * 0.021;
    var sunY = place.foot - place.tall * 0.3;
    var t = still ? 6 : (ts / 1000) % 3640; // 140 whole turns of the clouds
    // until midnight only part of the year shows above the clouds
    var heads = (seaWidth * 0.036) / place.tall;
    var rise =
      now.risen +
      (1 - now.risen) * (now.showing + heads * 0.55 - (horizon - place.foot) / place.tall);
    rise = Math.min(rise, 1);
    var tip = tipAt(now.fill);

    var tell = function (p) {
      p.use();
      p.set('uSize', size.w, size.h);
      p.set('uDpr', size.dpr);
      p.set('uYear', place.x, place.foot, place.tall);
      p.set(
        'uBox',
        -year.width / 2 - MARGIN,
        -100 - MARGIN,
        1 / (year.width + MARGIN * 2),
        1 / (100 + MARGIN * 2),
      );
      p.set('uSun', place.x, sunY);
      p.set('uHz', horizon);
      p.set('uT', t);
      p.set('uDawn', now.dawn);
      p.set('uLight', now.light);
      p.set('uFlash', now.flash);
      p.set('uRise', rise);
      p.picture('uSharp', 0);
      p.picture('uSoft', 1);
      p.picture('uSea', 2);
    };
    var feed = function (p, list, stride, items) {
      gl.bindBuffer(gl.ARRAY_BUFFER, list);
      var offset = 0;
      items.forEach(function (item) {
        var at = p.at(item[0]);
        if (at >= 0) {
          gl.enableVertexAttribArray(at);
          gl.vertexAttribPointer(at, item[1], gl.FLOAT, false, stride * 4, offset * 4);
        }
        offset += item[1];
      });
      return function () {
        items.forEach(function (item) {
          var at = p.at(item[0]);
          if (at >= 0) gl.disableVertexAttribArray(at);
        });
      };
    };
    var done;

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.disable(gl.BLEND);
    tell(parts.sky);
    done = feed(parts.sky, parts.square, 2, [['aAt', 2]]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    done();

    gl.enable(gl.BLEND);
    if (now.glow > 0.002) {
      gl.blendFunc(gl.ONE, gl.ONE);
      tell(parts.wings);
      // the wings reach for the edges of the screen, whatever its shape
      parts.wings.set(
        'uWing',
        place.x,
        place.foot - place.tall * 0.12,
        Math.min(size.w * 0.5, place.tall * 4.2) / 1.12,
        Math.min(horizon * 0.82, place.tall * 2.7),
      );
      parts.wings.set('uOpen', now.open);
      parts.wings.set('uGlow', now.glow);
      done = feed(parts.wings, parts.feathers, 6, [
        ['aFeather', 4],
        ['aSide', 2],
      ]);
      gl.drawArrays(gl.TRIANGLES, 0, parts.featherCount);
      done();
    }

    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    tell(parts.front);
    parts.front.set('uFill', now.fill);
    parts.front.set('uTip', tip[0], tip[1]);
    parts.front.set('uRun', now.run);
    parts.front.set('uPulse', now.pulse);
    parts.front.set('uIgnite', now.ignite);
    parts.front.set('uWave', now.wave);
    parts.front.set('uCrest', now.crest);
    parts.front.set('uSeaW', seaWidth);
    parts.front.set('uWords', place.words);
    parts.front.set('uGreet', place.greet[0], place.greet[1], place.greet[2], place.greet[3]);
    done = feed(parts.front, parts.square, 2, [['aAt', 2]]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    done();

    gl.blendFunc(gl.ONE, gl.ONE);
    tell(parts.dots);
    parts.dots.set('uSince', now.since);
    done = feed(parts.dots, parts.dotList, 7, [
      ['aLuck', 4],
      ['aFrom', 3],
    ]);
    gl.drawArrays(gl.POINTS, 0, now.since > 0 && now.since < 14 ? parts.allDots : parts.calmDots);
    done();

    // there's really something to show now, so bring it in
    if (!section.classList.contains('is-live')) {
      if (!looksRight()) {
        giveUp('this device draws it wrongly');
        return;
      }
      section.classList.remove('is-flat');
      section.classList.add('is-live');
    }
  }

  // A few old graphics chips accept everything and then draw nonsense. This
  // reads back two dots of the first picture: the bottom edge has to be the
  // navy of the page below, and the sky neither black nor white.
  function looksRight() {
    var dot = function (x, y) {
      var c = new Uint8Array(4);
      var at = [Math.floor(canvas.width * x), Math.floor(canvas.height * y)];
      gl.readPixels(at[0], at[1], 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, c);
      return c;
    };
    var foot = dot(0.5, 0);
    var sky = dot(0.05, 0.97);
    if (!foot[3] || !sky[3]) return true; // some private browsers won't say
    var navy = [13, 31, 60].every(function (v, i) {
      return Math.abs(foot[i] - v) < 26;
    });
    return navy && sky[2] > 15 && sky[0] + sky[1] + sky[2] < 740;
  }

  // ── Running it ──────────────────────────────────────────────────────────
  var frameId = 0;
  var onScreen = true;
  var lastDrawn = 0;
  var needsMeasure = true;
  var live = false;

  function holdStill() {
    return reduce.matches || !!ny.paused || !!pace.tooSlow;
  }

  // Times the frames for a second or so. If they're late, the picture is drawn
  // a step coarser and timed again. If that made no difference, the device is
  // limiting frames on purpose (Low Power Mode does this), so the detail comes
  // back. If it's hopeless, the picture simply holds still.
  var pace = { gaps: [], spent: 0, warmUp: true, before: 0, last: 1 };
  function timeAgain() {
    pace.gaps = [];
    pace.spent = 0;
    pace.warmUp = true;
    pace.settled = false;
  }
  function keepPace(gap) {
    if (pace.settled) return;
    pace.gaps.push(gap);
    pace.spent += gap;
    var n = pace.gaps.length;
    if (pace.warmUp) {
      // the first moments are never a fair sample
      if (n < 20 && !(n > 1 && pace.spent > 700)) return;
      pace.gaps = [];
      pace.spent = 0;
      pace.warmUp = false;
      return;
    }
    if (n < 31 && !(n > 3 && pace.spent > 1600)) return;
    var typical = pace.gaps.sort(function (a, b) {
      return a - b;
    })[Math.floor(n / 2)];
    pace.settled = true;
    if (typical < (pace.limited ? 45 : size.dpr > 1.1 ? 24 : 34)) return;

    if (pace.before && typical > pace.before * 0.9 && typical < 40) {
      pace.limited = true;
      quality = pace.last;
    } else if (typical < 120 && size.dpr * 0.72 > 0.7) {
      pace.before = typical;
      pace.last = quality;
      quality *= 0.72;
      timeAgain();
    } else if (typical > 70) {
      pace.tooSlow = true;
      quality = 1;
    }
    needsMeasure = true;
  }

  function frame(ts) {
    frameId = 0;
    var previous = lastDrawn;
    lastDrawn = 0; // stays 0 if the loop stops here, so a rest isn't timed as a slow frame
    if (!live || document.hidden || ny.phase() === 'off') return;
    // look again every second or so, in case the words above have re-flowed
    if (needsMeasure || ts - measuredAt > 1000) {
      needsMeasure = !measure();
      if (needsMeasure) return;
    }
    if (holdStill()) {
      draw(ts, true);
      return; // drawn once; asks again only when something changes
    }
    if (!onScreen) return;
    if (pace.dawn !== ny.dawnAt) {
      // the sunrise is more work than the night, so time it afresh
      pace.dawn = ny.dawnAt;
      pace.before = 0;
      timeAgain();
    }
    var since = ny.dawnAt ? ts - ny.dawnAt : -1e9;
    var left = ny.midnight - ny.now();
    var busy =
      !pace.settled ||
      (since > -1500 && since < 12000) ||
      (left > 0 && left < 61000) ||
      ts - arrivedAt < 3000;
    // the slow drifting parts only need about 30 frames a second, which is
    // kinder to batteries; the big moments get every frame
    if (busy || ts - previous > 30) {
      if (busy && previous) keepPace(ts - previous);
      lastDrawn = ts;
      draw(ts, false);
    } else {
      lastDrawn = previous;
    }
    ask();
  }

  function ask() {
    if (!frameId && live) frameId = window.requestAnimationFrame(frame);
  }

  function giveUp(why) {
    live = false;
    section.classList.remove('is-live');
    section.classList.add('is-flat');
    if (why && window.console) console.warn('[new-year] still picture instead —', why);
  }

  function open(fastOnly) {
    var options = {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      failIfMajorPerformanceCaveat: fastOnly,
    };
    return canvas.getContext('webgl', options) || canvas.getContext('experimental-webgl', options);
  }

  var attempt = 0;
  function begin() {
    var mine = ++attempt;
    // runs each step safely: any trouble, and the still version takes over
    var step = function (fn) {
      return function () {
        try {
          // (a later attempt has replaced this one, or the chip has gone)
          if (mine === attempt && !(gl && gl.isContextLost())) fn();
        } catch (e) {
          giveUp(e && e.message);
        }
      };
    };

    step(function () {
      gl = open(true);
      if (!gl) {
        // no graphics chip, but the computer may still manage one still picture
        gl = open(false);
        pace.tooSlow = true;
      }
      if (!gl) return giveUp('no WebGL here');
      var fine = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT);
      if (!fine || !fine.precision) return giveUp('graphics chip too basic');

      var prepared = [
        prepare(FLAT, SHARED + SKY),
        prepare(FLAT, SHARED + FRONT),
        prepare(WING_V, WING_F),
        prepare(DOT_V, DOT_F),
      ];
      // most browsers can say when that's done, so the page isn't held up
      var parallel = gl.getExtension('KHR_parallel_shader_compile');
      var wait = step(function () {
        var busy =
          parallel &&
          prepared.some(function (p) {
            return !gl.getProgramParameter(p, parallel.COMPLETION_STATUS_KHR);
          });
        if (busy) setTimeout(wait, 30);
        else start(prepared);
      });
      wait();
    })();
  }

  function start(prepared) {
    buildParts(prepared);
    live = true;
    needsMeasure = !measure();
    arrivedAt = window.performance.now();
    if (!needsMeasure) draw(arrivedAt, holdStill());
    ask();
  }

  // Phones sometimes take the graphics chip back (after a long time in the
  // background, or when memory is short) and return it later.
  canvas.addEventListener('webglcontextlost', function (e) {
    e.preventDefault();
    attempt++;
    live = false;
    section.classList.remove('is-live');
    section.classList.add('is-flat');
  });
  canvas.addEventListener('webglcontextrestored', begin);

  function changed() {
    needsMeasure = true;
    ask();
  }
  if ('ResizeObserver' in window) {
    var watcher = new ResizeObserver(changed);
    watcher.observe(section);
    watcher.observe(yearBox);
  }
  window.addEventListener('resize', changed);
  window.addEventListener('orientationchange', changed);
  document.addEventListener('visibilitychange', ask);
  window.addEventListener('pageshow', changed);
  if (reduce.addEventListener) reduce.addEventListener('change', changed);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      onScreen = entries[entries.length - 1].isIntersecting;
      if (onScreen) ask();
    }).observe(section);
  }
  ny.redraw = changed;

  // Fetch the clouds, then start. Nothing on the page waits for this.
  var tries = 0;
  function fetchClouds() {
    tries++;
    seaImage = new Image();
    seaImage.onload = begin;
    seaImage.onerror = function () {
      giveUp('the cloud picture didn’t load');
      if (tries < 3) setTimeout(fetchClouds, 5000); // patchy signal: try again
    };
    seaImage.src = canvas.getAttribute('data-clouds');
  }

  addStillYear();
  var lastMinute = -1;
  ny.watch(function (phase, now) {
    if (phase === 'off') return; // nothing to draw, so nothing is downloaded
    if (!tries) fetchClouds();
    // a picture that's holding still moves on once a minute, and at midnight
    var minute = Math.floor(now / 60000);
    if (minute !== lastMinute && holdStill()) changed();
    lastMinute = minute;
  });
})();
