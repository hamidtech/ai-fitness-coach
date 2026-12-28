import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {ATTRIBUTION,ANATOMY_BY_KEY as catalog} from 'open-anatomy-3d'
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
 for(const m of meshes){const joint=catalog[m.name].system==='joints';m.visible=!joint||bones;m.material.color.set(m.name===pick?0x54e2cd:joint?0xffca57:bones?0x748498:[0x8391a2,0xffac46,0xf65547][rank(m.name)])}
 $('#region').textContent=catalog[pick].label
 $('#detail').textContent=bones?'Approximate joint center':['No specific emphasis','Supporting region','Primary region'][rank(pick)]
 $('#regions').value=pick
 renderer?.render(scene,cam)
}
function choices(){
 $('#regions').replaceChildren(...meshes.filter(m=>(catalog[m.name].system==='joints')===bones).map(m=>new Option(catalog[m.name].label,m.name)))
 paint()
}
$('#regions').onchange=e=>{pick=e.target.value;paint()}
for(const [button,dialog] of [['credits','licenses'],['nutrition','foods'],['files','upload']])$('#'+button).onclick=()=>$('#'+dialog).showModal()
$('#training').onclick=()=>$('#stage').scrollIntoView({block:'center'})
for(const id of ['layouts','modes'])document.querySelectorAll('#'+id+' button').forEach((b,i)=>b.onclick=()=>{
 $('#'+id+' .on').classList.remove('on');b.classList.add('on')
 if(id==='layouts'){document.body.className=['atlas','metrics','focus'][i];return}
 lower=!!i;pick=bones?(lower?'knee_l':'shoulder_l'):(lower?'quadriceps_l':'deltoid_l');paint()
})
let body
async function load(){
 const female=$('#sex').value==='female'
 $('#sex').disabled=true
 try{
 const model=(await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(female?'/female.glb':'/male.glb')).scene
 if(body){scene.remove(body);body.traverse(m=>{m.geometry?.dispose();m.material?.dispose()})}
 meshes=[];body=model;scene.add(model)
 const box=new T.Box3().setFromObject(model),h=box.getSize(new T.Vector3()).y
 model.position.sub(box.getCenter(new T.Vector3()))
 model.traverse(m=>{
 if(!m.isMesh)return
 if(m.name.startsWith('skin')){
 const mat=new T.MeshStandardMaterial({color:0xa9bbcc,side:T.DoubleSide})
 mat.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 pt;\n'+s.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\npt=(modelMatrix*vec4(transformed,1.)).xyz/'+h.toFixed(6)+';')
 s.fragmentShader='varying vec3 pt;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float y=pt.y;
 if(y<.37 && y>-.45 && !(abs(pt.x)>.124 && y<.02))discard;
 if(y<.037 && y>-.072 && abs(pt.x)<.12)diffuseColor.rgb=vec3(.042,.075,.12);`)
 };m.material=mat;return}
 if(!catalog[m.name]){m.visible=false;return}
 m.material=new T.MeshStandardMaterial({side:T.DoubleSide});meshes.push(m)
 })
 const fabric=new T.MeshStandardMaterial({color:0x31435b,roughness:.92})
 function cloth(x,y,rx,ry,rz){
 const m=new T.Mesh(new T.CylinderGeometry(rx*.93,rx,ry,48),fabric)
 m.scale.z=rz/rx;m.position.set(x,h*y,0);scene.add(m);m.name="kit";return m
 }
 for(const m of scene.children.filter(o=>o.name==="kit")){scene.remove(m);m.geometry.dispose();m.material.dispose()}
 cloth(0,.002,.172,.158,.147)
 for(const side of [-1,1])cloth(side*.084,-.049,.094,.154,.137)
 for(const a of Object.values(catalog).filter(a=>a.system==='joints')){
 const m=new T.Mesh(new T.SphereGeometry(.018,18,12),new T.MeshBasicMaterial({depthTest:false}));m.name=a.key;m.position.fromArray(female?a.anchorFemale:a.anchor);m.renderOrder=2;model.add(m);meshes.push(m)}
 cam.position.set(0,0,h*1.8);orbit.target.set(0,0,0);orbit.update();orbit.saveState();$('#status').hidden=true;choices()
 }finally{$('#sex').disabled=false}
}
async function start(){
 renderer=new T.WebGLRenderer({alpha:true,antialias:true});renderer.setPixelRatio(Math.min(2,devicePixelRatio));stage.append(renderer.domElement)
 scene.add(new T.HemisphereLight(0xffffff,0xaec1de,1.5))
 for(const z of [3,-3]){let l=new T.DirectionalLight(0xffffff,2);l.position.set(2,4,z);scene.add(l)}
 orbit=new OrbitControls(cam,renderer.domElement);orbit.minDistance=.6;orbit.maxDistance=5
 const draw=()=>renderer.render(scene,cam);orbit.addEventListener('change',draw)
 new ResizeObserver(()=>{cam.aspect=stage.clientWidth/stage.clientHeight;cam.updateProjectionMatrix();renderer.setSize(stage.clientWidth,stage.clientHeight);draw()}).observe(stage)
 $('#front').onclick=()=>orbit.reset();$('#back').onclick=()=>{orbit.reset();cam.position.z*=-1;orbit.update()}
 $('#plus').onclick=()=>{cam.position.lerp(orbit.target,.2);orbit.update()};$('#minus').onclick=()=>{cam.position.lerp(orbit.target,-.25);orbit.update()}
 $('#layer').onclick=()=>{bones=!bones;$('#layer').setAttribute('aria-pressed',bones);pick=bones?'shoulder_l':'deltoid_l';choices()}
 let down;stage.onpointerdown=e=>down=e;stage.onpointerup=e=>{if(!down||Math.hypot(e.clientX-down.clientX,e.clientY-down.clientY)>6)return
 const r=stage.getBoundingClientRect(),ray=new T.Raycaster();ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},cam)
 const hit=ray.intersectObjects(meshes.filter(m=>(catalog[m.name].system==='joints')===bones),false)[0];if(hit){pick=hit.object.name;paint()}}
 $('#sex').onchange=()=>load().catch(fail);await load()
}
function fail(e){console.error(e);$('#status').hidden=false;$('#status').textContent='3D unavailable. Check WebGL or reload.'}
paint();start().catch(fail)
import './files.js'
