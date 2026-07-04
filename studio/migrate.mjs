// One-off migration: extract photos.js base64 images + app.jsx's hardcoded
// CHALLENGES/PROJECTS/MAG_TILES arrays, upload as Sanity assets, and create
// the corresponding documents. Idempotent (uses deterministic _id + createOrReplace).
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = path.resolve(__dirname, '..')
const PROJECT_ID = 'zfkuuqdq'
const DATASET = 'production'
const TOKEN = fs.readFileSync(path.join(process.env.HOME, 'Developer/CoS/.secrets/sanity_token'), 'utf8').trim()

const API = `https://${PROJECT_ID}.api.sanity.io/v2024-01-01`

async function uploadAsset(filePath, mimeType) {
  const buf = fs.readFileSync(filePath)
  const res = await fetch(`${API}/assets/images/${DATASET}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': mimeType },
    body: buf,
  })
  if (!res.ok) throw new Error(`upload ${filePath} failed: ${res.status} ${await res.text()}`)
  const json = await res.json()
  return json.document._id
}

async function mutate(mutations) {
  const res = await fetch(`${API}/data/mutate/${DATASET}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ mutations }),
  })
  if (!res.ok) throw new Error(`mutate failed: ${res.status} ${await res.text()}`)
  return res.json()
}

function imageField(assetId) {
  return { _type: 'image', asset: { _type: 'reference', _ref: assetId } }
}

// ---- extract base64 photos from photos.js ----
global.window = {}
const photosSrc = fs.readFileSync(path.join(REPO_ROOT, 'photos.js'), 'utf8')
// eslint-disable-next-line no-eval
eval(photosSrc)
const ICPhotos = global.window.IC_PHOTOS

async function uploadPhotoKey(key) {
  const uri = ICPhotos[key]
  const m = uri.match(/^data:(image\/\w+);base64,(.+)$/)
  if (!m) throw new Error(`bad data uri for ${key}`)
  const mime = m[1]
  const ext = mime.split('/')[1]
  const tmp = path.join('/tmp/ic-photo-extract', `${key}.${ext}`)
  fs.mkdirSync('/tmp/ic-photo-extract', { recursive: true })
  fs.writeFileSync(tmp, Buffer.from(m[2], 'base64'))
  return uploadAsset(tmp, mime)
}

// ---- source data (mirrors app.jsx CHALLENGES/PROJECTS/MAG_TILES) ----
const CHALLENGES = [
  { title: '무면허운전', cat: 'Sky', meta: '2026 · 4km · PULLED OVER', tag: 'EXTREME', placeholder: '// SKYDIVE\n14,000FT', photo: 'ch01' },
  { title: 'GO-KARTING Race', cat: 'Compete', meta: '2025 · 8 stations · Endurance', tag: 'PHYSICAL', placeholder: '// HYROX\n8 STATIONS', photo: 'ch02' },
  { title: 'OFF-ROAD Driving', cat: 'Snow', meta: '2025 · Everest Mountain', tag: 'WINTER', placeholder: '// SNOW\nPOCONO', photo: 'ch03' },
  { title: 'CLIFF DIVING', cat: 'Safety', meta: '2025 · 300ft · Injured  ', tag: 'LICENSE', placeholder: '// LICENSE\nFIREARMS', photo: 'ch04' },
  { title: 'Bodyprofile', cat: 'Fitness', meta: '2025 · 바디프로필 촬영', tag: 'PHYSICAL', placeholder: '// BODY\nPROFILE' },
  { title: 'Bouldering & Climbing', cat: 'Sport', meta: '2025 · 실내 클라이밍', tag: 'PHYSICAL', placeholder: '// CLIMB\nBOULDER' },
  { title: 'Go-Kart Race', cat: 'Speed', meta: '2025 · 고카트 대회', tag: 'COMPETE', placeholder: '// KART\nSPEED' },
  { title: 'Scuba Diving', cat: 'Water', meta: '2025 · 스쿠버다이빙', tag: 'EXTREME', placeholder: '// SCUBA\nDIVE' },
]

const PROJECTS = [
  { title: 'KEYGLO KEYBOARD', cat: 'App', meta: '2026 · 키글로 · 한↔영 키보드', live: true, placeholder: '// IC.APP\nv1.0', appIconFile: 'assets/keyglo-icon.png', appCaption: 'KEYGLO · 키글로' },
  { title: 'Drone Manufacturing', cat: 'Build', meta: '2025 · 자체 제작 · FPV', tag: 'HARDWARE', placeholder: '// DRONE\nFPV', coverImageFile: 'assets/drone.jpg' },
  { title: 'RC Car Build & Sell', cat: 'Product', meta: '2025 · 제작 · 판매 진행 중', live: true, placeholder: '// RC.CAR\nBUILD/SELL' },
  { title: 'Content Channel', cat: 'Content', meta: '2025 · 유튜브 · 인스타', tag: 'MEDIA', placeholder: '// MEDIA\nYT / IG', coverImageFile: 'assets/content-channel.jpg' },
  { title: 'Movie Filming', cat: 'Film', meta: '2026 · 단편 영상 제작', tag: 'CINEMA', placeholder: '// FILM\nCINEMA', coverImageFile: 'assets/movie-filming.jpg' },
  { title: 'Drone Pilot License', cat: 'Education', meta: '2025 · 촬영·레이싱 드론 자격증', tag: 'LICENSE', placeholder: '// PILOT\nLICENSE' },
]

const MAG_TILES = [
  { mod: 'big', label: '// IC — 001\nDRONE SHOT', photo: 'm01' },
  { mod: '', label: '// IC — 002\nGROUP', photo: 'm02' },
  { mod: 'tall', label: '// IC — 003\nACTION', photo: 'm03' },
  { mod: '', label: '// IC — 004\nBTS', photo: 'm04' },
  { mod: 'wide', label: '// IC — 005\nLANDSCAPE', photo: 'm05' },
  { mod: '', label: '// IC — 006\nPORTRAIT', photo: 'm06' },
  { mod: 'tall', label: '// IC — 007\nVERTICAL', photo: 'm07' },
  { mod: '', label: '// IC — 008\nDETAIL', photo: 'm08' },
  { mod: 'wide', label: '// IC — 009\nWIDE', photo: 'm09' },
  { mod: '', label: '// IC — 010\nMOMENT' },
  { mod: '', label: '// IC — 011\nFILM' },
]

const assetFileMime = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg' }

async function run() {
  console.log('Uploading challenge photos...')
  const challengeMutations = []
  for (let i = 0; i < CHALLENGES.length; i++) {
    const c = CHALLENGES[i]
    let imageField_ = undefined
    if (c.photo) {
      const assetId = await uploadPhotoKey(c.photo)
      imageField_ = imageField(assetId)
      console.log(`  ${c.photo} -> ${assetId}`)
    }
    challengeMutations.push({
      createOrReplace: {
        _id: `challenge-${i}`,
        _type: 'challenge',
        title: c.title,
        cat: c.cat,
        meta: c.meta,
        tag: c.tag,
        placeholder: c.placeholder,
        order: i,
        ...(imageField_ ? { image: imageField_ } : {}),
      },
    })
  }
  await mutate(challengeMutations)
  console.log(`Created/updated ${challengeMutations.length} challenge docs.`)

  console.log('Uploading project images...')
  const projectMutations = []
  for (let i = 0; i < PROJECTS.length; i++) {
    const p = PROJECTS[i]
    const doc = {
      _id: `project-${i}`,
      _type: 'project',
      title: p.title,
      cat: p.cat,
      meta: p.meta,
      tag: p.tag || undefined,
      live: !!p.live,
      placeholder: p.placeholder,
      order: i,
      mediaType: 'none',
    }
    if (p.appIconFile) {
      const full = path.join(REPO_ROOT, p.appIconFile)
      const mime = assetFileMime[path.extname(full)] || 'image/png'
      const assetId = await uploadAsset(full, mime)
      doc.mediaType = 'appIcon'
      doc.appIcon = imageField(assetId)
      doc.appCaption = p.appCaption
      console.log(`  ${p.appIconFile} -> ${assetId}`)
    } else if (p.coverImageFile) {
      const full = path.join(REPO_ROOT, p.coverImageFile)
      const mime = assetFileMime[path.extname(full)] || 'image/jpeg'
      const assetId = await uploadAsset(full, mime)
      doc.mediaType = 'coverImage'
      doc.coverImage = imageField(assetId)
      console.log(`  ${p.coverImageFile} -> ${assetId}`)
    }
    projectMutations.push({ createOrReplace: doc })
  }
  await mutate(projectMutations)
  console.log(`Created/updated ${projectMutations.length} project docs.`)

  console.log('Uploading magazine tile photos...')
  const magMutations = []
  for (let i = 0; i < MAG_TILES.length; i++) {
    const t = MAG_TILES[i]
    let imageField_ = undefined
    if (t.photo) {
      const assetId = await uploadPhotoKey(t.photo)
      imageField_ = imageField(assetId)
      console.log(`  ${t.photo} -> ${assetId}`)
    }
    magMutations.push({
      createOrReplace: {
        _id: `magazineTile-${i}`,
        _type: 'magazineTile',
        mod: t.mod || '',
        label: t.label,
        order: i,
        ...(imageField_ ? { image: imageField_ } : {}),
      },
    })
  }
  await mutate(magMutations)
  console.log(`Created/updated ${magMutations.length} magazineTile docs.`)

  console.log('Done.')
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
