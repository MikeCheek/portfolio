// Render project-specific artwork once, so the hero only needs to crossfade images.
import {mkdir} from "node:fs/promises"
import sharp from "sharp"

const dir = "public/project-visuals/"
await mkdir(dir, {recursive: true})
const source = "assets/images/screenshots/"
const orange = "#ffad39",
  violet = "#bb85ff",
  lilac = "#e3d4ff",
  ink = "#100b19"
const width = 1200,
  height = 800
let seed = 1349
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
const repeat = (count, draw) => Array.from({length: count}, (_, i) => draw(i)).join("")
const path = (d, color = violet, weight = 2, opacity = 1, fill = "none") =>
  `<path d="${d}" stroke="${color}" stroke-width="${weight}" opacity="${opacity}" fill="${fill}"/>`
const circle = (x, y, r, fill, opacity = 1, stroke = "none", weight = 2) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${weight}" opacity="${opacity}"/>`
const node = (x, y, r, color) =>
  circle(x, y, r * 3.2, color, 0.09) +
  circle(x, y, r * 1.7, color, 0.18) +
  circle(x, y, r, color) +
  circle(x - r * 0.2, y - r * 0.2, r * 0.46, "#fff", 0.8)
const label = (x, y, text, size = 32, color = lilac, anchor = "middle") =>
  `<text x="${x}" y="${y}" font-family="Consolas,monospace" font-size="${size}" fill="${color}" text-anchor="${anchor}">${text}</text>`
const group = (transform, content) => `<g transform="${transform}">${content}</g>`
const corners = (x, y, w, h, color = violet) =>
  path(
    `M${x + 42} ${y}h-42v42 M${x + w - 42} ${y}h42v42 M${x} ${y + h - 42}v42h42 M${x + w - 42} ${y + h}h42v-42`,
    color,
    4
  )
const ring = (x, y, r, value) =>
  circle(x, y, r, ink, 1, "#432d5d", 9) +
  `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${orange}" stroke-width="9" stroke-dasharray="${
    (2 * Math.PI * r * value) / 100
  } 1000" transform="rotate(-90 ${x} ${y})"/>` +
  label(x, y + 14, value + "%", 44, "#fff")
async function render(id, body, base) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`
  const art = await sharp(Buffer.from(svg)).png().toBuffer()
  const scene = base
    ? await sharp(base)
        .composite([{input: art}])
        .png()
        .toBuffer()
    : art
  const glow = await sharp(scene).blur(15).modulate({brightness: 0.65}).png().toBuffer()
  await sharp(glow)
    .composite([{input: scene}])
    .webp({quality: 92, alphaQuality: 96})
    .toFile(dir + id + ".webp")
}

// Sample labeled pixels from the project renders without the surrounding application chrome.
async function sample(file, crop, bounds, step, shade, page = 0) {
  const [left, top, w, h] = crop
  const [x, y, scale] = bounds
  const pixels = await sharp(source + file, {page})
    .extract({left, top, width: w, height: h})
    .removeAlpha()
    .raw()
    .toBuffer()
  const frame = Buffer.alloc(width * height * 4)
  for (let row = 0; row < h; row += step) {
    for (let col = 0; col < w; col += step) {
      const u = Math.floor(col + random() * step),
        v = Math.floor(row + random() * step)
      if (u >= w || v >= h) continue
      const k = (v * w + u) * 3
      const tone = shade(pixels[k], pixels[k + 1], pixels[k + 2], u, v)
      if (!tone) continue
      const [color, alpha] = tone
      const size = Math.ceil(scale * step * (0.49 + random() * 0.42))
      const opacity = Math.min(255, alpha * (0.65 + random() * 0.55))
      for (let j = 0; j < size; j++)
        for (let i = 0; i < size; i++) {
          const offset = ((Math.round(y + v * scale) + j) * width + Math.round(x + u * scale) + i) * 4
          frame.writeUInt32BE(color * 256 + Math.round(opacity), offset)
        }
    }
  }
  return sharp(frame, {raw: {width, height, channels: 4}})
    .png()
    .toBuffer()
}

const heritage = await sample("segmentation-pointcloud.png", [45, 50, 1130, 610], [28, 88, 1], 3, (r, g, b, x, y) => {
  if (Math.max(r, g, b) - Math.min(r, g, b) < 65) return
  if (g > r && g > b) return [y < 200 - x * 0.05 ? 0xffd692 : 0xffa32d, 255]
  if (r > g && g > b) return [0xffe6a3, 255]
  if (b > r && g > r) return [0xe6ccff, 245]
  return [x < 490 ? 0xd39aff : 0x9c5aff, 245]
})
await render(
  "heritage",
  path("M355 520L215 666 139 666 M875 252L790 82 708 82", lilac, 2, 0.75) +
    node(355, 520, 7, violet) +
    node(875, 252, 7, orange) +
    label(129, 680, "Wall", 38, violet, "end") +
    label(696, 95, "Roof", 38, orange, "end"),
  heritage
)

// Token and position embeddings feed the stack of transformer blocks in gpt2.png.
function transformer() {
  let body = ""
  for (let layer = 0; layer < 5; layer++) {
    const y = 510 - layer * 89
    const color = layer === 4 ? orange : violet
    body += path(`M262 ${y}l397 -112 296 95 -397 112Z`, color, 3, 1, "#1b102d")
    body += repeat(12, (i) =>
      repeat(8, (j) => {
        const x = 300 + i * 32 + j * 36
        const py = y - i * 9 + j * 11
        return circle(x, py, 4 + random() * 2, random() > 0.84 ? orange : color, 0.45 + random() * 0.55)
      })
    )
    body += path(`M262 ${y}v19l296 95 397 -112v-19M558 ${y + 95}v19`, color, 2, 0.8)
  }
  return (
    body +
    repeat(7, (i) => path(`M${354 + i * 69} 690v-55l39 -19`, violet, 2, 0.7) + node(354 + i * 69, 690, 7, orange)) +
    label(565, 757, "Token embeddings") +
    label(1050, 460, "GPT-2", 40, orange)
  )
}
await render("gpt2fromscratch", transformer())

// One input branches to the six intent classes in the assistant's routing workflow.
function routing() {
  let body =
    path("M110 280h225v135H205l-54 48v-48h-41Z", violet, 4, 1, ink) +
    repeat(3, (i) => node(166 + i * 55, 350, 10, violet)) +
    label(224, 531, "Request")
  body += path("M335 350C415 350 373 401 495 401", orange, 4)
  for (let i = 0; i < 6; i++) {
    const y = 96 + i * 122
    const color = i === 2 ? orange : violet
    const d = `M607 400C790 400 766 ${y} 990 ${y}`
    body += path(d, color, 15, 0.07) + path(d, color, 3) + node(990, y, 11, color)
    body += repeat(8, (j) => circle(1026 + j * 10, y, 3, color, 0.9 - j * 0.08))
  }
  return (
    body +
    circle(556, 400, 123, ink, 1, violet, 3) +
    circle(556, 400, 106, "none", 0.75, violet, 1) +
    label(556, 412, "DistilBERT", 32, "#fff")
  )
}
await render("mlbusinessassistant", routing())

// Replot the visible passage nodes from Reading Room's constellation.
function constellation() {
  const nodes = [
    [194, 489],
    [195, 518],
    [201, 484],
    [204, 496],
    [206, 507],
    [210, 474],
    [215, 498],
    [220, 517],
    [222, 489],
    [229, 480],
    [238, 493],
    [256, 506],
    [268, 488],
    [275, 487],
    [282, 507],
    [303, 505],
    [336, 476],
    [385, 453],
    [416, 423],
    [401, 480],
    [295, 511],
    [249, 515],
    [272, 498],
    [258, 487],
  ]
  const center = [305, 615]
  let body = ""
  for (const [u, v] of nodes) {
    const x = 305 + (u - 203) * 3.42,
      y = 615 + (v - 525) * 4.47
    const color = u > 265 ? orange : violet
    body += path(`M305 615L${x} ${y}`, color, 2, 0.45)
    body += node(x, y, u > 400 ? 14 : 7 + random() * 5, color)
  }
  return body + node(...center, 20, orange) + label(305, 700, "Query", 34, orange) + label(906, 109, "Passages")
}
await render("rag-webapp", constellation())

const underwater = await sample("segmentation.png", [522, 110, 425, 318], [133, 40, 2.18], 1.6, (r, g, b, x, y) => {
  if (r + g + b < 125) return
  const fade = Math.min(1, x / 40, (425 - x) / 40, (318 - y) / 26, y / 22)
  return [r > 100 && r > g * 1.5 ? 0xffae41 : 0xb58aff, Math.min(255, (r + g + b) * 0.59) * fade]
})
await render(
  "segmentationunderwater",
  corners(122, 76, 955, 642) +
    path("M610 169L792 132h124", lilac, 2) +
    node(610, 169, 7, orange) +
    label(927, 144, "Diver", 32, orange, "start"),
  underwater
)

// Trace the visible chart lines in the dashboard and evaluation screenshots.
async function trace(file, [left, top, w, h], match) {
  const pixels = await sharp(source + file)
    .extract({left, top, width: w, height: h})
    .removeAlpha()
    .raw()
    .toBuffer()
  const points = []
  for (let x = 0; x < w; x++) {
    let total = 0,
      count = 0
    for (let y = 0; y < h; y++) {
      const i = (y * w + x) * 3
      if (match(pixels[i], pixels[i + 1], pixels[i + 2])) {
        total += y
        count++
      }
    }
    if (count) points.push([x / w, total / count / h])
  }
  return points
}
function line(points, x, y, w, h, color) {
  const coords = points.map(([u, v]) => [x + u * w, y + v * h])
  const d = "M" + coords.map((p) => p.join(" ")).join("L")
  return (
    path(d, color, 22, 0.085) +
    path(d, color, 4) +
    coords
      .filter((_, i) => i % 5 === 0)
      .map(([a, b]) => circle(a, b, 3.8, color))
      .join("")
  )
}
const blueLine = (r, g, b) => b > 140 && b - r > 65 && b > g + 18
const gpu = await trace("local-ai-lab.png", [245, 265, 305, 126], blueLine)
const ram = await trace("local-ai-lab.png", [591, 265, 303, 126], blueLine)
await render(
  "local-ai-lab",
  repeat(2, (i) => {
    const y = 151 + i * 317
    const color = i ? violet : orange
    return (
      label(103, y - 28, i ? "VRAM" : "GPU", 37, color, "start") +
      repeat(5, (j) => path(`M104 ${y + 54 * j}h990`, lilac, 1, 0.24)) +
      line(i ? ram : gpu, 104, y, 990, 214, color)
    )
  })
)

function chip() {
  let body = ""
  for (let side = 0; side < 4; side++) {
    body += group(
      `rotate(${side * 90} 600 400)`,
      repeat(11, (i) => {
        const x = 445 + 31 * i
        const color = i % 3 === 0 ? orange : violet
        const end = 104 - Math.abs(5 - i) * 10
        const dx = (i - 5) * 20
        return path(`M${x} 208v-54l${dx} -38V${end}`, color, 3, 0.8) + node(x + dx, end, 5, color)
      })
    )
  }
  return (
    body +
    path("M397 197h406v406H397Z", violet, 5, 1, ink) +
    path("M425 225h350v350H425Z", violet, 2, 0.56) +
    repeat(11, (i) => repeat(11, (j) => circle(470 + i * 26, 268 + j * 26, 4, i + j < 10 ? orange : violet, 0.68))) +
    path("M425 347h350v106H425Z", ink, 0, 1, ink) +
    label(600, 419, "ESP32", 64, "#fff")
  )
}
await render("edgecraftai", chip())

// Schefflera and its confidence are taken from the Plant Guardian classifier screen.
function schefflera() {
  let leaves = ""
  for (const angle of [-121, -80, -39, 0, 39, 80, 121]) {
    const color = angle < 0 ? orange : violet
    leaves += group(
      `translate(542 416) rotate(${angle})`,
      path("M0 0Q-5 -54 0 -107", color, 4) +
        path("M0 -88C-75 -150 -94 -224 0 -309C94 -224 75 -150 0 -88Z", color, 3, 0.93, ink) +
        path("M0 -88V-292", color, 2) +
        repeat(18, (i) => {
          const half = 56 * Math.sin(((i + 1) * Math.PI) / 20) ** 0.7
          return path(`M-${half} ${-131 - i * 9}l${half} 26 ${half} -26`, color, 2, 0.7)
        })
    )
  }
  return (
    path("M542 416Q552 582 460 692", orange, 6) +
    leaves +
    node(542, 416, 10, orange) +
    ring(957, 181, 86, 92) +
    label(957, 315, "Schefflera", 32, orange)
  )
}
await render("plantguardian", schefflera())

// The merge screen groups four observations. Use abstract feature vectors to keep faces private.
function identities() {
  let body = ""
  for (let i = 0; i < 4; i++) {
    const y = 136 + i * 174
    body +=
      path(`M445 ${y}C660 ${y} 634 400 822 400`, violet, 3, 0.74) +
      corners(120, y - 57, 288, 114, violet) +
      node(445, y, 7, violet)
    body += repeat(30, (j) => {
      const h = 12 + Math.sin(j * 0.5 + i * 0.17) ** 2 * 54 + random() * 11
      return path(`M${144 + j * 8} ${y - h / 2}v${h}`, j % 6 < 2 ? orange : lilac, 4)
    })
  }
  return (
    body +
    circle(895, 400, 144, ink, 1, orange, 3) +
    circle(895, 360, 45, "none", 1, orange, 5) +
    path("M808 471C817 393 973 393 982 471", orange, 5) +
    label(895, 617, "One identity")
  )
}
await render("peopletracker", identities())

// Match percentages from the six visible listings in jobfinder2.png.
function matches() {
  const scores = [88, 61, 70, 60, 60, 85]
  let body =
    path("M110 205h231l76 76v308H110Z M341 205v76h76", violet, 4, 1, ink) +
    label(175, 315, "CV", 52, orange, "start") +
    repeat(6, (i) => path(`M171 ${367 + i * 31}h${i % 3 === 2 ? 108 : 178}`, lilac, 6, 0.68))
  scores.forEach((value, i) => {
    const y = 121 + i * 111
    const color = value >= 80 ? orange : violet
    body +=
      path(`M417 399C514 399 486 ${y} 595 ${y}`, color, 2, 0.56) +
      repeat(25, (j) => path(`M${600 + j * 15} ${y - 18}v36`, color, 9, j < Math.round(value / 4) ? 1 : 0.15)) +
      label(1016, y + 12, value + "%", 38, color, "start")
  })
  return body
}
await render("jobhunter", matches())

// Stop before the legend obscures the last observations.
const plot = [98, 50, 761, 466]
const baseline = await trace("nlp.png", plot, (r, g, b) => r > 205 && g < 105 && b < 105)
const bert = await trace("nlp.png", plot, blueLine)
await render(
  "nlprecommendation",
  repeat(6, (i) => path(`M114 ${166 + 100 * i}h962`, lilac, 1, 0.26)) +
    line(bert, 114, 166, 962, 500, violet) +
    line(baseline, 114, 166, 962, 500, orange) +
    label(114, 113, "Mean squared error", 32, lilac, "start") +
    label(771, 113, "BM25", 32, orange) +
    label(964, 113, "BERT", 32, violet)
)

// Frame 60 of the detector demo. Exclude its original blue bounding box.
const detection = await sample(
  "mines.gif",
  [149, 36, 182, 193],
  [268, 20, 3.65],
  1,
  (r, g, b, x, y) => {
    if (b > r + 55 && b > g + 35) return
    const fade = Math.min(1, x / 27, (182 - x) / 27, y / 25, (193 - y) / 24)
    const target = g > r + 38 && b > r + 39
    return [target ? 0xffab29 : 0xc491ff, fade * (target ? 300 : Math.max(0, (r - 60) * 1.23))]
  },
  60
)
await render(
  "minerecognition",
  corners(436, 265, 307, 418, orange) +
    path("M436 265h307v418H436Z", orange, 1, 0.6) +
    label(436, 237, "PFM-1  0.76", 36, orange, "start"),
  detection
)

// Front lever session from the BarQuests landing page.
const lever =
  path("M220 118H980 M265 118V593 M935 118V593 M212 593H318 M882 593H988", violet, 10) +
  path("M452 126L494 322 627 346 740 349 860 348 886 337", orange, 24) +
  path("M494 322L450 338", orange, 18) +
  circle(413, 341, 32, orange) +
  path("M503 126L514 327 M627 346L743 372 852 371", lilac, 12) +
  node(452, 119, 10, lilac) +
  node(503, 119, 10, lilac) +
  path("M367 593H834", violet, 3) +
  repeat(5, (i) => node(367 + i * 116.75, 593, 12, i < 3 ? orange : violet)) +
  label(600, 697, "Front lever", 46, orange)
await render("calisthenics-quest", lever)

// Round recorder display, based on the watch's voice memo screen.
function watchRecorder() {
  const strap = path(
    "M443 210L463 64Q465 34 497 34H703Q735 34 737 64L757 210M443 590L463 736Q465 766 497 766H703Q735 766 737 736L757 590",
    violet,
    4,
    0.85,
    ink
  )
  const crown = path("M879 332h28v72h-28Z", orange, 4, 1, ink)
  const face = circle(600, 400, 288, ink, 1, violet, 7) + circle(600, 400, 268, "none", 0.6, lilac, 2)
  const ticks = repeat(120, (i) =>
    group(
      "rotate(" + i * 3 + " 600 400)",
      path(i % 5 === 0 ? "M600 152v24" : "M600 152v10", i < 40 ? orange : violet, i % 5 === 0 ? 5 : 3)
    )
  )
  const wave = repeat(39, (i) => {
    const h = 12 + Math.abs(Math.cos(i * 0.7) * Math.sin(i * 0.22)) * 90
    return path("M" + (410 + i * 10) + " " + (465 - h / 2) + "v" + h, i < 20 ? orange : violet, 5)
  })
  return (
    strap +
    crown +
    face +
    ticks +
    node(548, 257, 10, orange) +
    label(620, 269, "REC", 36, orange) +
    label(600, 368, "01:23", 86, "#fff") +
    wave +
    circle(600, 567, 32, "none", 1, orange, 3) +
    path("M589 556h22v22h-22Z", orange, 2, 1, orange)
  )
}
await render("customos-esp32-s3-amoled", watchRecorder())
