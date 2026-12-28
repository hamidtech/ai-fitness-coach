import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { prune, meshopt, simplify } from '@gltf-transform/functions'
import {
  MeshoptDecoder,
  MeshoptEncoder,
  MeshoptSimplifier,
} from 'meshoptimizer'
import fs from 'node:fs'
await Promise.all([
  MeshoptDecoder.ready,
  MeshoptEncoder.ready,
  MeshoptSimplifier.ready,
])
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({
    'meshopt.decoder': MeshoptDecoder,
    'meshopt.encoder': MeshoptEncoder,
  })
for (const sex of ['male', 'female']) {
  const doc = await io.read(
    'node_modules/open-anatomy-3d/models/anatomy-' + sex + '.glb',
  )
  for (const node of doc.getRoot().listScenes()[0].listChildren()) {
    if (!['skin', 'muscles'].includes(node.getName())) node.dispose()
    else
      for (const n of node.listChildren())
        if (/diaphragm|pelvic_floor|iliopsoas/.test(n.getName())) n.dispose()
  }
  await doc.transform(
    prune(),
    simplify({ simplifier: MeshoptSimplifier, ratio: 0.35, error: 0.0007 }),
    meshopt({ encoder: MeshoptEncoder, level: 'medium' }),
  )
  await io.write('public/' + sex + '.glb', doc)
}
const notices = []
for (const key of [
  'three',
  'jose',
  'fflate',
  'papaparse',
  'open-anatomy-3d',
  'pdfjs-dist',
  'pdf-lib',
  'pako',
  'tslib',
  '@pdf-lib/standard-fonts',
  '@pdf-lib/upng',
  'meshoptimizer',
  '@gltf-transform/core',
  '@gltf-transform/extensions',
  '@gltf-transform/functions',
  'vite',
]) {
  const dir = 'node_modules/' + key
  const license = fs
    .readdirSync(dir)
    .find((k) => /^licen[sc]e(\.md|\.txt)?$/i.test(k))
  if (!license) throw Error(key)
  notices.push(
    key +
      ' ' +
      JSON.parse(fs.readFileSync(dir + '/package.json')).version +
      '\n' +
      fs.readFileSync(dir + '/' + license),
  )
}
fs.writeFileSync(
  'public/notices.txt',
  fs.readFileSync('ATTRIBUTION.md') +
    '\nFitAtlas removed internal systems, simplified display, recolored and recompressed both models.\n' +
    notices.join('\n\n'),
)

for (const sex of ['male', 'female']) {
  const name = 'public/' + sex + '.glb',
    data = fs.readFileSync(name)
  fs.writeFileSync(name + '.1', data.subarray(0, 1800000))
  fs.writeFileSync(name + '.2', data.subarray(1800000))
  fs.unlinkSync(name)
}
