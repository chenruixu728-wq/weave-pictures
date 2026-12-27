'use strict';
// Static comparison viewer. Only signed previews are distributed.
const get=id=>document.getElementById(id);
const slider=get('slide'),stage=get('stage'),tabs=[...document.querySelectorAll('[data-case]')];
const modes=[...document.querySelectorAll('[data-mode]')],sizes=[...document.querySelectorAll('[data-size]')];
const cases={
  dusk:{cut:68.5,name:get('title').textContent,desc:get('desc').textContent,request:get('prompt').textContent,
    a:get('before').alt,b:get('after').alt},
  tea:{cut:29.2,name:'把黄茶壶改成樱桃红',desc:'只换搪瓷的颜色。看看壶嘴和壶盖，再对照黑色提手、杯子上的白点和墙上的光影。',
    request:'请只把左边茶壶的黄色搪瓷部分改成樱桃红，包括壶盖和壶嘴。保留黑色提手、深蓝色单白点茶杯、百叶窗光影和背景，保持尺寸、画幅、机位、构图和物体位置不变。',
    a:'原图，黄色搪瓷茶壶与深蓝色陶瓷杯',b:'改图，茶壶变成樱桃红，保留黑色提手和深蓝色杯子'}
};
let current='dusk',serial=0;
function setActive(list,active){for(const button of list)button.setAttribute('aria-pressed',String(button===active))}
function update(){
  const pos=Number(slider.value);
  stage.style.setProperty('--cut',pos+'%');
  stage.querySelector('.split').hidden=pos===0||pos===100;
  get('left').hidden=pos<20;
  get('right').hidden=pos>80;
  const mode=pos===0?'after':pos===100?'before':'split';
  setActive(modes,modes.find(b=>b.dataset.mode===mode));
  slider.setAttribute('aria-valuetext',pos===0?'修改后':pos===100?'原图':'原图占 '+pos+'%');
}
async function show(tab){
  const id=tab.dataset.case,spec=cases[id],request=++serial;
  get('failed').hidden=true;stage.setAttribute('aria-busy','true');
  try{
    const images=await Promise.all(['a','b'].map(async suffix=>{
      const image=new Image();image.src='assets/'+id+'-'+suffix+'.webp';await image.decode();return image;
    }));
    if(request!==serial)return;
    current=id;
    get('before').src=images[0].src;get('before').alt=spec.a;
    get('after').src=images[1].src;get('after').alt=spec.b;
    get('title').textContent=spec.name;get('desc').textContent=spec.desc;get('prompt').textContent=spec.request;
    setActive(tabs,tab);slider.value=spec.cut;update();
  }catch{if(request===serial)get('failed').hidden=false}
  finally{if(request===serial)stage.removeAttribute('aria-busy')}
}
tabs.forEach(button=>button.onclick=()=>show(button));
modes.forEach(button=>button.onclick=()=>{
  slider.value=button.dataset.mode==='before'?100:button.dataset.mode==='after'?0:cases[current].cut;
  update();
});
slider.addEventListener('input',update);
slider.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();
    slider.value=Number(slider.value)+(e.key==='ArrowLeft'?-2:2);
    update();
  }
});
function screen(button){
  get('studio').src='assets/'+button.dataset.size+'.webp';
  setActive(sizes,button);
}
sizes.forEach(b=>b.onclick=()=>screen(b));
get('ui').onclick=()=>{screen(sizes[matchMedia('(max-width:575px)').matches?1:0]);get('screens').showModal()};
get('close').onclick=()=>get('screens').close();
get('screens').addEventListener('click',e=>{
  const r=e.currentTarget.getBoundingClientRect();
  if(e.target===e.currentTarget&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))e.currentTarget.close();
});
for(const id of ['before','after'])get(id).onerror=()=>get('failed').hidden=false;
update();
