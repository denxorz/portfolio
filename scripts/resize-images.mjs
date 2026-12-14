import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const inputDirs = [
  path.join(process.cwd(), 'src/assets/projects'),
  path.join(process.cwd(), 'src/assets/other'),
]
const outputDir = path.join(process.cwd(), 'public/assets/projects')

// Featured cards are ~700×625 CSS px and use object-fit: cover.
// 800px sources get enlarged on a high-DPI screen and look soft.
const maxWidth = 2000

fs.mkdirSync(outputDir, { recursive: true })

for (const file of fs.readdirSync(outputDir)) {
  if (!file.endsWith('.avif') && !file.endsWith('.svg')) {
    fs.unlinkSync(path.join(outputDir, file))
  }
}

const raster = /\.(?:jpe?g|png|webp|avif)$/i
const bestByName = new Map()

for (const inputDir of inputDirs) {
  if (!fs.existsSync(inputDir)) {
    continue
  }

  for (const file of fs.readdirSync(inputDir)) {
    const inputPath = path.join(inputDir, file)
    const ext = path.extname(file).toLowerCase()
    const baseName = path.parse(file).name

    if (ext === '.svg') {
      fs.copyFileSync(inputPath, path.join(outputDir, file))
      console.log(`Copied ${file}`)
      continue
    }

    if (!raster.test(file)) {
      continue
    }

    const meta = await sharp(inputPath).metadata()
    const pixels = (meta.width ?? 0) * (meta.height ?? 0)
    const current = bestByName.get(baseName)
    if (!current || pixels > current.pixels) {
      bestByName.set(baseName, { inputPath, file, pixels })
    }
  }
}

for (const [baseName, { inputPath, file }] of bestByName) {
  const outPath = path.join(outputDir, `${baseName}.avif`)
  await sharp(inputPath)
    .resize({ width: maxWidth, withoutEnlargement: true })
    .avif({ quality: 62, chromaSubsampling: '4:4:4' })
    .toFile(outPath)

  const meta = await sharp(outPath).metadata()
  const kb = Math.round(fs.statSync(outPath).size / 1024)
  console.log(`${file} -> ${baseName}.avif ${meta.width}x${meta.height} ${kb}kb`)
}
