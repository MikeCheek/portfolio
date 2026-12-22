import {mkdir, writeFile} from "node:fs/promises"
import path from "node:path"
import sharp from "sharp"

const icons = {
  "customos-esp32-s3-amoled":
    '<rect x="11" y="7" width="26" height="34" rx="8"/><path d="M18 7V2m12 5V2M18 46v-5m12 5v-5"/><path d="m25 15-5 10h6l-3 9 9-13h-6l3-6"/>',
  "calisthenics-quest":
    '<path d="M6 17v14m5-18v22m26-22v22m5-18v14M11 24h26"/><circle cx="24" cy="13" r="3"/><path d="m24 16-2 8 4 5m-4-5-7 6m11-6 7 6m-7-1-2 10"/>',
  "local-ai-lab":
    '<rect x="7" y="9" width="34" height="29" rx="3"/><path d="M7 17h34M14 25l4 4-4 4m9 0h9M14 6V3m9 3V3m9 3V3"/><circle cx="35" cy="13" r="1"/>',
  "rag-webapp":
    '<path d="M8 9h12a5 5 0 0 1 4 2 5 5 0 0 1 4-2h12v29H28a5 5 0 0 0-4 2 5 5 0 0 0-4-2H8zM24 11v29M12 17h7m-7 6h7m10-6h7m-7 6h7"/><path d="m32 29 2 2 4-5"/>',
  segmentationpointcloud:
    '<path d="M7 38h34M11 38V21l13-10 13 10v17M16 23h16M20 23v15m8-15v15"/><circle cx="8" cy="14" r="1"/><circle cx="16" cy="9" r="1"/><circle cx="34" cy="10" r="1"/><circle cx="40" cy="16" r="1"/><circle cx="6" cy="27" r="1"/><circle cx="42" cy="30" r="1"/>',
  jobhunter:
    '<rect x="6" y="15" width="36" height="26" rx="3"/><path d="M17 15v-4a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v4M6 26h36M21 25v4h6v-4"/><circle cx="37" cy="10" r="4"/><path d="m40 13 4 4"/>',
  edgecraftai:
    '<rect x="12" y="12" width="24" height="24" rx="3"/><path d="M18 4v8m12-8v8M18 36v8m12-8v8M4 18h8m-8 12h8m24-12h8m-8 12h8"/><path d="m17 29 7-11 7 11m-11-4h8"/>',
  peopletracker:
    '<circle cx="17" cy="16" r="4"/><circle cx="31" cy="16" r="4"/><path d="M8 35v-4a9 9 0 0 1 18 0v4M22 35v-4a9 9 0 0 1 18 0v4"/><path d="M24 5v5M5 24h5m33 0h-5M24 43v-5"/>',
  plantguardian:
    '<path d="M24 41V22M24 28C9 28 9 13 9 10c13 0 15 8 15 18Zm0-6c0-12 6-16 16-16 0 11-4 16-16 16ZM16 41h16"/><path d="M18 34c-3-3-6-4-9-4m21 3c3-4 6-5 9-5"/>',
  termuxcmdhub:
    '<rect x="5" y="9" width="38" height="30" rx="3"/><path d="m12 18 7 6-7 6m12 0h12M5 14h38"/><circle cx="10" cy="12" r=".8"/><circle cx="14" cy="12" r=".8"/>',
  gpt2fromscratch:
    '<circle cx="24" cy="24" r="7"/><circle cx="24" cy="6" r="3"/><circle cx="40" cy="15" r="3"/><circle cx="40" cy="33" r="3"/><circle cx="24" cy="42" r="3"/><circle cx="8" cy="33" r="3"/><circle cx="8" cy="15" r="3"/><path d="M24 9v8m13 0-7 4m7 11-7-5m-6 8v-4m-13 1 7-5m-7-10 7 4"/>',
  psicologialetizia:
    '<path d="M24 41s-16-9-16-21a8 8 0 0 1 16-2 8 8 0 0 1 16 2c0 12-16 21-16 21Z"/><path d="M15 27h6l3-6 3 10 3-4h4"/>',
  segmentationunderwater:
    '<path d="M6 35c6-5 12-5 18 0s12 5 18 0M6 41c6-5 12-5 18 0s12 5 18 0"/><path d="M10 19c5-6 15-8 24-1l6 5-6 5c-9 7-19 5-24-1l-5-4z"/><circle cx="30" cy="21" r="1"/><path d="M10 19v8"/>',
  nlprecommendation:
    '<path d="M10 8h28v29H10zM15 15h18m-18 7h12m-12 7h10"/><path d="m35 30 2 3 4 .5-3 3 .7 4-3.7-2-3.7 2 .7-4-3-3 4-.5z"/>',
  minerecognition:
    '<path d="M10 39 22 9l8 18 8-7v19zM7 39h34"/><path d="M5 10V5h5m28 0h5v5M5 38v5h5m28 0h5v-5"/><circle cx="27" cy="28" r="3"/>',
  mlbusinessassistant:
    '<rect x="7" y="10" width="34" height="28" rx="5"/><path d="M13 18h15m-15 6h22m-22 6h11M16 38v4m16-4v4"/><circle cx="35" cy="17" r="2"/><path d="M22 5h4"/>',
  naturalmentetecnologici:
    '<circle cx="24" cy="24" r="17"/><path d="M7 24h34M24 7c-8 9-8 25 0 34m0-34c8 9 8 25 0 34"/><path d="M18 28c6-9 12-9 14-9-1 8-6 13-14 9Z"/>',
  quoridorlandtiger:
    '<path d="M7 7h34v34H7zM18 7v34m12-34v34M7 18h34M7 30h34"/><circle cx="13" cy="13" r="3"/><path d="m35 35-5-5m0 5 5-5"/>',
  popfunding:
    '<path d="M8 39h32M12 35V19m8 16V9m8 26V24m8 11V15"/><path d="m10 14 9-7 9 12 9-10"/><circle cx="19" cy="7" r="2"/><circle cx="37" cy="9" r="2"/>',
  wordgame:
    '<rect x="6" y="10" width="36" height="29" rx="3"/><path d="M14 17h7v7h-7zm13 0h7v7h-7zM14 29h7v7h-7zm13 0h7v7h-7z"/><path d="m16 21 2-3 2 3m9 1 3-3-3-2m-13 18 2-4 2 4m9-4v4h4"/>',
}

const output = path.join(process.cwd(), "public", "galaxy-icons")
await mkdir(output, {recursive: true})
for (const [id, artwork] of Object.entries(icons)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><g fill="none" stroke="#fff8ed" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${artwork}</g></svg>`
  await writeFile(path.join(output, `${id}.svg`), svg)
  await sharp(Buffer.from(svg))
    .resize(192, 192)
    .png()
    .toFile(path.join(output, `${id}.png`))
}
console.log(`Generated ${Object.keys(icons).length} project icons`)
