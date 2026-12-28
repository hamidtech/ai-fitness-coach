import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {ATTRIBUTION,ANATOMY_BY_KEY as catalog} from 'open-anatomy-3d'
import url from 'open-anatomy-3d/models/anatomy-male.glb?url'
const $=s=>document.querySelector(s)
$('#credit').textContent=ATTRIBUTION+' FitAtlas adds region colors. Illustrated demo only. https://creativecommons.org/licenses/by/4.0/'
const foods=[['قرمه سبزی','ghormeh sabzi قورمه سبزی'],['عدسی','adasi lentils'],['Crème brûlée','dessert'],['味噌汁','miso soup']]
const norm=s=>s.normalize('NFKD').replace(/\p{M}/gu,'').replaceAll('ي','ی').replaceAll('ك','ک').replace(/[\s‌]/gu,'').toLowerCase()
function search(){const out=$('#food');out.replaceChildren();for(const [name,aliases] of foods.filter(row=>norm(row.join(' ')).includes(norm($('input').value)))){let el=document.createElement('div');el.dir='auto';el.textContent=name;out.append(el)}if(!out.childElementCount)out.textContent='No matching foods'}
$('input').oninput=search;search()
const stage=$('#stage'),scene=new T.Scene(),cam=new T.PerspectiveCamera(34,1,.01,40)
let meshes=[],pick='deltoid_l',lower=false,bones=false,renderer,orbit
const groups=[['Chest',9],['Shoulders',7],['Back',11],['Arms',5]],legs=[['Quads',8],['Hamstrings',6],['Glutes',7],['Calves',4]]
function paint(){
 $('#bars').innerHTML=(lower?legs:groups).map(([k,n])=>'<div><label>'+k+'</label><span><i style="width:'+n*8+'%"></i></span>'+n+'</div>').join('')
 const rank=name=>(lower?/quadriceps|hamstrings|gluteal|calf/:/chest|deltoid|upper_arm|back_muscles/).test(name)?2:(lower?/abdominal|adductors|shin/:/abdominal|trapezius|forearm|rotator/).test(name)?1:0
 for(const m of meshes){const muscle=catalog[m.name].system==='muscles';m.visible=bones?!muscle:muscle||/skull|mandible|hand_|foot_|pelvis/.test(m.name);m.material.color.set(m.name===pick&&!bones?0x54e2cd:[0x8391a2,0xffac46,0xf65547][rank(m.name)])}
 $('#region').textContent=bones?'Skeleton':catalog[pick].label
 $('#detail').textContent=bones?'Bone layer • rotate to explore.':['No specific emphasis','Supporting region','Primary region'][rank(pick)]+' • '+(lower?'Lower':'Upper')+' body session'
 renderer?.render(scene,cam)
}
paint()
async function start(){
 renderer=new T.WebGLRenderer({alpha:true,antialias:true});renderer.setPixelRatio(Math.min(2,devicePixelRatio));stage.append(renderer.domElement)
 const model=(await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url)).scene
 scene.add(model);model.traverse(m=>{if(!m.isMesh)return;m.visible=false;if(!['muscles','skeleton'].includes(catalog[m.name]?.system))return;m.material=new T.MeshStandardMaterial({side:T.DoubleSide});meshes.push(m)})
 const box=new T.Box3().setFromObject(model);model.position.sub(box.getCenter(new T.Vector3()))
 scene.add(new T.HemisphereLight(0xffffff,0xaec1de,1.6))
 for(const z of [3,-3]){let l=new T.DirectionalLight(0xffffff,1.9);l.position.set(2,4,z);scene.add(l)}
 cam.position.z=box.getSize(new T.Vector3()).y*1.78;orbit=new OrbitControls(cam,renderer.domElement);orbit.minDistance=.6;orbit.maxDistance=5
 const draw=()=>renderer.render(scene,cam);orbit.addEventListener('change',draw)
 new ResizeObserver(()=>{cam.aspect=stage.clientWidth/stage.clientHeight;cam.updateProjectionMatrix();renderer.setSize(stage.clientWidth,stage.clientHeight);draw()}).observe(stage)
 $('#status').remove();paint()
 $('#front').onclick=()=>orbit.reset();$('#back').onclick=()=>{orbit.reset();cam.position.z*=-1;orbit.update()}
 $('#layer').onclick=()=>{bones=!bones;$('#layer').textContent=bones?'Muscles':'Skeleton';paint()}
 let down;stage.onpointerdown=e=>down=e;stage.onpointerup=e=>{if(!down||bones||Math.hypot(e.clientX-down.clientX,e.clientY-down.clientY)>6)return
 const r=stage.getBoundingClientRect(),ray=new T.Raycaster();ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},cam)
 let hit=ray.intersectObjects(meshes.filter(m=>m.visible),false)[0];if(hit){pick=hit.object.name;paint()}}
}
document.querySelectorAll('#modes button').forEach((b,i)=>b.onclick=()=>{$('.on').classList.remove('on');b.classList.add('on');lower=!!i;pick=lower?'quadriceps_l':'deltoid_l';paint()})
start().catch(e=>{console.error(e);$('#status').textContent='3D unavailable. Weekly sets are shown below.'})
