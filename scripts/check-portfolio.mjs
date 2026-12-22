import assert from "node:assert/strict"
import {readFileSync} from "node:fs"
const origin = process.argv[2] || "http://127.0.0.1:3000"
const vectors = JSON.parse(readFileSync("utilities/projects-with-embeddings.json", "utf8"))
const catalog = JSON.parse(readFileSync("utilities/projects.json", "utf8"))

async function request(path, status = 200, method = "GET") {
  const res = await fetch(new URL(path, origin), {method, redirect: "manual", signal: AbortSignal.timeout(20000)})
  assert.equal(res.status, status, path + " responded " + res.status)
  return res
}

const works = await (await request("/api/v1/data/projects")).json()
const ids = works.map((p) => p.id)
assert.equal(new Set(ids).size, catalog.length)
assert.deepEqual(
  ids,
  catalog.map((p) => p.id)
)
assert.deepEqual(
  ids,
  vectors.map((p) => p.id)
)
assert.ok(vectors.every((p) => p.embedding.length === 384 && Math.abs(Math.hypot(...p.embedding) - 1) < 0.001))
for (const id of ["local-ai-lab", "rag-webapp", "calisthenics-quest", "customos-esp32-s3-amoled"])
  assert.ok(ids.includes(id))
const home = await (await request("/")).text()
const archive = await (await request("/projects")).text()
const sitemap = await (await request("/sitemap-0.xml")).text()
assert.doesNotMatch(home, /newProfescional|(?:lab|room|heritage)\.[a-f0-9]+\.webp/)
assert.match(home, /Game of Life/)
assert.doesNotMatch(home, /heritage\.bin|Tilt view/)
for (const project of works) {
  if ([project.category].flat().some((tag) => ["AI", "CV", "LLM", "NLP"].includes(tag))) {
    const name = project.id === "segmentationpointcloud" ? "heritage" : project.id
    await request("/project-visuals/" + name + ".webp", 200, "HEAD")
  }
}
const media = new Set()
for (const project of works) {
  const route = "/project/" + project.id
  assert.ok(archive.includes('href="' + route + '"'), "Missing archive link for " + route)
  assert.ok(sitemap.includes(route + "</loc>"), "Missing sitemap entry for " + route)
  const image = [project.image].flat()[0].src
  if (project.featured) {
    assert.ok(home.includes('href="' + route + '"'))
    assert.ok(home.includes(encodeURIComponent(image)), "Missing featured screenshot for " + route)
  }
  const html = await (await request(route)).text()
  assert.ok(html.includes('rel="canonical"') && html.includes(route + '"'), "Missing metadata for " + route)
  for (const tag of ["og:image", "twitter:image"]) {
    const preview = html.match(new RegExp(tag + '" content="([^"]+)"'))?.[1]
    assert.ok(preview && new URL(preview).pathname === image, "Unexpected " + tag + " for " + route)
  }
  const props = JSON.parse(html.match(/<script id="__NEXT_DATA__"[^>]*>(.*?)<\/script>/s)[1]).props.pageProps
  assert.equal(props.project.id, project.id)
  assert.equal(props.related.length, 3)
  assert.ok(props.related.every((p) => ids.includes(p.id) && p.id !== project.id))
  assert.ok([project.category].flat().every(Boolean))
  for (const image of [project.image, project.image_mobile].flat().filter(Boolean)) media.add(image.src)
  if (project.video) media.add(project.video)
}
for (const src of media) await request(src, 200, "HEAD")
const redirect = await request("/project/ragdocumentsai", 308)
assert.equal(new URL(redirect.headers.get("location"), origin).pathname, "/project/rag-webapp")
for (const page of [
  "/art",
  "/art/digital",
  "/art/anime",
  "/art/paper",
  "/art/paintings",
  "/cookies",
  "/privacy",
  "/info",
  "/life",
  "/projectgalaxy",
  "/project-visuals/heritage.webp",
  "/Semantic_Segmentation_of_Heritage_Point_Cloud.pdf",
])
  await request(page, 200, "HEAD")
for (const page of ["/project/missing", "/art/missing"]) await request(page, 404)
for (const route of ["views", "referral"]) await request("/api/v1/db/" + route, 410)
await request("/api/v1/data/projects", 405, "POST")
console.log(
  "Passed",
  works.length,
  "project pages,",
  media.size,
  "media URLs, recommendations, archive, gallery, experiments, metadata and API checks."
)
