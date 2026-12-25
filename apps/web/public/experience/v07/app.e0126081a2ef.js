(() => {
  "use strict";
  const $ = (id) => document.getElementById(id),
    PILLARS = ["arcanum", "hope", "arcnet", "vitae", "tempus"],
    cards = [...document.querySelectorAll(".orbit-card")],
    stage = $("stage"),
    orbit = $("orbit"),
    status = $("status");
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const smooth = (x) => {
    x = clamp(x);
    return x * x * (3 - 2 * x);
  };
  const add = (a, b) => a.map((x, i) => x + b[i]),
    mul = (a, s) => a.map((x) => x * s),
    dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0),
    sub = (a, b) => add(a, mul(b, -1)),
    cross = (a, b) => [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0],
    ],
    norm = (a) => mul(a, 1 / Math.hypot(...a));
  const ramp = (p, a, b) => smooth((p - a) / (b - a));
  const camera = Object.freeze({
    outward: norm([1, 1, 1]),
    right: norm([-1, 1, 0]),
    up: norm([-1, -1, 2]),
    projection: "orthographic",
    center: [500, 500],
    scale: 195,
  });
  function project(v, scale = camera.scale, center = camera.center) {
    return [
      center[0] + scale * dot(v, camera.right),
      center[1] - scale * dot(v, camera.up),
      dot(v, camera.outward),
    ];
  }
  function mesh(growth = 0) {
    const g = clamp(growth),
      vertices = [
        [1, 0, 0],
        [-1, 0, 0],
        [0, 1, 0],
        [0, -1, 0],
        [0, 0, 1],
        [0, 0, -1],
      ],
      faces = [],
      coreFaces = [],
      tips = [],
      tetrahedra = [[], []];
    for (const x of [-1, 1])
      for (const y of [-1, 1])
        for (const z of [-1, 1]) {
          const sign = [x, y, z],
            ids = [x === 1 ? 0 : 1, y === 1 ? 2 : 3, z === 1 ? 4 : 5];
          let [a, b, c] = ids.map((i) => vertices[i]);
          if (dot(cross(sub(b, a), sub(c, a)), sign) < 0)
            [ids[1], ids[2]] = [ids[2], ids[1]];
          coreFaces.push({ vertices: ids.slice(), sign });
          const tip = vertices.length;
          vertices.push(mul(sign, (1 + 2 * g) / 3));
          tips.push(tip);
          tetrahedra[x * y * z === 1 ? 0 : 1].push(tip);
          for (let j = 0; j < 3; j++)
            faces.push({
              vertices: [ids[j], ids[(j + 1) % 3], tip],
              sign,
              sector: j,
            });
        }
    const edges = [];
    for (let i = 0; i < 6; i++)
      for (let j = i + 1; j < 6; j++)
        if (dot(vertices[i], vertices[j]) === 0) edges.push([i, j]);
    return {
      vertices,
      faces,
      coreFaces,
      coreEdges: edges,
      tips,
      tetrahedra,
      growth: g,
    };
  }
  function flower(radius = 73) {
    const a = [];
    for (let q = -2; q <= 2; q++)
      for (let r = -2; r <= 2; r++)
        if (Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r)) <= 2)
          a.push({
            x: 500 + radius * (q + r / 2),
            y: 500 + ((radius * Math.sqrt(3)) / 2) * r,
            radius,
            ring: Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r)),
          });
    return a.sort((a, b) => a.ring - b.ring);
  }
  function sample(progress) {
    if (!Number.isFinite(progress))
      throw Error("Finite normalized progress required");
    const p = clamp(progress, 0, 6),
      growth = ramp(p, 3.12, 3.78),
      earth = ramp(p, 4.38, 5),
      capture = ramp(p, 5.12, 6);
    return {
      progress: p,
      center: [500, 500],
      scene: Math.min(6, Math.floor(p)),
      pearl: { x: 500, y: 500, radius: 18 - 10 * capture },
      eye: ramp(p, 0.37, 0.41) * (1 - ramp(p, 1.2, 1.34)),
      mark: ramp(p, 0.73, 0.8) * (1 - ramp(p, 1.2, 1.34)),
      spokes: ramp(p, 2.395, 2.57),
      edges: ramp(p, 2.57, 2.78),
      solid: ramp(p, 2.78, 3),
      stellation: growth,
      earth,
      capture,
      geometryOpacity: (1 - 0.56 * earth) * (1 - 0.55 * capture),
      geometryScale: 1 - 0.72 * capture,
      phone: capture,
      mesh: mesh(growth),
    };
  }
  function hexrgb(c) {
    return c.match(/\w\w/g).map((x) => parseInt(x, 16));
  }
  function mix(c, w) {
    const rgb = hexrgb(c.slice(1));
    return (
      "#" +
      rgb
        .map((x) =>
          Math.round(x + (255 - x) * w)
            .toString(16)
            .padStart(2, "0"),
        )
        .join("")
    );
  }
  const hues = {
    "1,1,1": "#b6a2fb",
    "1,-1,-1": "#54e5e9",
    "-1,-1,1": "#e7a0bc",
    "-1,1,-1": "#e8bb78",
    "1,-1,1": "#67e082",
    "1,1,-1": "#c6c98d",
    "-1,1,1": "#729fff",
    "-1,-1,-1": "#a8a2ba",
  };
  // Artist WWW seven scenes R1. Keep its projection, mesh, flower and sampling.
  // Reuse SVG nodes as the visitor scrolls, including one continuous pearl.
  function svg(parent, tag, attrs = {}) {
    const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    parent.append(el);
    return el;
  }
  const art = $("art"),
    defs = $("living-geometry").querySelector("defs");
  function gradient(id, colors, radial = false) {
    const g = svg(
      defs,
      radial ? "radialGradient" : "linearGradient",
      radial
        ? { id, cx: ".34", cy: ".3", r: ".74" }
        : { id, x2: "1", y2: ".72" },
    );
    colors.forEach((color, i) =>
      svg(g, "stop", { offset: i / (colors.length - 1), "stop-color": color }),
    );
    return "url(#" + id + ")";
  }
  const prism = gradient("prism", [
    "#87cbff",
    "#be95ff",
    "#fff1fc",
    "#ffadaa",
    "#8be6ff",
  ]);
  // One field across the stage also paints horizontal and vertical strokes,
  // whose SVG object bounding boxes have zero height or width.
  for (const [k, v] of Object.entries({
    gradientUnits: "userSpaceOnUse",
    x1: 270,
    y1: 245,
    x2: 730,
    y2: 755,
  }))
    $("prism").setAttribute(k, v);
  const pearlColor = gradient(
    "pearl",
    ["#fffefa","#fff9ef","#efddff","#d5c0fb","#a48ed5","#705999","#4f386d","#826aa5"],
    true,
  );
  const veil = gradient("veil", ["#ae83ff59", "#8445db23", "#7637d000"], true);
  for (const key of ["cx", "cy", "r"]) $("veil").setAttribute(key, ".5");
  const eye = svg(art, "g", { stroke: prism, "stroke-width": 3, fill: "none" });
  const lids = svg(eye, "path", { id: "eye-lids" });
  const pearlSize = (p) => 18 + 55 * (1 - ramp(p, 0.15, 0.69));

  // Two mirrored lids begin at the pearl. Preserve the original eye's
  // proportions while giving all six ends of the mark room inside it.
  // Native mark in the 1000-unit stage. Each axis is a pair of rays
  // starting at the surface. Butt ends leave the pearl itself unpainted.
  const mark = svg(art, "g", {
    id: "arcanum-mark",
    stroke: prism,
    "stroke-width": 7,
    fill: "none",
  });
  const raysOfLight = [
    [1, 0, 200],
    [0, 1, 200],
    [Math.SQRT1_2, Math.SQRT1_2, Math.hypot(128, 128)],
  ].flatMap(([x, y, length]) =>
    [-1, 1].map((sign) => ({
      x: x * sign,
      y: y * sign,
      length,
      line: svg(mark, "line"),
    })),
  );
  const bloom = svg(art, "g", {
    stroke: prism,
    "stroke-width": 3.1,
    fill: veil,
  });
  bloom.id = "flower";
  const radius =
    Math.hypot(project([1, 0, 0])[0] - 500, project([1, 0, 0])[1] - 500);
  const rings = flower(radius).map((f) => [
    f,
    svg(bloom, "circle", {
      cx: f.x,
      cy: f.y,
      r: f.radius,
      pathLength: 1,
      "stroke-dasharray": 1,
    }),
  ]);
  // The flower is rotated 30°. Start the ring at six o’clock so its
  // missing quadrant faces down and right, as on the native symbol.
  const iris = rings[0][1];
  iris.id = "iris-seed";

  // Sort the six neighbours clockwise from noon after the group's 30° turn.
  // SVG circles run clockwise from +x. Shift the dash start to the shared
  // centre, so each orbit ends where the next begins.
  const tau = 2 * Math.PI;
  const seed = rings
    .filter(([f]) => f.ring === 1)
    .map(([f, node]) => {
      const angle = Math.atan2(500 - f.y, 500 - f.x);
      const order = (Math.round(angle / (tau / 6)) - 1 + 6) % 6;
      node.dataset.seed = String(order);
      return { f, node, angle, order };
    })
    .sort((a, b) => a.order - b.order);
  const outer = rings.filter(([f]) => f.ring === 2);
  const spark = svg(bloom, "g", { id: "seed-spark", stroke: "none" });
  svg(spark, "circle", { r: 13, fill: "#f1caff", opacity: 0.2 });
  svg(spark, "circle", { r: 5, fill: "#fff7dd" });
  function traceSeed(p) {
    // Reduced motion samples a completed seed. No independent clock or
    // retained distance: reverse scrolling retraces exactly the same arc.
    const amount = p >= 1.85 ? 6 : clamp((p - 1.36) / 0.49) * 6;
    let x = 500,
      y = 500,
      lit = false;
    for (const { f, node, angle, order } of seed) {
      const part = smooth(amount-order);
      if (part === 1) {
        node.style.cssText = "opacity:"+(.79+.17*Math.cos(2*Math.PI*(amount-order)))+";stroke-dashoffset:0";
        continue;
      }
      const start = (angle / tau + 1) % 1;
      node.style.cssText =
        "opacity:" +
        (part > 0 ? 0.98 : 0) +
        ";stroke-dasharray:" +
        part +
        " " +
        (1 - part) +
        ";stroke-dashoffset:" +
        -start +
        ";fill-opacity:0";
      if (part > 0) {
        x = f.x + radius * Math.cos(angle + tau * part);
        y = f.y + radius * Math.sin(angle + tau * part);
        lit = true;
      }
    }
    spark.style.opacity = lit ? "1" : "0";
    spark.setAttribute("transform", "translate(" + x + " " + y + ")");
    // Only the Seed is visible before Discover. The outer ring unfolds on return.
    for(const [,node] of outer)node.style.opacity=0;
  }
  const solids = svg(art, "g", { "stroke-linejoin": "round" });
  const rays = svg(solids, "g", { stroke: prism, "stroke-width": 3 });
  const baseMesh = mesh();
  const spokes = baseMesh.vertices.slice(0, 6).map((v) =>
    svg(rays, "path", {
      d: "M500 500L" + project(v).slice(0, 2).join(" "),
      pathLength: 1,
      "stroke-dasharray": 1,
    }),
  );
  const points = baseMesh.vertices.slice(0, 6).map((v) => {
    const [cx, cy] = project(v);
    return svg(solids, "circle", {
      cx,
      cy,
      r: 8,
      fill: "#ffebbf",
      stroke: "#fff9ed",
      "data-point": "",
    });
  });
  const shell = svg(solids, "g");
  const faces = baseMesh.faces.map((f, i) => {
    const tint = hues[f.sign.join(",")];
    const fill = gradient("face" + i, [mix(tint, 0.57), tint, tint + "70"]);
    return svg(shell, "polygon", {
      fill,
      stroke: "#fff7ff",
      "stroke-width": 1.8,
      "data-surface": i,
    });
  });
  const core = svg(solids, "g", { fill: "none", stroke: prism });
  const edges = baseMesh.coreEdges.map(([a, b]) => {
    const [x, y, z] = project(baseMesh.vertices[a]),
      [u, v, w] = project(baseMesh.vertices[b]);
    const rim = Math.abs(z - w) > 0.1;
    const el = svg(core, "path", {
      d: "M" + x + " " + y + "L" + u + " " + v,
      pathLength: 1,
      "stroke-dasharray": 1,
      "stroke-width": rim ? 4.2 : 3.6,
      opacity: rim ? 1 : z > 0 ? 0.87 : 0.34,
      "data-core-edge": a + "-" + b,
    });
    return { rim, el };
  });
  const phone = svg(art, "g", {
    stroke: prism,
    "stroke-width": 4,
    fill: "none",
  });
  svg(phone, "rect", { x: 335, y: 180, width: 330, height: 640, rx: 45 });
  svg(phone, "rect", {
    x: 354,
    y: 213,
    width: 292,
    height: 568,
    rx: 26,
    opacity: 0.34,
  });
  svg(phone, "path", {
    d: "M465 201h70M470 795h60",
    "stroke-linecap": "round",
  });
  const pearl = svg(art, "g", { "data-pearl": "persistent-center" });
  svg(pearl, "circle", { r: 5, fill: veil });
  svg(pearl, "circle", {
    r: 1,
    fill: pearlColor,
    stroke: "none",
  });
  svg(pearl, "circle", { cx: -0.24, cy: -0.31, r: 0.095, fill: "#ffffffbb" });
  const centered = (k) =>
    "translate(500 500) scale(" + k + ") translate(-500 -500)";
  let lastProgress = -1,
    lastGrowth = -1;
  function render(p) {

    lastProgress = p;
    const s = sample(p);
    const pearlRadius = p < 0.69 ? pearlSize(p) : s.pearl.radius;
    const opening = ramp(p,.25,.66);
    const flash=ramp(p,.57,.68)*(1-ramp(p,.70,.82));
    const impact=.873;
    const sweep=clamp((p-.721)/(impact-.721));
    const diagonal=.6*sweep+.4*smooth(sweep);
    const crescent=ramp(p,impact,1.052);
    const shine=flash ? "drop-shadow(0 0 8px rgba(236,211,255,"+flash+"))" : "";
    mark.style.filter=eye.style.filter=shine;
    eye.style.opacity = s.eye;

    // The iris stays the same SVG circle through the mark and the seed.
    const irisRadius = pearlRadius + (145 - pearlRadius) * opening;
    iris.setAttribute("r", (radius * irisRadius) / 145);
    mark.style.opacity = ramp(p,.16,.35)*(1-ramp(p,1.28,1.32));
    for (const ray of raysOfLight) {
      // One stroke runs up from the lower right, behind the pearl, until
      // its tip coincides with the 225-degree point on the iris.
      if(ray.x && ray.y){
        const start=ray.length*(1-ramp(p,1.1,1.31));
        const tip=start-(start+irisRadius)*diagonal;
        const dx=Math.SQRT1_2;
        ray.line.style.display=ray.x<0 || p>=1.31 ? "none" : "";
        for(const axis of ["x","y"]){
          ray.line.setAttribute(axis+"1",500+start*dx);
          ray.line.setAttribute(axis+"2",500+(tip+(irisRadius*diagonal)*ramp(p,1.1,1.31))*dx);
        }
        continue;
      }
      const extension=ray.x ? ramp(p,.14,.55) : opening;
      const distance =
        pearlRadius + (ray.length - pearlRadius) * extension * (1-ramp(p,1.1,1.31));
      ray.line.setAttribute("x1", 500 + ray.x * pearlRadius);
      ray.line.setAttribute("y1", 500 + ray.y * pearlRadius);
      ray.line.setAttribute("x2", 500 + ray.x * distance);
      ray.line.setAttribute("y2", 500 + ray.y * distance);
    }
    // Convert the iris into the arc, then complete this same ring as the seed.
    const arc = 1-ramp(p,1.1,1.36);
    const seedScale = 145 / radius;
    const scale = 1.18 - 0.18 * ramp(p, 3.12, 3.78);
    // Keep the seed at the iris diameter as the light travels. Ease it
    // inward only when making room for the carousel.
    const petals = seedScale;
    const flowerScale = petals + (scale - petals) * ramp(p, 1.85, 2.335);
    bloom.style.strokeWidth=String(7/(flowerScale*s.geometryScale));
    bloom.setAttribute(
      "transform",
      centered(flowerScale * s.geometryScale) + " rotate(30 500 500)",
    );
    bloom.style.opacity = (1 - 0.68 * ramp(p, 2.66, 3)) * (1 - s.capture);
    // The arc closes by adding length. Its weight matches the axes and
    // tangent lids. Fade the mark with opacity only, never by shortening.
    // The flower contributes 30 degrees. Two 135-degree fronts leave
    // the impact simultaneously, reaching 90 degrees and 360 degrees.
    iris.setAttribute("transform","rotate("+(195-135*crescent)+" 500 500)");
    iris.style.strokeDasharray=(crescent*(1-.25*arc))+" 1";
    iris.style.strokeWidth=String(7/(flowerScale*s.geometryScale));
    iris.style.fillOpacity=String(ramp(p,1.3,1.56));
    iris.style.opacity=String((1-.7*ramp(p,1.35,1.94)));
    traceSeed(p);
    for (const point of points)
      point.style.opacity = ramp(p, 2.34, 2.4) * (1 - ramp(p, 3, 3.12));
    solids.setAttribute("transform", centered(scale * s.geometryScale));
    solids.style.opacity = s.geometryOpacity;
    rays.style.opacity = s.spokes * (1 - s.stellation * 0.75) * (1 - s.earth);
    spokes.forEach((path) => (path.style.strokeDashoffset = 1 - s.spokes));
    for (const { rim, el } of edges) {
      const a = rim ? s.edges : s.solid;
      el.style.opacity = a * (rim ? 1 : el.getAttribute("opacity"));
      el.style.strokeDashoffset = 1 - a;
    }
    shell.style.opacity = s.solid;
    if (lastGrowth !== s.stellation || lastTilt !== tilt) {
      lastGrowth = s.stellation; lastTilt = tilt;
      const sorted = s.mesh.faces
        .map((f, i) => {
          const vs = f.vertices.map((idx) => turnVertex(s.mesh.vertices[idx]));
          const normal = norm(cross(sub(vs[1], vs[0]), sub(vs[2], vs[0])));
          const q = vs.map((v) => project(v)),
            node = faces[i];
          node.setAttribute(
            "points",
            q.map(([x, y]) => x.toFixed(2) + "," + y.toFixed(2)).join(" "),
          );
          const front = dot(normal, camera.outward) > 0;
          node.style.fillOpacity = front
            ? 0.68 + 0.24 * dot(normal, camera.outward)
            : 0.16;
          node.style.strokeOpacity = front ? 0.78 : 0.22;
          return { node, z: q.reduce((sum, v) => sum + v[2], 0) };
        })
        .sort((a, b) => a.z - b.z);
      sorted.forEach(({ node }, i) => {
        if (shell.children[i] !== node)
          shell.insertBefore(node, shell.children[i]);
      });
    }
    // The low orbit has a different camera elevation. Carry each core edge with its face.
    edges.forEach(({el}, i) => {
      const ends=baseMesh.coreEdges[i].map(j=>project(turnVertex(baseMesh.vertices[j])).slice(0,2));
      el.setAttribute('d','M'+ends[0].join(' ')+'L'+ends[1].join(' '));
    });
    // Spokes, crossings and glass rotate together during the short volume study.
    spokes.forEach((el,i)=>{
      const [x,y]=project(turnVertex(baseMesh.vertices[i]));
      el.setAttribute("d","M500 500L"+x+" "+y);
      points[i].setAttribute("cx",x);
      points[i].setAttribute("cy",y);
    });
    rays.style.opacity *= 1-tilt;
    phone.style.opacity = s.phone;
    pearl.setAttribute(
      "transform",
      "translate(500 500) scale(" + pearlRadius + ")",
    );
  }  const installLinks = [...document.querySelectorAll("[data-install]")];
  const help = $("install-help");
  const standalone = matchMedia("(display-mode: standalone)");
  let offered = null,
    installing = false,
    confirmed = false;
  const isCurrent = () =>
    confirmed || standalone.matches || navigator.standalone === true;
  function reflectInstallation() {
    for (const a of installLinks)
      a.textContent = isCurrent() ? "Open Current" : "Install Current";
  }
  function installHelp() {
    const ua = navigator.userAgent;
    const ios =
      /iPhone|iPad|iPod/.test(ua) ||
      (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    const message = ios
      ? "Open The Current using the link below in Safari. On that page, tap Share, then Add to Home Screen. Turn on Open as Web App if offered, then tap Add."
      : /Android/.test(ua)
        ? "Open The Current below in Chrome. On that page, open the browser menu and look for Install app or Add to Home screen. Choose Install if offered."
        : /Macintosh/.test(ua) &&
            /Safari/.test(ua) &&
            !/Chrome|Chromium|Edg/.test(ua)
          ? "Open The Current below in Safari. On that page, choose File → Add to Dock if available."
          : "Open The Current below in a supported browser such as Chrome or Edge. On that page, look for the install option in the address bar or browser menu.";
    $("instructions").textContent = message;
    leaveNarration();
    help.showModal();
  }
  window.addEventListener("beforeinstallprompt", (event) => {
    if (typeof event.prompt !== "function") return;
    event.preventDefault();
    offered = event;
  });
  window.addEventListener("appinstalled", () => {
    confirmed = true;
    offered = null;
    reflectInstallation();
    if (help.open) help.close();
  });
  standalone.addEventListener("change", reflectInstallation);
  reflectInstallation();
  if ("serviceWorker" in navigator && window.isSecureContext)
    navigator.serviceWorker
      .register("/updates-sw.js", { scope: "/updates" })
      .catch(() => {
        /* Reading remains available. */
      });
  for (const link of installLinks)
    link.addEventListener("click", async (e) => {
      if (isCurrent()) return;
      e.preventDefault();
      if (installing) return;
      link.focus({ preventScroll: true });
      const request = offered;
      if (!request) {
        installHelp();
        return;
      }
      offered = null;
      installing = true;
      try {
        // Keep the trusted click's user activation. A deferred prompt is single-use.
        await request.prompt();
        const result = await request.userChoice;
        if (result?.outcome === "dismissed")
          status.textContent = "Installation canceled.";
      } catch {
        if (!isCurrent()) installHelp();
      } finally {
        installing = false;
      }
    });
  $("dismiss-install").addEventListener("click", () => help.close());
  const [titles, poems] = [
    [
      "A World Within",
      "The Light That Remains",
      "Greater Together",
      "The Art of Becoming",
      "The Time We Are Given",
    ],
    [
      [
        ["There is a world within you.", "There always has been."],
        ["A thought. A feeling. A memory.", "Three points of light."],
        ["A step to one side,", "and the same stars tell another story."],
        ["Think of a moment that changed you.", "What do you see from here?"],
        ["Perhaps you see the person you were", "a little more kindly."],
        ["The stars are still where they were.", "You’ve come a long way."],
        [
          "The world is yours to explore.",
          "The meaning is yours to discover.",
          "Come and see.",
        ],
      ],
      [
        ["Do you remember?"],
        ["Before you knew the answers,", "you knew how to wonder."],
        ["Before I had a voice,", "you knew me by the way", "you tried again."],
        ["Sometimes you held me", "in the hollow of your hands."],
        ["Sometimes, when you thought I’d gone,", "I was holding you."],
        ["As you grow,", "so do I."],
        ["I have always been with you", "and always will be.", "Come and see."],
      ],
      [
        ["Somewhere, someone is looking up", "at the very same sky."],
        ["From here, a point of light.", "Up close, a whole life."],
        ["You are whole.", "And still, you belong."],
        [
          "What you share is yours to choose.",
          "What we share is ours to care for.",
        ],
        [
          "One of us knows where the river narrows.",
          "Another knows how to build a bridge.",
        ],
        ["Years from now, two strangers", "will meet halfway across."],
        ["Individually whole.", "Together, more.", "Come and see."],
      ],
      [
        ["Before you were taught,", "you wondered."],
        ["What do you know?", "How do you know?"],
        ["Try it for yourself.", "What surprised you?"],
        ["Your hand remembers", "what took a hundred tries."],
        ["And now a child beside you asks,", "“How did you do that?”"],
        ["In showing them, you find", "a question of your own."],
        [
          "You were born to do more than just survive.",
          "You were born to live.",
          "Come and see.",
        ],
      ],
      [
        ["In the vastness of eternity,", "here you are."],
        [
          "Beneath your feet, a world turns.",
          "Your shadow moves across the floor.",
        ],
        ["The moon grows full again.", "The first leaves return."],
        ["The seasons may return.", "This moment never will."],
        ["A universe of choices.", "One life to live."],
        ["Who would you like", "to spend this afternoon with?"],
        [
          "Of all the moments in eternity,",
          "this one is yours.",
          "Here. Now.",
          "Come and see.",
        ],
      ],
    ],
];
  const reading = $("reading"),
    canvas = $("within");
  const illustrate = (() => {
    // Adapted Pearl, stellar lighting and polyhedral projections from Five.
    let g;
    try {
      g = canvas.getContext("2d");
    } catch {
      g = null;
    }
    if (!g) {
      canvas.hidden = true;
      return () => {};
    }
    const { cos, sin } = Math;
    let random = 517;
    const rand = () => (random = (random * 16807) % 2147483647) / 2147483647,
      stars = Array.from({ length: 420 }, () => [
        rand(),
        rand(),
        rand(),
        rand(),
      ]);
    function circle(x, y, d, col, fill = true) {
      g.beginPath();
      g.arc(x, y, d, 0, tau);
      if (fill) {
        g.fillStyle = col;
        g.fill();
      } else {
        g.strokeStyle = col;
        g.stroke();
      }
    }
    function line(a, b, col) {
      g.beginPath();
      g.moveTo(...a);
      g.lineTo(...b);
      g.strokeStyle = col;
      g.stroke();
    }
    function glow(x, y, d, col) {
      let f = g.createRadialGradient(x, y, 0, x, y, d);
      f.addColorStop(0, col);
      f.addColorStop(1, "transparent");
      circle(x, y, d, f);
    }
    function point(x, y, d) {
      glow(x, y, d * 8, "#d6a3ff96");
      circle(x, y, d, "#fff6dc");
    }
    function pearl(x, y, d) {
      g.save();
      g.translate(x, y);
      glow(0, 0, d * 2.2, "#9853efb0");
      let f = g.createRadialGradient(-0.3 * d, -0.34 * d, 0, 0, 0, d);
      [
        "#fffceb",
        "#eecaff",
        "#a184da",
        "#2d195e",
        "#7253bf",
        "#e4d8ff",
      ].forEach((v, i) => f.addColorStop([0, 0.15, 0.41, 0.78, 0.94, 1][i], v));
      circle(0, 0, d, f);
      g.save();
      g.clip();
      for (let [a, b, h] of stars.slice(0, 190))
        circle((a - 0.5) * 2 * d, (b - 0.5) * 2 * d, h * 1.2, "#fff9");
      g.restore();
      glow(0.33 * d, 0.57 * d, d * 0.4, "#79e9ff99");
      circle(0, 0, d, "#fff5db", false);
      g.restore();
    }
    function layer(a, fn) {
      if (a <= 0) return;
      g.save();
      g.globalAlpha *= a;
      fn();
      g.restore();
    }
    const polar = (r, t) => [r * sin(t), -r * cos(t)],
      at = (a, b, u) => a.map((x, i) => x + (b[i] - x) * u);
    function poly(pts, fill, edge = "#ffeaffab") {
      g.beginPath();
      for (const [x, y] of pts) g.lineTo(x, y);
      g.closePath();
      g.fillStyle = fill;
      g.fill();
      g.strokeStyle = edge;
      g.stroke();
    }
    function ring(n, r, t = 0) {
      return Array.from({ length: n }, (_, j) => polar(r, t + (j * tau) / n));
    }
    // A vertex-on icosahedron and its dual share a camera axis.
    const z = 1 / Math.sqrt(5),
      belt = (h, a) => ring(5, z * 2, a).map((q) => [...q, h]),
      vertices = [[0, 0, 1], ...belt(z, 0), ...belt(-z, tau / 10), [0, 0, -1]],
      triangles = [];
    for (let i = 0; i < 5; i++) {
      const a = i + 1,
        b = ((i + 1) % 5) + 1;
      triangles.push(
        [0, a, b],
        [a, b, a + 5],
        [a + 5, b, b + 5],
        [11, b + 5, a + 5],
      );
    }
    const centers = triangles.map((f) =>
      norm(f.map((i) => vertices[i]).reduce(add)),
    );
    const dual = vertices.map((v, i) => {
      const u = norm(cross(v, [1, 0, 0])),
        w = cross(v, u),
        angle = (j) => Math.atan2(dot(w, centers[j]), dot(u, centers[j]));
      return triangles
        .map((f, j) => (f.includes(i) ? j : -1))
        .filter((j) => j >= 0)
        .sort((a, b) => angle(a) - angle(b));
    });
    const rose = [
        "#ff99be",
        "#ffccda",
        "#be7adf",
        "#ff8fa9",
        "#f6b7ff",
        "#ffb6af",
      ],
      blue = ["#5396ff", "#52ddfe", "#3b69df", "#bdeeff", "#6fb0f9"],
      violet = ["#936dff", "#dfacff", "#7061c8", "#815be1", "#f0d6ff"],
      prismColors = [...rose, ...blue];
    function solid(v, f, palette, size, yaw, pitch, turn = 0) {
      const pts = v.map(([x, y, z]) => {
        const a = x * cos(yaw) - z * sin(yaw),
          b = x * sin(yaw) + z * cos(yaw),
          d = b * cos(pitch) - y * sin(pitch),
          h = y * cos(pitch) + b * sin(pitch),
          k = (size * 5) / (5 - d);
        return [
          (a * cos(turn) - h * sin(turn)) * k,
          (h * cos(turn) + a * sin(turn)) * k,
          d,
        ];
      });
      const depth = (face) =>
        face.reduce((s, i) => s + pts[i][2], 0) / face.length;
      f.map((face, i) => ({ face, i, d: depth(face) }))
        .sort((a, b) => a.d - b.d)
        .forEach(({ face, i, d }) => {
          const q = face.map((i) => pts[i]),
            light = palette[i % palette.length],
            grad = g.createLinearGradient(
              ...q[0].slice(0, 2),
              ...q[2].slice(0, 2),
            );
          grad.addColorStop(0, light + "ed");
          grad.addColorStop(1, "#321b6685");
          layer(d > 0 ? 0.8 : 0.32, () => poly(q, grad, "#f4edffdf"));
        });
      pts.forEach(([x, y, d]) => {
        if (d > 0) point(x, y, 1.7);
      });
    }
    function crystal(r, t, star = 0) {
      const vs = [
          [1, 0, 0],
          [0, 1, 0],
          [0, 0, 1],
          [-1, 0, 0],
          [0, -1, 0],
          [0, 0, -1],
        ],
        fs = [];
      for (let i = 0; i < 8; i++) {
        const signs = [0, 1, 2].map((a) => ((i >> a) & 1 ? 1 : -1)),
          f = signs.map((n, j) => (n > 0 ? j : j + 3));
        if (!star) fs.push(f);
        else {
          const k = vs.push(signs.map((x) => (x * (1 + 2 * star)) / 3)) - 1;
          f.forEach((a, j) => fs.push([a, f[(j + 1) % 3], k]));
        }
      }
      solid(
        vs,
        fs,
        star ? prismColors : rose,
        r,
        t,
        0.22 * sin(t * 2) + star * 0.32,
      );
    }
    function world(t, E) {
      const enter = E(0.15, 1.38),
        turn = (E(1, 2.9) * Math.PI) / 2,
        zoom = 1 + 1.5 * E(2.9, 3.9) - 1.85 * E(4.8, 5.95),
        end = E(5.9, 6.9);
      layer(1 - enter, () => pearl(0, 0, 60 + 240 * enter));
      const pts = [
        [-80, -50, 0],
        [40, 0, 0],
        [-32, 50, 0],
      ].map(([x, y, z]) => {
        const d = 4 / (4 + (x * sin(turn) + z * cos(turn)) * 0.009);
        return [(x * cos(turn) + z * sin(turn)) * zoom * d, y * d * zoom];
      });
      layer(end, () => pearl(0, 0, 83));
      layer(enter, () => {
        for (let i = 0; i < 2; i++) line(pts[i], pts[i + 1], "#e2c2ff88");
        for (let j = 0; j < 2; j++)
          layer(E(2.95 + j, 3.92 + j), () => {
            let last = pts[1];
            for (let i = 1; i < 44; i++) {
              const u = i / 44,
                q = [
                  -125 * u * zoom * 0.54,
                  (55 * sin(5 * u) + j * 19 * u) * zoom * 0.6,
                ];
              line(last, q, j ? "#ffcf9ab0" : "#c4b0ffaa");
              if (i % 7 === 0) point(...q, 1.4);
              last = q;
            }
          });
        pts.forEach(([x, y], i) => {
          glow(x, y, 34, "#ffcc79aa");
          point(x, y, i === 1 ? 5 : 3);
        });
      });
    }
    function hope(t, E) {
      const unfold = E(2.3, 3.1),
        inside = E(3.55, 4.7) - E(4.9, 5.8),
        size = 112 * unfold - 38 * E(3, 3.55) + 235 * inside + 39 * E(5, 5.98);
      const r = 44 - 35 * E(1.8, 3) + 4 * sin(t * 10) * (1 - E(5, 6));
      glow(0, 0, 130, "#fc8abd7e");
      pearl(0, 0, r);
      circle(0, 0, 4 + 38 * E(0.3, 1.65), "#ffefc2aa", false);
      layer(E(1.8, 2.2) * (1 - unfold), () => {
        for (const a of [0, tau / 4, -tau / 8])
          for (const sign of [-1, 1])
            line(
              polar(sign * r, a),
              polar(sign * (r + 65 * E(1.85, 2.33)), a),
              "#ffdbff",
            );
        g.beginPath();
        g.arc(0, 0, r + 30, Math.PI / 2, tau);
        g.stroke();
      });
      layer(unfold, () => crystal(size, t * 0.7));
      layer(E(4.9, 5.25) * (1 - E(5.6, 6)), () => {
        for (const sign of [-1, 1])
          circle(
            sign * 18 * (1 - E(5.3, 5.9)),
            0,
            22 + 8 * sin(t * 10 + sign * (1 - E(5, 5.75))),
            "#ffc5f8",
            false,
          );
      });
      point(0, 0, 4);
    }
    function network(t, E) {
      const reach = E(3, 3.98),
        bridge = E(4, 4.92),
        meet = E(5, 5.94),
        join = E(6, 6.9),
        offset = 86 - 28 * join;
      for (const sign of [-1, 1]) {
        const x = sign * offset,
          y = sign === 1 ? 76 * (1 - E(0, 0.95)) : 0;
        layer(sign === 1 ? E(0, 0.7) : 1, () => {
          const close = sign === 1 ? E(1, 1.54) - E(1.65, 2.15) : 0;
          pearl(x * (1 - close), y, 14 + 112 * close - 10 * join);
          layer(E(1.9, 2.8) * (1 - join), () => {
            g.translate(x, y);
            crystal(45, t * 0.8);
          });
        });
        for (const side of [-1, 1]) {
          let last = [x, 0];
          for (let i = 1; i <= 40; i++) {
            const f = (i / 40) * reach,
              q = [x * (1 - f), side * 32 * sin((f * tau) / 4) * bridge];
            line(last, q, "#f6cc99");
            last = q;
          }
          if (reach > 0 && reach < 1) point(...last, 2);
        }
        if (bridge)
          point(x * (1 - meet), -32 * sin((meet * tau) / 4) * bridge, 4);
      }
      layer(join, () => crystal(84, t * 0.5, join));
      for (const sign of [-1, 1]) if (t >= 6) point(sign * offset, 0, 4);
    }
    function life(t, E) {
      const tri = [
          [0, -76],
          [-73, 51],
          [73, 51],
        ],
        tip = at([26, 64], tri[2], E(2, 2.7));
      layer(1 - E(5, 5.8), () => {
        point(...tri[0], 4);
        for (const dest of [tip, tri[1]]) {
          const q = at(tri[0], dest, E(0.94, 1.9));
          line(tri[0], q, "#9deaff");
          point(...q, 2);
        }
        for (let i = 0; i < 5; i++) {
          const k = E(3 + i * 0.1, 3.54 + i * 0.1);
          line(
            tri[1],
            at(tri[1], [73, 51 + i * 10 * (1 - E(3.45, 4))], k),
            "#96cfff90",
          );
        }
        layer(E(3.5, 4), () => poly(tri, "#449dff70"));
        layer(E(4, 4.8), () =>
          poly(
            tri.map(([x, y]) => [x * 0.46 + 82, y * 0.46 - 23]),
            "#80eafa80",
          ),
        );
      });
      layer(E(5, 5.75), () =>
        solid(
          vertices,
          t < 6 ? triangles.filter((f) => f.includes(0)) : triangles,
          blue,
          106,
          (1 - E(5, 6.85)) * 0.94,
          0,
          -tau / 10,
        ),
      );
    }
    function clock(t, E, aligned) {
      const face = ring(5, 104, -tau / 10),
        orbit = (tau * (t - 2)) / 1.98,
        open = E(3.85, 4.5),
        last = E(5.65, 6.9);
      layer(1 - open, () => {
        face.forEach((q, i) =>
          line(
            q,
            at(
              q,
              face[(i + 1) % 5],
              aligned ? 1 : E(i * 0.17, i * 0.17 + 0.17),
            ),
            "#c69aff",
          ),
        );
        point(0, 0, 3);
        layer(E(0.9, 1.68), () => {
          g.rotate(t * 0.78);
          poly(face, "#987ae428");
          line([0, 0], polar(77, t * 0.59), "#ffd981");
        });
        layer(E(1.9, 2.32), () => {
          const [x, y] = polar(94, orbit);
          glow(x, y, 36, "#fff0ab66");
          circle(x, y, 13, "#ffeed5");
          g.save();
          g.clip();
          circle(x + 26 * sin(orbit * 0.5), y, 13, "#161031");
          g.restore();
          for (let i = 0; i < 5; i++) {
            let [a, b] = polar(56, (i * tau) / 5);
            g.save();
            g.translate(a, b);
            g.rotate((i * tau) / 5);
            g.beginPath();
            g.ellipse(0, -6, 3, 9, 0, 0, tau);
            g.fillStyle = "#b6efb8";
            g.fill();
            g.restore();
          }
          point(...polar(43 + 9 * t, orbit * 0.54), 2);
        });
      });
      layer(open, () =>
        solid(
          centers,
          dual,
          violet,
          117,
          (1 - last) * (t - 4) * 1.7,
          (1 - last) * 0.41,
        ),
      );
      layer(E(4.9, 5.34) * (1 - last), () => {
        glow(0, 0, 101, "#ffce73e0");
        for (const x of [-13, 13]) {
          poly(
            [
              [x - 4, -10],
              [x + 4, -10],
              [x * 2 + 5, 46],
              [x * 2 - 4, 46],
            ],
            "#200d41",
            "#15082a",
          );
          circle(x, -14, 5, "#fff0cc");
        }
      });
      layer(last, () => {
        poly(ring(5, 82, tau / 10), "#f4bbfd48");
        point(0, 0, 4);
      });
    }
    return (pillar, i, u, aligned) => {
      const d = Math.min(devicePixelRatio, 2),
        size = Math.round(canvas.clientWidth * d);
      if (!size) return;
      if (canvas.width !== size) canvas.width = canvas.height = size;
      g.setTransform(size / 340, 0, 0, size / 340, size / 2, size / 2);
      g.clearRect(-171, -171, 342, 342);
      const t = Math.min(7, i + u),
        E = (a, b) => ramp(t, a, b);
      glow(
        0,
        0,
        170,
        ["#643aa87a", "#98245c80", "#3a318aff", "#004974ba", "#6a37a579"][
          pillar
        ],
      );
      for (const [x, y, h] of stars)
        circle((x - 0.5) * 326, (y - 0.5) * 326, h * 0.85, "#eae8ff80");
      for (const a of ring(6, 74)) circle(...a, 74, "#b894fa38", false);
      circle(0, 0, 74, "#b894fa38", false);
      g.save();
      [world, hope, network, life, clock][pillar](t, E, aligned);
      g.restore();
      if (i === 7) point(0, 0, 3);
    };
  })();
  // Scene-local captions double as the transcript. There is no recorded voice track.
  const lines = [
    ["The Arcanum", "For Human Being."],
    ["Have you ever wondered","what lies within you?"],
    ["A universe of possibilities,","and one life to explore them.","What gives your life meaning?","What stirs the light within?","You needn’t know the answers yet."],
    ["Come…","Let’s explore together."],
    ["Each of us carries a thread.", "What could we weave together?"],
    [
      "Here, the sun is setting. Elsewhere, it rises.",
      "And all that distance fits",
    ],
    ["right here, in the palm of your hand.", "Come and see."],
  ];
  const names = cards.map((card) => card.textContent.trim());
  const anchors = [
    "home",
    "within",
    "choices",
    "discover",
    "connection",
    "journeys",
    "download",
  ];
  const frames = [0, 1.1, 3, 3.12, 4.12, 5.1, 6];
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const rail = $("rail"),
    explored = new Set(),
    visited = new Set();
  const steps = lines.map(([title], i) => {
    const button = document.createElement("button");
    button.setAttribute("aria-label", i === 3 ? "Discover" : title);
    if (i === 3) button.id = "sun";
    button.onclick = () => visit(i, true);
    rail.append(button);
    return button;
  });
  // The eight face coordinates are shared by the gem and the progress light.
  const band = [
    "1,1,1",
    "1,-1,-1",
    "-1,-1,1",
    "-1,1,-1",
    "1,-1,1",
    "1,1,-1",
    "-1,1,1",
    "-1,-1,-1",
  ].map((key) => hues[key]);
  const progress = PILLARS.map(() => ({ at: 0, seen: 0 }));
  // The edge represents the number of unique movements seen this visit.
  const rims=cards.map(card=>{
    const overlay=svg(card,"svg",{class:"progress-edge","aria-hidden":"true",focusable:"false"});
    const rect=svg(overlay,"rect",{width:"100%",height:"100%",rx:22,ry:22,pathLength:7,fill:"none",stroke:"#ffda87","stroke-dasharray":"0 7"});
    return {rect,description:card.getAttribute("aria-description")};
  });
  function trackReading(i,seen){
    const viewed=seen.toString(2).split("1").length-1;
    const {rect,description}=rims[i];
    rect.setAttribute("stroke-dasharray",viewed===7?"none":viewed+" 7");
    cards[i].dataset.movements=viewed;
    cards[i].setAttribute("aria-description",[description,viewed+" of 7 movements viewed"].filter(Boolean).join(". "));
  }
  function collect(i) {
    if (explored.has(i)) return;
    explored.add(i);
    const n = explored.size,
      tones = band.slice(0, [0, 2, 4, 5, 7, 8][n]);
    stage.style.setProperty("--field", String(0.15 + 0.17 * n));
    stage.style.setProperty(
      "--tones",
      "conic-gradient(from 25deg," + tones.concat(tones[0]).join() + ")",
    );
    stage.style.setProperty("--rail", "linear-gradient(" + tones.join() + ")");
    cards[i].classList.add("visited");
    steps[3].classList.add("lit");
    if(n===5)steps[3].classList.add("complete");
    steps[3].setAttribute(
      "aria-label",
      "Discover, " + n + " of 5 readings completed",
    );
    status.textContent = n + " of 5 readings completed.";
  }
  let tilt = 0,
    lastTilt = -1;
  function around(v, axis, a) {
    const c = Math.cos(a),
      s = Math.sin(a);
    return add(
      add(mul(v, c), mul(cross(axis, v), s)),
      mul(axis, dot(axis, v) * (1 - c)),
    );
  }
  function turnVertex(v) {
    const reveal = motion.matches ? 0 :
      .243*ramp(position,1.822,1.904)-.334*ramp(position,1.904,1.965)+.091*ramp(position,1.965,2);
    return around(around(v, camera.up, reveal), camera.right, -.89 * tilt);
  }
  const solidHope = svg(solids, "g", {
    "stroke-linejoin": "round",
    stroke: "#fff1fc",
    "stroke-width": 1.9,
  });
  // Match the native front-face ink and incidence model with a softly lit
  // glass face and an inset rim. The pearl is drawn behind these planes.
  const planes = baseMesh.coreFaces.map((f,i) => {
    const color=hues[f.sign.join(",")];
    const id="glass-"+i;
    const fill=gradient(id,[mix(color,.74),mix(color,.43),mix(color,.21),mix(color,.32)],true);
    const light=$(id);
    light.setAttribute("gradientUnits","userSpaceOnUse");
    light.setAttribute("r",radius*1.58);
    const el=svg(solidHope,"polygon",{fill});
    const rim=svg(solidHope,"polygon",{fill:"none",stroke:"#eedaff","stroke-width":1.45,"stroke-opacity":.33});
    return {...f,el,rim,light};
  });
  let spin = 0,
    drag = null,
    easeX = 0,
    easeY = 0,
    lastSpin = 0,
    spinFrame = 0;
  function spinHope(now) {
    spinFrame = 0;
    const handlingSeed=position===2 && scene===2;
    const active =
      (handlingSeed || (position===3 && scene===3)) &&
      !document.hidden &&
      !motion.matches &&
      !reading.open;
    const dt = lastSpin ? clamp(now - lastSpin, 0, 80) : 0;
    lastSpin = active ? now : 0;
    if (active) {
      if(!handlingSeed)spin = (spin + dt * 0.00064) % tau;
      const m = 1 - Math.exp(-dt / (drag ? 55 : 235));
      easeX += ((drag?.x || 0) - easeX) * m;
      easeY += ((drag?.y || 0) - easeY) * m;
    }
    if(handlingSeed && !drag && Math.abs(easeX)+Math.abs(easeY)<.0001)easeX=easeY=0;
    const touch=motion.matches?0:ramp(position,1.87,2)*(1-ramp(position,3,3.2));
    const vertices = baseMesh.vertices.slice(0, 6).map((v) => {
      const view = turnVertex(
        around(v, [0, 0, 1], (motion.matches ? 0 : .21 * Math.sin(spin)) * tilt),
      );
      const yaw = around(view, camera.up, easeX * touch);
      return project(around(yaw, camera.right, easeY * touch));
    });
    if(position===2 || (touch>0 && (easeX || easeY))){
      vertices.forEach(([x,y],i)=>{
        points[i].setAttribute("cx",x);
        points[i].setAttribute("cy",y);
        spokes[i].setAttribute("d","M500 500L"+x+" "+y);
      });
      edges.forEach(({el},i)=>el.setAttribute("d","M"+baseMesh.coreEdges[i].map(k=>vertices[k].slice(0,2).join(" ")).join("L")));
    }
    for (const f of planes) {
      const vs = f.vertices.map((i) => vertices[i]);
      const [x, y, z] = vs;
      // Undo the projection scale before calculating incidence.
      const vector=(pt)=>[(pt[0]-x[0])/camera.scale,(pt[1]-x[1])/camera.scale,pt[2]-x[2]];
      const normal=cross(vector(y),vector(z));
      const facing=normal[2]<-1e-6;
      f.el.style.display=f.rim.style.display=facing?"":"none";
      if(!facing)continue;
      const n=norm(normal),incidence=-n[2];
      const faceCenter=mul(add(add(x,y),z),1/3);
      f.el.setAttribute("points",vs.map(v=>v.slice(0,2).join(",")).join(" "));
      f.rim.setAttribute("points",vs.map(v=>add(mul(v,.93),mul(faceCenter,.07)).slice(0,2).join(",")).join(" "));
      f.el.style.strokeOpacity=.48+.41*incidence;
      f.el.style.strokeWidth=2.15+.88*incidence;
      f.el.style.fillOpacity=.70+.10*incidence;
      f.light.setAttribute("cx",faceCenter[0]-radius*(.46+.44*n[0]));
      f.light.setAttribute("cy",faceCenter[1]-radius*(.50+.42*n[1]));
    }
    if (active && (!handlingSeed || drag || easeX || easeY)) spinFrame = requestAnimationFrame(spinHope);
  }
  function wake() {
    cancelAnimationFrame(spinFrame);
    lastSpin = 0;
    if (tilt > 0 || position===2) spinHope(performance.now());
  }
  document.addEventListener("visibilitychange", wake);
  const rear = $("rear"),
    artwork = $("artwork");
  const backs = cards.map(() => {
    const back = document.createElement("div");
    back.className = "orbit-card reverse";
    rear.append(back);
    return back;
  });
  let layout;
  function measure() {
    const w = stage.clientWidth,
      h = stage.clientHeight,
      land = h <= 485 && w > h;
    const unit = artwork.clientWidth;
    layout = {
      w,
      h,
      unit,
      land,
      cx: land ? w * 0.29 : w * 0.5,
      cy: h * (land ? 0.57 : 0.505),
      rx: Math.min(w * (land ? 0.224 : 0.414), unit * 0.5),
      ry: Math.min(h * 0.159, w * 0.27),
    };
    if (land) {
      layout.rx = w * 0.203;
      layout.ry = h * 0.165;
    }
  }
  measure();
  // A single tangent construction from the first pair of strokes through the orbit.
  // A reflection of the same light comes through the growing faces before
  // the pearl changes stacking order. No extra sphere or independent motion.
  pearl.id="central-light";
  const reflected=svg(art,"use",{href:"#central-light","pointer-events":"none"});
  function aperture(q,p){
    const enclosing=beyond(q,p);
    const {h,unit,cy,rx,ry,land}=layout;
    const middle=50-(land?6:10)*tilt-(land?0:9)*ramp(p,5.12,6);
    artwork.style.top=middle+"%";
    artwork.style.setProperty("top",middle+"%",land?"important":"");
    const shift=tilt*(cy-h*middle/100)*1000/unit;
    const open=ramp(p,.25,.66),circle=ramp(p,1.25,1.70);
    const w0=1.45*(pearlSize(p)+3.5)+(422-1.45*(pearlSize(p)+3.5))*ramp(p,.12,.55);
    const w1=w0+(enclosing-w0)*circle;
    const width=w1+((rx*1000)/unit-w1)*tilt;
    const tangent=pearlSize(p)+3.5;
    const h1=tangent+(216-tangent)*open;
    const height=h1+(enclosing-h1)*circle;
    const hh=height+((ry*1000)/unit-height)*tilt;
    const x=500,y=500+shift,k=.55228475;
    const vertical=k*hh*circle;
    const shoulder=width*(k+(1-k)*.48*(1-open));
    // Joined ends and an exact reflection across the horizontal axis.
    lids.setAttribute("d",[
      "M",x-width,y,
      "C",x-width,y-vertical,x-shoulder,y-hh,x,y-hh,
      "S",x+width,y-vertical,x+width,y,
      "C",x+width,y+vertical,x+shoulder,y+hh,x,y+hh,
      "S",x-width,y+vertical,x-width,y,"Z"
    ].join(" "));
    eye.style.strokeWidth=7;
    if(q<=3.4)eye.style.opacity=ramp(p,.12,.23)*(1-.79*circle)+tilt*.19;
    const facet=ramp(p,2.74,3)*(1-ramp(p,3.12,3.46));
    solidHope.style.opacity=facet;
    shell.style.opacity=ramp(p,3.12,3.43);
    // Rear ink retreats behind glass while the near edges remain luminous.
    const glass=facet*.88;
    core.style.opacity=(1-tilt)*(1-glass);
    rays.style.opacity*=1-glass;
    bloom.style.opacity*=1-.16*tilt;
    // A single center light, viewed through the glass. On leaving the
    // octahedron its facets thin away and reveal the same pearl.
    const inside=facet;
    reflected.style.opacity=p>3.12 && inside>0 ? 1-inside : 0;
    if(inside>0&&pearl.nextElementSibling!==solids)art.insertBefore(pearl,solids);
    if(!inside&&pearl.previousElementSibling!==phone)art.insertBefore(pearl,phone.nextSibling);
    if(facet>0){cancelAnimationFrame(spinFrame);spinHope(performance.now())}
    else{cancelAnimationFrame(spinFrame);lastSpin=0}
  }
  const world=$("world");
  // The twelve second-ring centers are intersections of neighboring
  // equal-radius circles. Keep the lights in the same rotated lattice.
  const newStars=svg(art,"g",{id:"flower-lights","pointer-events":"none"});
  const crossings=outer.map(([f])=>{
    const point=svg(newStars,"g",{transform:"translate("+f.x+" "+f.y+")"});
    svg(point,"circle",{r:13,fill:"#ffe6b8",opacity:.21});
    svg(point,"circle",{r:5.6,fill:"#fff5de",stroke:"#ffeaca","stroke-width":1});
    return point;
  });
  const movingLights=svg(art,"g",{id:"anchor-lights","pointer-events":"none"});
  points.forEach(el=>movingLights.append(el));
  const shade=svg(world,"circle",{cx:500,cy:500,r:126.96,fill:"#090827",stroke:"none"});
  const watermark=svg(art,"g",{id:"earth-mark",fill:"none",stroke:"#efdfff","stroke-width":4,"stroke-linecap":"round"});
  svg(watermark,"path",{d:"M500 645 A145 145 0 1 1 645 500 M300 500H700 M500 300V700 M372 372L628 628"});
  // Pin the links to interior points of the actual land silhouettes, in
  // globe-local coordinates. The outer world transform is shared throughout.
  const lights=svg(world,"g",{id:"points-of-light",fill:"none",stroke:"#c9eaff","stroke-width":.63});
  const routes=[
    [[423,434],[451,421],[482,445],[447,469]],
    [[456,511],[477,533],[466,566]],
    [[531,429],[559,418],[592,448]],
    [[538,452],[532,492],[546,515],[536,540]],
    [[589,561],[598,567]]
  ];
  // Minimum total squared travel, matching the original six vertices
  // and then their six doubled projections to unique land positions.
  const sites=routes.flat();
  const destinations=[5,11,12,3,2,13,4,9,14,0,7,6];
  const splitFrom=[[0,1],[7,8],[11,10],[14,15]];
  const tips=baseMesh.vertices.slice(0,6).map(v=>{
    const [x,y]=project(v,2*camera.scale);
    const index=outer.findIndex(([f])=>{
      const dx=f.x-500,dy=f.y-500;
      return Math.hypot(500+dx*Math.cos(tau/12)-dy*.5-x,500+dy*Math.cos(tau/12)+dx*.5-y)<.001;
    });
    return crossings[index];
  });
  const leads=[...points,...tips];
  leads.forEach((el,i)=>el.dataset.site=destinations[i]);
  const extensions=splitFrom.map(([from,to])=>{
    const line=svg(lights,"line",{opacity:.39});
    const lamp=svg(lights,"g",{stroke:"none","data-branch":to});
    svg(lamp,"circle",{r:3.8,fill:"#c6f6ff",opacity:.16});
    svg(lamp,"circle",{r:1.46,fill:"#fff7dc"});
    return {from,to,line,lamp};
  });
  const links=[];
  for(const route of routes){
    for(let i=1;i<route.length;i++){
      const a=route[i-1],b=route[i];
      if(splitFrom.some(([m,n])=>[a,b].includes(sites[m])&&[a,b].includes(sites[n])))continue;
      links.push(svg(lights,"line",{x1:a[0],y1:a[1],x2:b[0],y2:b[1],opacity:.39}));
    }
  }
  // All positions are functions of the same scene clock. Reverse motion
  // retraces the paths even if interrupted before Earth has resolved.
  function alignLights(q,earth,unit,globe,capture){
    const fade=1-ramp(capture,0,.64);
    movingLights.style.opacity=fade;
    newStars.style.opacity=q>3.4?fade:0;
    lights.style.opacity=fade;
    if(q<=3.4){
      movingLights.setAttribute("transform",solids.getAttribute("transform"));
      points.forEach(p=>p.setAttribute("r",8));
      return;
    }
    movingLights.removeAttribute("transform");
    const t=ramp(earth,0,.82),zoom=globe/126.96;
    leads.forEach((el,i)=>{
      const [sx,sy]=project(baseMesh.vertices[i%6],camera.scale*unit*(i<6?1:2));
      const [u,v]=sites[destinations[i]];
      const x=sx+(500+(u-500)*zoom-sx)*t;
      const y=sy+(500+(v-500)*zoom-sy)*t;
      const size=1.46*zoom;
      if(i<6){
        el.setAttribute("cx",x);el.setAttribute("cy",y);
        el.setAttribute("r",8+(size-8)*t);
      }else{
        el.setAttribute("transform","translate("+x+" "+y+") scale("+(1+(size/5.6-1)*t)+")");
      }
    });
    const branch=ramp(earth,.82,1);
    for(const {from,to,line,lamp} of extensions){
      const [x,y]=sites[from],[u,v]=sites[to];
      const a=x+(u-x)*branch,b=y+(v-y)*branch;
      line.setAttribute("x1",x);line.setAttribute("y1",y);
      line.setAttribute("x2",a);line.setAttribute("y2",b);
      lamp.setAttribute("transform","translate("+a+" "+b+") scale("+Math.sqrt(branch)+")");
    }
    for(const link of links)link.style.opacity=.39*branch;
  }
  const path=svg(art,"circle",{id:"star-orbit",cx:500,cy:500,fill:"none",stroke:"#f9db94","stroke-width":2});
  const star=svg(art,"g",{id:"traveler","stroke-linejoin":"round"});
  const halo=gradient("halo",["#fffede","#ffe9a465","#ffdc7800"],true);
  for(const attr of ["cx","cy","r"])$("halo").setAttribute(attr,".5");
  svg(star,"circle",{r:47,fill:halo});
  const silhouette=Array.from({length:12},(_,i)=>{
    const a=i*tau/12-Math.PI/2,r=i%2?12:25;
    return [r*Math.cos(a),r*Math.sin(a)].join(",");
  });
  const sunlight=gradient("sunlight",["#fffefa","#fff3d9","#ffcf8a","#d88460","#ffe5a8"],true);
  const heart=gradient("sunheart",["#ffffff","#fffef6eb","#fffce57d","#fff7de00"],true);
  for(const key of ["cx","cy","r"])$("sunheart").setAttribute(key,".5");
  svg(star,"polygon",{points:silhouette.join(" "),fill:sunlight,stroke:"#ffe7b7","stroke-width":1.1});
  svg(star,"circle",{r:14,fill:heart});
  // Soften the outside of the Flower without interrupting the shared boundary.
  const soft=svg(defs,"radialGradient",{id:"petal-fade"});
  for(const [offset,opacity] of [[0,1],[.57,.93],[.84,.47],[1,.13]])
    svg(soft,"stop",{offset,"stop-color":"white","stop-opacity":opacity});
  const mask=svg(defs,"mask",{id:"petals","maskUnits":"userSpaceOnUse",x:0,y:0,width:1000,height:1000});
  svg(mask,"circle",{cx:500,cy:500,r:3*radius,fill:"url(#petal-fade)"});
  let phase=0,lastOrbitTime=null,orbitLoop=0,departed=null;
  const basePhase=-1.02;
  function traveler(angle,dist,scale){
    star.setAttribute("transform","translate("+(500+dist*Math.cos(angle))+" "+(500+dist*Math.sin(angle))+") scale("+scale+")");
    $("dusk").setAttribute("transform","rotate("+(angle*180/Math.PI)+" 500 500)");
  }
  function suspendPhase(){
    if(position===5)departed=phase;
    cancelAnimationFrame(orbitLoop);orbitLoop=0;lastOrbitTime=null;
  }
  function orbitClock(time){
    orbitLoop=0;
    if(position!==5||scene!==5||motion.matches||document.hidden){lastOrbitTime=null;return}
    if(lastOrbitTime!==null)phase=(phase+clamp(time-lastOrbitTime,0,150)*tau/17200)%tau;
    lastOrbitTime=time;
    traveler(basePhase+phase,370,1);
    orbitLoop=requestAnimationFrame(orbitClock);
  }
  document.addEventListener("visibilitychange",()=>{
    suspendPhase();
    if(!document.hidden&&position===5&&scene===5)orbitClock(performance.now());
  });
  function beyond(q,p){
    const unfold=ramp(q,3.4,3.97),earth=ramp(p,4.38,5),capture=ramp(p,5.12,6);
    const globe=335-251*capture;
    const flowerRadius=radius*2*1.18+(414-radius*2*1.18)*unfold;
    const boundary=flowerRadius+(globe-flowerRadius)*earth;
    let latticeScale=1.18;
    if(q>3.4){
      const stretch=1.18+(414/(3*radius)-1.18)*unfold;
      // Keep all projections in the same chart until the globe covers them.
      const unit=stretch+(335/(3*radius)-stretch)*earth;
      bloom.setAttribute("transform",centered(unit)+" rotate(30 500 500)");
      bloom.setAttribute("mask","url(#petals)");
      latticeScale=unit;
      bloom.style.opacity=(.32+.42*unfold)*(1-earth);
      for(const [i,[f,node]] of outer.entries()){
        const part=ramp(q,3.43+.012*(i%3),3.9+.008*(i%3));
        node.setAttribute("r",f.radius*(.24+.76*part));node.style.opacity=.83*part;
        node.style.strokeDashoffset=1-part;
        const radial=Math.hypot(f.x-500,f.y-500)/radius;
        const arrival=radial<1.9?.67:.83;
        crossings[i].style.opacity=radial>1.9?ramp(part,arrival,arrival+.16):0;
      }
      solids.setAttribute("transform",centered(unit*(1-.43*earth)*(1-capture)+.28*capture));
      solids.style.opacity=1-.79*earth-.012*capture;
      eye.style.opacity=(.21+.43*Math.sin(Math.PI*unfold))*(1-.28*earth)*(1-capture);
      eye.style.strokeWidth=7;
      lids.setAttribute("stroke",unfold>0&&unfold<1?"#ffdfaf":prism);
      lids.style.filter=unfold>0&&unfold<1?"drop-shadow(0 0 7px #ffceb5)":"";
    }else{
      bloom.removeAttribute("mask");
      lids.removeAttribute("stroke");lids.style.filter="";
    }
    world.style.opacity=earth;
    world.setAttribute("transform",centered(globe/126.96));
    shade.style.opacity=.396*(1-capture)+.084*capture;
    $("earth").style.filter=capture>0?"saturate("+(1-.15*capture)+")":"";

    watermark.style.opacity=.33*earth*(1-capture);
    alignLights(q,earth,latticeScale,globe,capture);
    for(const layer of [watermark])layer.setAttribute("transform",centered(globe/335));
    phone.setAttribute("transform","translate(0 "+(118*(1-capture))+")");
    const orbitRadius=370*globe/335;
    path.setAttribute("r",orbitRadius);
    const visible=ramp(p,4.62,4.95);
    path.style.opacity=.69*visible*(1-ramp(capture,.05,.53));
    // Stay on the circumference at full radius. Inward progress is a function
    // of the globe's contraction, never of elapsed time or scroll velocity.
    const home=ramp(capture,.045,.946);
    star.style.opacity=visible*(1-ramp(capture,.878,1));
    // Ease into full daylight with the final part of the traveler's approach.
    // This uses the same position on the way out, independent of elapsed time.
    $("dusk").style.opacity=1-ramp(home,.36,1);
    if(q===5&&departed!==null){phase=departed;departed=null}
    traveler(basePhase+phase-1.72*(1-earth),orbitRadius*(1-home),1-.63*home);
    if(q===5&&scene===5&&!orbitLoop&&!motion.matches)orbitLoop=requestAnimationFrame(orbitClock);
    if(q!==5){cancelAnimationFrame(orbitLoop);orbitLoop=0;lastOrbitTime=null}
    return boundary;
  }
  let scene = 0,
    position = 0,
    frame = 0,
    selected = 0,
    orbitFrame = 0,
    offset = 0,
    entrance = 1;
  function paint(q) {
    position = q;
    const j = Math.min(5, Math.floor(q)),
      t = q - j;
    // Preserve the tilt interval. A separate turn then admits each
    // card at the left edge. No elapsed-time loop is needed to unwind it.
    tilt=ramp(q,2,2.37)*(1-ramp(q,3.06,3.24));
    const u=clamp((q-2.39)/.61);
    entrance=q>=3 ? 1 : .46*u+.54*smooth(u);
    const reveal=ramp(q,2.39,2.444)*(1-ramp(q,3,3.1));
    if (reveal>0) orbitAt(offset);
    for(const el of [$("deck"),rear]){
      el.hidden=reveal<=0;
      el.style.opacity=reveal;
    }
    $("deck").inert=scene!==3||q!==3;
    // Restore and hold exactly the Seed pose before the Flower starts to grow.
    const p=q>3&&q<4
      ?3+.12*(1-ramp(q,3.06,3.24))+.12*ramp(q,3.40,3.47)+.66*ramp(q,3.47,3.97)+.34*ramp(q,3.97,4)
      :j===1?1.1+.26*ramp(t,0,.12)+.49*ramp(t,.12,.44)+.50*clamp((t-.44)/.145)+.65*clamp((t-.585)/.285):frames[j]+(frames[j+1]-frames[j])*smooth(t);
    if(q>3.24&&q<4)lastProgress=-1;
    render(p);
    aperture(q,p);
    // Keep the six Seed crossings visible until all facets meet.
    points.forEach(
      (node) =>
        (node.style.opacity =
          ramp(p, 2.34, 2.4) * (1 - tilt)),
    );
  }
  // Local scratch performance. Each row gives scene, caption onset,
  // recording offset and duration, in milliseconds. No speech service.
  const takes = [[1,480,0,2164],[1,2720,2258,2281],[2,400,4633,3011],[2,3500,7738,2665],[2,6340,10497,2375],[2,9240,12966,2447],[2,12140,15507,2988],[3,300,18589,1245],[3,1770,19928,2271]];
  const audioURL="/experience/v07/hope.3c4c3b24acc3.mp3";
  const sound=$("hope-sound"), replay=$("hope-replay"), controls=$("hope-controls");
  const entered=new Set();
  let context, recording, fetching, session=0, generation=0, optIn=false, ready=false, timer=0;
  let sources=[];
  function stopVoice(){
    for(const node of sources){
      try{node.stop()}catch{}
      node.disconnect();
    }
    sources=[];
  }
  function silence(){
    generation++;
    clearTimeout(timer);
    stopVoice();
  }
  function reflectVoice(){
    sound.setAttribute("aria-pressed",String(optIn));
    $("sound-label").textContent=optIn?(ready?"Voice on":"Loading…"):"Voice off";
    $("replay-label").textContent=optIn?"Hear again":"Replay";
    replay.setAttribute("aria-label",optIn?"Hear Hope again":"Replay captions");
  }
  function unavailable(){
    optIn=false;ready=false;session++;
    stopVoice();reflectVoice();
    $("sound-label").textContent="Retry voice";
    status.textContent="Voice unavailable. Captions remain on.";
  }
  async function enableVoice(){
    // Resume from a user gesture, before starting the same-origin request.
    const request=++session, startScene=scene, which=generation;
    optIn=true;ready=false;reflectVoice();
    try{
      if(!context || context.state==="closed")context=new AudioContext();
      const running=context.resume();
      if(!recording && !fetching){
        fetching=fetch(audioURL,{credentials:"same-origin"})
          .then(response=>{
            if(!response.ok)throw Error("No local recording");
            return response.arrayBuffer();
          }).then(data=>context.decodeAudioData(data))
          .then(value=>{recording=value})
          .finally(()=>{fetching=null});
      }
      let watchdog;
      try{
        await Promise.race([Promise.all([running,fetching]),new Promise((_,reject)=>{
          watchdog=setTimeout(()=>reject(Error("Audio unavailable")),10000);
        })]);
      }finally{clearTimeout(watchdog)}
      if(request!==session || !optIn)return;
      if(context.state!=="running")throw Error("Playback paused");
      ready=true;reflectVoice();
      if(!document.hidden && which===generation && startScene===scene && scene>0 && scene<=3 && !reading.open) cue(scene,true);
    }catch{if(request===session)unavailable()}
  }
  function cue(i,explicit=false){
    silence();
    const token=generation;
    const narrated=i>0 && i<=3, first=!entered.has(i);
    entered.add(i);
    stage.dataset.cue=anchors[i];
    stage.dataset.mode=explicit?"replay":first?"guided":"captions";
    controls.hidden=i>3;
    replay.hidden=!narrated;
    if(!narrated){
      $("lead").textContent=lines[i][0];
      $("reply").textContent=lines[i][1];
      return;
    }
    $("reply").textContent="";
    const score=takes.filter(t=>t[0]===i);
    const play=(first||explicit)&&optIn&&ready&&!document.hidden;
    if(play && context.state!=="running")unavailable();
    const speak=play&&ready;
    const origin=speak?context.currentTime:0;
    const start=performance.now();
    function present(index){
      if(token!==generation || i!==scene || reading.open || document.hidden)return;
      $("lead").textContent=lines[i][index];
      if(index+1<score.length){
        const elapsed=performance.now()-start;
        timer=setTimeout(()=>present(index+1),Math.max(0,score[index+1][1]-elapsed));
      }
    }
    present(0);
    if(speak){
      try{
        for(const [,at,offset,duration] of score){
          const node=context.createBufferSource();
          node.buffer=recording;node.connect(context.destination);
          sources.push(node);
          node.start(origin+(at+90)/1000,offset/1000,duration/1000);
        }
      }catch{unavailable()}
    }
  }
  sound.onclick=()=>{
    if(!optIn){enableVoice();return}
    session++;optIn=false;ready=false;stopVoice();reflectVoice();
  };
  replay.onclick=()=>{
    if(scene<1 || scene>3 || reading.open)return;
    if(optIn && (!ready || context.state!=="running")){enableVoice();return}
    cue(scene,true);
  };
  function leaveNarration(){
    silence();
    if(scene>0 && scene<=3)$("lead").textContent=lines[scene].at(-1);
  }
  document.addEventListener("visibilitychange",()=>{if(document.hidden)leaveNarration()});
  window.addEventListener("pagehide",leaveNarration);
  reflectVoice();

  // Milliseconds against the existing geometric progress. The same knots
  // map both directions so an interrupted gesture never resets a pose.
  const lengths=[6800,15500,4140,5210,3200,2650];
  const tempo=[
    [[0,0],[.20,540],[.58,4480],[.71,5230],[.86,6090],[1,6800]],
    [[0,0],[.12,1050],[.44,5580],[.585,6760],[.87,11820],[1,15500]]
  ];
  const stops=lengths.reduce((times,n)=>times.concat(times.at(-1)+n),[0]);
  function convert(index,value,reverse){
    const nodes=tempo[index];
    if(!nodes)return reverse?value/lengths[index]:value*lengths[index];
    const a=Number(reverse),b=1-a;
    for(let i=1;i<nodes.length;i++){
      const lo=nodes[i-1],hi=nodes[i];
      if(value<=hi[a])return lo[b]+(hi[b]-lo[b])*clamp((value-lo[a])/(hi[a]-lo[a]));
    }
    return nodes.at(-1)[b];
  }
  function clockAt(q){
    const segment=Math.min(Math.floor(q),5);
    return stops[segment]+convert(segment,q-segment,false);
  }
  function positionAt(ms){
    const segment=lengths.findIndex((_,i)=>ms<=stops[i+1]);
    return segment<0?6:segment+convert(segment,ms-stops[segment],true);
  }
  function move(target,instant){
    cancelAnimationFrame(frame);
    suspendPhase();
    lastSpin=0;
    if(instant||motion.matches||position===target){
      paint(target);
      return;
    }
    // Reversals continue at the last painted time on the same curve. A delayed
    // frame cannot jump the intervening geometry or the recognition interval.
    let at=clockAt(position),last=performance.now();
    const end=stops[target],direction=Math.sign(end-at);
    const step=(time)=>{
      // Stay aligned with the caption and audio clocks during the opening.
      const elapsed=clamp(time-last,0,target<=3 && direction===1 ? Infinity : 180);
      last=time;
      at+=direction*Math.min(elapsed,Math.abs(end-at));
      if(Math.abs(end-at)<.001){paint(target);frame=0;return}
      paint(positionAt(at));
      frame=requestAnimationFrame(step);
    };
    frame=requestAnimationFrame(step);
  }
  function visit(i, instant = false, write = true) {
    if (reading.open || help.open) return;
    if (busy) {
      interrupt();
      history.replaceState(null, "", "#discover");
    }
    drag = null;
    cancelAnimationFrame(orbitFrame);
    orbitFrame = 0;
    if(instant || Math.abs(i-scene)>1)easeX=easeY=0;
    scene = clamp(i, 0, 6);
    stage.dataset.scene = scene + 1;
    visited.add(scene);
    steps.forEach((el, j) => {
      el.classList.toggle("seen", visited.has(j));
      el.setAttribute("aria-description", visited.has(j) ? "Visited" : "Not visited");
      if (j === scene) el.setAttribute("aria-current", "step");
      else el.removeAttribute("aria-current");
    });
    for(const el of [$("lead"),$("reply"),$("get-current")])
      el.getAnimations().forEach(animation=>animation.cancel());
    cue(scene);
    if (scene === 3) orbitAt(selected);
    $("get-current").hidden = scene !== 6;
    $("forward").hidden = scene === 6;
    if (!instant && !motion.matches) {
      for (const part of [$("lead"), $("reply"), $("get-current")]) {
        if(scene>0 && scene<=3 && part===$("reply"))continue;
        part.getAnimations().forEach((a) => a.cancel());
        part.animate([{ opacity: 0 }, { opacity: 1 }], {
          delay: part === $("lead") ? 90 : 450,
          duration: 540,
          fill: "backwards",
        });
      }
    }
    if (write)
      history.replaceState(
        null,
        "",
        location.pathname + location.search + "#" + anchors[scene],
      );
    move(scene, instant);
  }
  function advance(delta) {
    if (scene + delta < 0 || scene + delta > 6) return;
    const focus =
      stage.contains(document.activeElement) &&
      !rail.contains(document.activeElement);
    visit(scene + delta);
    if (focus) steps[scene].focus({ preventScroll: true });
  }
  $("forward").onclick = () => advance(1);
  let trip = 0,
    busy = false,
    free = false,
    fold = null;
  function orbitAt(index) {
    offset = index;
    const { cx, cy, rx, ry, land } = layout;
    const deck = $("deck");
    const dx = cx - stage.clientWidth / 2,
      dy = cy - stage.clientHeight / 2;
    deck.style.setProperty(
      "--controls-y",
      land ? "73%" : ((cy + ry) / layout.h) * 100 + "%",
    );
    cards.forEach((card, i) => {
      // Bring the right-hand neighbor forward, leaving the previous one on the left.
      const slot=(i-selected+5)%5;
      const gate=(4-slot)/5;
      const admitted=ramp(entrance,Math.max(0,gate-.05),gate+.046);
      const angle = ((i - index) * tau) / 5 - (1-entrance)*tau,
        z = Math.cos(angle),
        side = Math.sin(angle);
      const front = i === selected,
        back = backs[i];
      const scale = land ? 0.59 + 0.16 * z : 0.755 + 0.245 * z;
      const rotate = Math.sign(side) * Math.acos(Math.min(1,Math.abs(z))) * 180/Math.PI * (1-.23*ramp(Math.abs(z),0,.31));
      const x = dx + rx * side,
        y = dy + ry * z;
      const transform =
        "translate(-50%,-50%) translate(" +
        x +
        "px," +
        y +
        "px) perspective(700px) rotateY(" +
        rotate +
        "deg) scale(" +
        scale +
        ")";
      card.style.transform = back.style.transform = transform;
      // Give each face its own arc. Neither side is visible at the seam.
      card.style.opacity = admitted*ramp(z,.055,.32)*(.61+.39*z);
      card.style.filter = "brightness("+(.44+.56*Math.max(0,z))+")";
      card.querySelector("span").style.opacity=ramp(z,.68,.96);
      back.style.opacity = admitted*.48*ramp(-z,.08,.67);
      card.style.zIndex = String(10 + Math.round(z * 5));
      card.setAttribute("aria-hidden", String(!front));
      card.tabIndex = front ? 0 : -1;
    });
  }
  function rotate(n, done) {
    if (reading.open || (!done && busy) || position!==3) return;
    leaveNarration();
    const focus = cards.includes(document.activeElement);
    cancelAnimationFrame(orbitFrame);
    const from = offset;
    selected = (selected + n + 5) % 5;
    const delta = done ? n : ((((selected - from + 7.5) % 5) + 5) % 5) - 2.5;
    const now = performance.now();
    const duration = done ? 860 : 510;
    function tick(time) {
      const t = motion.matches ? 1 : clamp((time - now) / duration);
      orbitAt(from + delta * smooth(t));
      if (t < 1) orbitFrame = requestAnimationFrame(tick);
      else {
        orbitFrame = 0;
        orbitAt(selected);
        if (focus || done) cards[selected].focus({ preventScroll: true });
        if (done) done();
      }
    }
    $("selection").textContent = names[selected];
    tick(now);
  }
  $("previous").onclick = () => rotate(-1);
  $("next").onclick = () => rotate(1);
  function nextLabel() {
    return selected === 4 && !free
      ? "Return to The Arcanum"
      : "Explore " + names[(selected + 1) % 5];
  }
  function foldTo(n) {
    if (busy || !reading.open) return;
    busy = true;
    const token = ++trip,
      source = selected;
    const landing = !free && source === 4 && n > 0;
    const from = reading.getBoundingClientRect(),
      to = cards[source].getBoundingClientRect();
    const t =
      "translate(" +
      (to.x + to.width / 2 - from.x - from.width / 2) +
      "px," +
      (to.y + to.height / 2 - from.y - from.height / 2) +
      "px) scale(" +
      to.width / from.width +
      "," +
      to.height / from.height +
      ")";
    const leave = () => {
      if (token !== trip) return;
      fold = null;
      restore();
      rotate(n, () => {
        if (token !== trip) return;
        busy = false;
        if (landing) {
          // Ignore trailing pointer activations as the last panel folds away.
          suppressUntil = performance.now() + 400;
          free = explored.size === 5;
          status.textContent = free
            ? "All five readings completed. Explore in either direction."
            : "Back at The Arcanum.";
          if (history.state?.reading) history.back();
          return;
        }
        history.replaceState(
          { reading: PILLARS[selected] },
          "",
          "#discover?journey=" + PILLARS[selected],
        );
        openCard(selected, false, true, n < 0 ? 6 : 0);
      });
    };
    if (motion.matches) {
      leave();
      return;
    }
    reading.getAnimations().forEach((a) => a.cancel());
    fold = reading.animate(
      [
        { transform: "none" },
        { transform: "scale(1.016)", offset: .16 },
        { transform: t+" scale(.94)", opacity: .74, offset:.86 },
        { transform: t, opacity: .22 }
      ],
      { duration: 475, easing: "cubic-bezier(.55,0,.32,1)", fill: "forwards" },
    );
    fold.onfinish = leave;
  }
  function interrupt() {
    trip++;
    busy = false;
    fold?.cancel();
    fold = null;
    cancelAnimationFrame(orbitFrame);
    orbitFrame = 0;
    orbitAt(selected);
    if (!reading.open) cards[selected].focus({ preventScroll: true });
  }
  function stepReading(direction) {
    if (busy || !reading.open) return;
    if (beat === 6 && direction > 0) foldTo(1);
    else if (beat === 0 && direction < 0 && free) foldTo(-1);
    else showBeat(beat + direction);
  }
  let beat = 0,
    bookFrame = 0;
  const beats = Array.from({ length: 7 }, (_, j) => {
    const btn = document.createElement("button");
    btn.setAttribute("aria-label", "Movement " + (j + 1));
    btn.onclick = () => {
      if (!busy) showBeat(j);
    };
    $("beats").append(btn);
    return btn;
  });
  function showBeat(i) {
    cancelAnimationFrame(bookFrame);
    beat = clamp(i, 0, 6);
    $("lines").textContent = poems[selected][beat].join("\n");
    const current = progress[selected];
    if (reading.open && !(current.seen & (1<<beat))){
      current.seen |= 1 << beat;
      trackReading(selected,current.seen);
    }
    current.at = beat;
    if (current.seen === 127) collect(selected);
    $("previous-line").disabled = beat === 0 && !free;
    $("previous-line").setAttribute(
      "aria-label",
      beat === 0 && free
        ? "Explore " + names[(selected + 4) % 5]
        : "Previous movement",
    );
    reading.classList.toggle("last", beat === 6);
    $("advance").textContent = beat === 6 ? nextLabel() + "  →" : "→";
    $("advance").setAttribute(
      "aria-label",
      beat === 6 ? nextLabel() : "Next movement",
    );
    $("page").scrollTop = 0;
    beats.forEach((btn, j) => {
      btn.disabled = !free && j > 0 && !(current.seen & (1 << (j - 1)));
      if (j === beat) btn.setAttribute("aria-current", "step");
      else btn.removeAttribute("aria-current");
    });
    const now = performance.now();
    const draw = (time) => {
      if (canvas.hidden || !reading.open) return;
      const t = motion.matches ? 1 : clamp((time - now) / 1900);
      try {
        illustrate(selected, beat, t, false);
      } catch {
        canvas.hidden = true;
        return;
      }
      if (t < 1) bookFrame = requestAnimationFrame(draw);
    };
    draw(now);
  }
  $("advance").onclick = () => stepReading(1);
  $("previous-line").onclick = () => stepReading(-1);
  function openCard(i, push = true, auto = false, first = null) {
    if (busy) return;
    if (i !== selected || reading.open || scene !== 3) return;
    leaveNarration();
    cancelAnimationFrame(orbitFrame);
    orbitAt(selected);
    const card = cards[i],
      start = card.getBoundingClientRect();
    $("speaker").textContent = names[i];
    $("reading-title").textContent = titles[i];
    card.setAttribute("aria-expanded", "true");
    if (push)
      history.pushState(
        { reading: PILLARS[i] },
        "",
        "#discover?journey=" + PILLARS[i],
      );
    reading.showModal();
    $("leave").focus({ preventScroll: true });
    showBeat(first ?? (explored.has(i) ? 0 : progress[i].at));
    if (!motion.matches && (push || auto)) {
      const end = reading.getBoundingClientRect();
      const from =
        "translate(" +
        (start.x + start.width / 2 - end.x - end.width / 2) +
        "px," +
        (start.y + start.height / 2 - end.y - end.height / 2) +
        "px) scale(" +
        start.width / end.width +
        "," +
        start.height / end.height +
        ")";
      reading.animate(
        [
          { transform: from + " scale(.94)", opacity: 0.5 },
          { transform: from + " scale(1.06)", opacity: 0.94, offset: 0.28 },
          { transform: "scale(1.018)", opacity: 1, offset: .83 },
          { transform: "none", opacity: 1 },
        ],
        { duration: 538, easing: "cubic-bezier(.18,.8,.32,1)" },
      );
      try {
        if (!auto) navigator.vibrate?.(8);
      } catch {}
    }
  }
  cards.forEach((card, i) => (card.onclick = () => openCard(i)));
  function restore() {
    if (!reading.open) return;
    cancelAnimationFrame(bookFrame);
    reading.getAnimations().forEach((a) => a.cancel());
    reading.close();
    wake();
    cards[selected].setAttribute("aria-expanded", "false");
    const target = cards[selected];
    target.focus({ preventScroll: true });
    requestAnimationFrame(() => {
      if (
        !reading.open &&
        scene === 3 &&
        document.activeElement === document.body
      )
        target.focus({ preventScroll: true });
    });
  }
  function closeReading() {
    if (busy) interrupt();
    if (history.state?.reading) history.back();
    else restore();
  }
  $("leave").onclick = closeReading;
  reading.oncancel = (e) => {
    e.preventDefault();
    closeReading();
  };
  window.addEventListener("popstate", () => {
    if (busy) interrupt();
    if (reading.open) {
      restore();
      return;
    }
    route(false);
  });
  function route(first) {
    const [name, params] = location.hash.slice(1).split("?");
    const pillar = PILLARS.indexOf(new URLSearchParams(params).get("journey"));
    const legacy = {
      "AX4-01": 0,
      "AX4-02": 1,
      "AX4-03": 3,
      "AX4-04": 4,
      "AX4-05": 4,
      "AX4-06": 5,
      "AX4-07": 6,
      explore: 3,
      vision: 0,
      about: 0,
      principles: 4,
      journal: 4,
      updates: 4,
    };
    const number = anchors.indexOf(name);
    visit(
      pillar >= 0
        ? 3
        : number >= 0
          ? number
          : Object.hasOwn(legacy, name)
            ? legacy[name]
            : 0,
      true,
      false,
    );
    if (pillar >= 0) selected = pillar;
    orbitAt(selected);
    if (pillar >= 0) {
      if (first && !history.state?.reading)
        history.replaceState(null, "", "#discover");
      openCard(selected, first && !history.state?.reading);
    }
  }

  let pressed = null,
    suppressUntil = 0,
    wheelAt = -Infinity,
    wheelReady = -Infinity,
    accum = 0,
    latched = false;

  let panelStart = null,
    blockPanelClick = 0;
  reading.addEventListener("pointerdown", (e) => {
    blockPanelClick = 0;
    panelStart =
      e.isPrimary && e.button === 0
        ? { x: e.clientX, y: e.clientY, id: e.pointerId }
        : null;
  });
  reading.addEventListener("pointercancel", () => (panelStart = null));
  reading.addEventListener("pointerup", (e) => {
    if (!panelStart || panelStart.id !== e.pointerId) return;
    const dx = e.clientX - panelStart.x,
      dy = e.clientY - panelStart.y;
    panelStart = null;
    if (Math.abs(dx) > 32 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      blockPanelClick = performance.now() + 500;
      stepReading(-Math.sign(dx));
    }
  });
  reading.addEventListener(
    "click",
    (e) => {
      if (e.detail && performance.now() < blockPanelClick) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    true,
  );
  function nearGem(e) {
    const rect = artwork.getBoundingClientRect();
    if(scene===2){
      if(position!==2 || motion.matches)return false;
      const local=new DOMPoint(e.clientX,e.clientY).matrixTransform(solidHope.getScreenCTM().inverse());
      return planes.some(({el})=>el.style.display!=="none" && el.isPointInFill(local));
    }
    const dist = Math.hypot(
      e.clientX - rect.x - rect.width / 2,
      e.clientY - rect.y - rect.height / 2,
    );
    return dist < rect.width * (scene === 0 ? 0.13 : 0.215);
  }
  stage.addEventListener("pointerdown", (e) => {
    pressed = null;
    drag = null;
    if (!e.isPrimary || e.button !== 0 || busy || e.target.closest("#hope-controls")) return;
    if (performance.now()<suppressUntil && e.target.closest("#card-arcanum") && free) return;
    suppressUntil = 0;
    if (!e.target.closest("button,a") && nearGem(e)) {
      if (scene === 3 || scene===2) {
        drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, x: 0, y: 0 };
        if(scene===2){
          const box=artwork.getBoundingClientRect();
          drag.x=clamp((e.clientX-box.x-box.width/2)/280,-.27,.27);
          drag.y=clamp((e.clientY-box.y-box.height/2)/280,-.27,.27);
          wake();
        }
        stage.setPointerCapture(e.pointerId);
        return;
      }
      if (scene === 0 && !motion.matches) {
        pearl.animate(
          [
            { filter: "brightness(1)" },
            { filter: "brightness(1.68) drop-shadow(0 0 .32px #ffcbfc)" },
            { filter: "brightness(1)" },
          ],
          { duration: 720 },
        );
      }
    }
    pressed = { x: e.clientX, y: e.clientY, id: e.pointerId };
  });
  stage.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    drag.x = clamp((e.clientX - drag.sx) / 95, -1.05, 1.05);
    drag.y = clamp((e.clientY - drag.sy) / 110, -0.78, 0.78);
  });
  window.addEventListener("pointercancel", () => {
    drag = null;
    pressed = null;
  });
  window.addEventListener("pointerup", (e) => {
    if (drag?.id === e.pointerId) {
      drag = null;
      pressed = null;
      return;
    }
    if (!pressed || e.pointerId !== pressed.id) return;
    const dx = e.clientX - pressed.x,
      dy = e.clientY - pressed.y;
    pressed = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 14) return;
    suppressUntil = performance.now() + 380;
    if (Math.abs(dy) > 34 && Math.abs(dy) > Math.abs(dx) * 1.15)
      advance(-Math.sign(dy));
    else if (
      scene === 3 &&
      Math.abs(dx) > 32 &&
      Math.abs(dx) > Math.abs(dy) * 1.15
    )
      rotate(-Math.sign(dx));
  });
  stage.addEventListener(
    "click",
    (e) => {
      if (e.detail && performance.now() < suppressUntil) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    true,
  );
  stage.addEventListener(
    "wheel",
    (e) => {
      if (e.ctrlKey || reading.open || help.open) return;
      e.preventDefault();
      // Slow frames may delay delivery. Group by the input clock, and let
      // the current movement settle before a new wheel gesture begins.
      const now = e.timeStamp;
      const reverse=(scene-position)*e.deltaY<0&&Math.abs(e.deltaY)>Math.abs(e.deltaX)&&Math.abs(e.deltaY)>8;
      if (reverse || (now - wheelAt > 300 && now >= wheelReady && position === scene)) {
        latched = false;
        accum = 0;
      }
      wheelAt = now;
      if (latched) return;
      const horizontal = scene === 3 && Math.abs(e.deltaX) > Math.abs(e.deltaY);
      accum += (horizontal ? e.deltaX : e.deltaY) * (e.deltaMode ? 32 : 1);
      if (Math.abs(accum) < 24) return;
      latched = true;
      wheelReady = now + (motion.matches ? 300 : horizontal ? 460 : 1150);
      if (horizontal) rotate(Math.sign(accum));
      else advance(Math.sign(accum));
    },
    { passive: false },
  );
  document.addEventListener("keydown", (e) => {
    if (busy && e.key === "Escape") {
      e.preventDefault();
      closeReading();
      return;
    }
    if (help.open || e.altKey || e.ctrlKey || e.metaKey) return;
    if (reading.open) {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        if (!e.repeat) stepReading(e.key === "ArrowRight" ? 1 : -1);
      }
      return;
    }
    if (
      e.key === " " &&
      e.target.closest("button,a,input,textarea,select,[contenteditable]")
    )
      return;
    if (
      ![
        "ArrowDown",
        "ArrowUp",
        "ArrowRight",
        "ArrowLeft",
        "PageDown",
        "PageUp",
        " ",
        "Home",
        "End",
      ].includes(e.key)
    )
      return;
    e.preventDefault();
    if (e.repeat) return;
    if (e.key === "Home" || e.key === "End") visit(e.key === "Home" ? 0 : 6);
    else if (scene === 3 && ["ArrowRight", "ArrowLeft"].includes(e.key))
      rotate(e.key === "ArrowRight" ? 1 : -1);
    else
      advance(
        ["ArrowUp", "PageUp", "ArrowLeft"].includes(e.key) ||
          (e.key === " " && e.shiftKey)
          ? -1
          : 1,
      );
  });
  window.addEventListener("resize", () => {
    measure();
    lastProgress = -1;
    paint(position);
    orbitAt(offset);
    if (reading.open) showBeat(beat);
  });
  motion.addEventListener("change", () => {
    lastProgress = -1;
    move(scene, true);
    if (reading.open) showBeat(beat);
  });
  route(true);
})();
