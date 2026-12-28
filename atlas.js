import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { ANATOMY_BY_KEY as catalog } from 'open-anatomy-3d'
export function mount(stage, rank, sex) {
  const $ = (s) => document.querySelector(s)
  let disposed = false,
    observer
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(34, 1, 0.01, 40)
  let meshes = [],
    pick = '',
    bones = false,
    renderer,
    orbit
  function paint() {
    for (const m of meshes) {
      const joint = catalog[m.name].system === 'joints'
      m.visible = !joint || bones
      m.material.color.set(
        m.name === pick
          ? 0x54e2cd
          : joint
            ? 0xffca57
            : bones
              ? 0x748498
              : [0x8391a2, 0xeeb35a, 0xfa846d][rank(m.name)],
      )
    }
    $('#region').textContent = catalog[pick]?.label || 'Choose a region'
    $('#detail').textContent = bones
      ? 'Approximate joint center'
      : ['No specific emphasis', 'Supporting region', 'Primary region'][
          rank(pick)
        ]
    $('#regions').value = pick
    renderer?.render(scene, cam)
  }
  function choices() {
    $('#regions').replaceChildren(
      new Option('Choose region', ''),
      ...meshes
        .filter((m) => (catalog[m.name].system === 'joints') === bones)
        .map((m) => new Option(catalog[m.name].label, m.name)),
    )
    paint()
  }
  $('#regions').onchange = (e) => {
    pick = e.target.value
    paint()
  }
  let body
  async function load() {
    const female = $('#sex').value === 'female'
    $('#sex').disabled = true
    try {
      const data = await Promise.all(
        [1, 2].map((n) =>
          fetch('/' + (female ? 'female' : 'male') + '.glb.' + n).then((r) =>
            r.arrayBuffer(),
          ),
        ),
      )
      const model = (
        await new GLTFLoader()
          .setMeshoptDecoder(MeshoptDecoder)
          .parseAsync(await new Blob(data).arrayBuffer(), '/')
      ).scene
      if (disposed) return
      if (body) {
        scene.remove(body)
        body.traverse((m) => {
          m.geometry?.dispose()
          m.material?.dispose()
        })
      }
      meshes = []
      body = model
      scene.add(model)
      const box = new T.Box3().setFromObject(model),
        h = box.getSize(new T.Vector3()).y
      model.position.sub(box.getCenter(new T.Vector3()))
      model.traverse((m) => {
        if (!m.isMesh) return
        if (m.name.startsWith('skin')) {
          const mat = new T.MeshStandardMaterial({
            color: 0xa9bbcc,
            side: T.DoubleSide,
          })
          mat.onBeforeCompile = (s) => {
            s.vertexShader =
              'varying vec3 pt;\n' +
              s.vertexShader.replace(
                '#include <worldpos_vertex>',
                '#include <worldpos_vertex>\npt=(modelMatrix*vec4(transformed,1.)).xyz/' +
                  h.toFixed(6) +
                  ';',
              )
            s.fragmentShader =
              'varying vec3 pt;\n' +
              s.fragmentShader.replace(
                '#include <color_fragment>',
                `#include <color_fragment>
 float y=pt.y;
 if(y<.37 && y>-.45 && !(abs(pt.x)>.124 && y<.02))discard;
 if(y<.037 && y>-.072 && abs(pt.x)<.12)diffuseColor.rgb=vec3(.042,.075,.12);`,
              )
          }
          m.material = mat
          return
        }
        if (!catalog[m.name]) {
          m.visible = false
          return
        }
        m.material = new T.MeshStandardMaterial({ side: T.DoubleSide })
        meshes.push(m)
      })
      const fabric = new T.MeshStandardMaterial({
        color: 0x31435b,
        roughness: 0.92,
      })
      function cloth(x, y, rx, ry, rz) {
        const m = new T.Mesh(
          new T.CylinderGeometry(rx * 0.93, rx, ry, 48),
          fabric,
        )
        m.scale.z = rz / rx
        m.position.set(x, h * y, 0)
        scene.add(m)
        m.name = 'kit'
        return m
      }
      for (const m of scene.children.filter((o) => o.name === 'kit')) {
        scene.remove(m)
        m.geometry.dispose()
        m.material.dispose()
      }
      cloth(0, 0.002, 0.172, 0.158, 0.147)
      for (const side of [-1, 1])
        cloth(side * 0.084, -0.049, 0.094, 0.154, 0.137)
      for (const a of Object.values(catalog).filter(
        (a) => a.system === 'joints',
      )) {
        const m = new T.Mesh(
          new T.SphereGeometry(0.018, 18, 12),
          new T.MeshBasicMaterial({ depthTest: false }),
        )
        m.name = a.key
        m.position.fromArray(female ? a.anchorFemale : a.anchor)
        m.renderOrder = 2
        model.add(m)
        meshes.push(m)
      }
      cam.position.set(0, 0, h * 1.8)
      orbit.target.set(0, 0, 0)
      orbit.update()
      orbit.saveState()
      $('#status').hidden = true
      choices()
    } finally {
      if (!disposed) $('#sex').disabled = false
    }
  }
  async function start() {
    renderer = new T.WebGLRenderer({ alpha: true, antialias: true })
    renderer.setPixelRatio(Math.min(2, devicePixelRatio))
    stage.append(renderer.domElement)
    scene.add(new T.HemisphereLight(0xffffff, 0xaec1de, 1.5))
    for (const z of [3, -3]) {
      let l = new T.DirectionalLight(0xffffff, 2)
      l.position.set(2, 4, z)
      scene.add(l)
    }
    orbit = new OrbitControls(cam, renderer.domElement)
    orbit.minDistance = 0.6
    orbit.maxDistance = 5
    const draw = () => renderer.render(scene, cam)
    orbit.addEventListener('change', draw)
    observer = new ResizeObserver(() => {
      cam.aspect = stage.clientWidth / stage.clientHeight
      cam.updateProjectionMatrix()
      renderer.setSize(stage.clientWidth, stage.clientHeight)
      draw()
    })
    observer.observe(stage)
    $('#front').onclick = () => orbit.reset()
    $('#back').onclick = () => {
      orbit.reset()
      cam.position.z *= -1
      orbit.update()
    }
    $('#plus').onclick = () => {
      cam.position.lerp(orbit.target, 0.2)
      orbit.update()
    }
    $('#minus').onclick = () => {
      cam.position.lerp(orbit.target, -0.25)
      orbit.update()
    }
    $('#layer').onclick = () => {
      bones = !bones
      $('#layer').setAttribute('aria-pressed', bones)
      pick = bones ? 'shoulder_l' : 'deltoid_l'
      choices()
    }
    let down
    stage.onpointerdown = (e) => (down = e)
    stage.onpointerup = (e) => {
      if (
        !down ||
        Math.hypot(e.clientX - down.clientX, e.clientY - down.clientY) > 6
      )
        return
      const r = stage.getBoundingClientRect(),
        ray = new T.Raycaster()
      ray.setFromCamera(
        {
          x: (2 * (e.clientX - r.left)) / r.width - 1,
          y: 1 - (2 * (e.clientY - r.top)) / r.height,
        },
        cam,
      )
      const hit = ray.intersectObjects(
        meshes.filter((m) => (catalog[m.name].system === 'joints') === bones),
        false,
      )[0]
      if (hit) {
        pick = hit.object.name
        paint()
      }
    }
    $('#sex').onchange = () => load().catch(fail)
    await load()
  }
  function fail(e) {
    if (disposed) return
    console.error(e)
    $('#status').hidden = false
    $('#status').textContent = '3D unavailable. Check WebGL or reload.'
  }
  $('#sex').value = sex
  paint()
  start().catch(fail)
  return () => {
    disposed = true
    observer?.disconnect()
    orbit?.dispose()
    scene.traverse((o) => {
      o.geometry?.dispose()
      o.material?.dispose()
    })
    renderer?.dispose()
  }
}
