const $=id=>document.getElementById(id)
const all=q=>document.querySelectorAll(q)
const print=(id,text)=>$(id).textContent=text
const pct=n=>Math.round(n*100)+'%'
let town=City.city()
let care=true,night=false,year=0,block=36
let mapped=false
let running=false,speed=20,carry=0,last
const scene=Scenery($('city'),id=>{
    block=id
    inspect(City.frame(town,year,care))
})
function inspect(f){
    const b=town.blocks[block]
    markBlock()
    const left=b.homes.filter(a=>f.damage[a.id]<1)
    const name=b.tower?'Meridian Hall':b.park?'City park':
        (b.x>0?'East':'West')+(b.quay===1?' waterfront':' district')
    print('district','Block '+(b.i+1)+' / '+(b.x>0?'East':'West')+' bank')
    print('landmark',name)
    const count=b.park?'Parkland':left.length+' of '+b.homes.length+' standing'
    print('report',count+' · '+pct(f.cover[b.i])+' growth')
    const dates=b.homes.map(a=>a.fall).filter(Boolean).sort((a,b)=>a-b)
    const next=dates.find(t=>t>year)
    print('watch',!dates.length?'Inspect Meridian Hall →':
        next?'Jump to local collapse →':'Replay first collapse →')
    $('watch').onclick=()=>dates.length?jump(next||dates[0]):shot('tower')
}
function markBlock(){
    const pin=$('pin'),b=town.blocks[block]
    pin.hidden=!mapped
    if(!mapped)return
    const w=$('city').clientWidth,h=$('city').clientHeight
    const r=73*Math.max(1,.96*h/w)
    const scale=h/(2*Math.tan(39*Math.PI/360)*(r-b.z*Math.cos(1.54)))
    pin.dataset.number=b.i+1
    Object.assign(pin.style,{
        left:w/2+b.x*scale+'px',
        top:h/2+b.z*Math.sin(1.54)*scale+'px',
        width:4.7*scale+'px',
        height:4.7*scale+'px'
    })
}
new ResizeObserver(markBlock).observe($('city'))
function chart(){
    const history=care?town.kept:town.wild
    const paths=['','','']
    for(let i=0;i<=year;i++){
        const f=history.years[i]
        const data=[f.intact/town.homes.length,f.road,f.green]
        data.forEach((v,k)=>{
            paths[k]+=(i?'L':'M')+(i*.3).toFixed(1)+' '+(82-80*v).toFixed(2)
        })
    }
    paths.forEach((path,k)=>$('line'+k).setAttribute('d',path))
    $('cursor').setAttribute('d','M'+year*.3+' 0V84')
}
const bridges=f=>f.bridges.filter(w=>w<1).length
function update(){
    const f=City.frame(town,year,care)
    scene.build(town,f,night)
    document.body.classList.toggle('gone',!care)
    print('pop',f.population.toLocaleString('en-US'))
    print('spans',bridges(f)+' / 3')
    print('power',f.power?'Grid online':'Grid offline')
    print('intact',f.intact+' / '+town.homes.length)
    print('road',pct(f.road))
    print('green',pct(f.green))
    print('status',care?'Maintained':'Abandoned')
    print('empty',care?'Remove all people':'Compare maintained city')
    print('mode',night?'Day view':'Night view')
    $('year').value=$('number').value=year
    for(const el of all('[data-rain]')){
        el.setAttribute('aria-pressed',+el.dataset.rain===town.rain)
    }
    inspect(f)
    chart()
}
function play(on){
    running=on
    carry=0
    print('play',on?'Pause':'Play')
    $('play').classList.toggle('active',on)
}
function seek(t){
    play(false)
    year=City.frame(town,t).year
    update()
}
$('year').oninput=e=>seek(+e.target.value)
$('number').onchange=e=>seek(+e.target.value)
$('number').onkeydown=e=>{
    if(e.key==='Enter')e.target.blur()
}
$('back').onclick=()=>seek(year-1)
$('next').onclick=()=>seek(year+1)
$('empty').onclick=()=>{
    care=!care
    seek(year)
}
$('mode').onclick=()=>{
    night=!night
    update()
}
$('model').onclick=()=>$('notes').showModal()
for(const el of all('[data-rain]')){
    el.onclick=()=>{
        town=City.city(town.seed,+el.dataset.rain)
        seek(year)
    }
}
function shot(name){
    scene.view(name)
    mapped=name==='map'
    markBlock()
    for(const el of all('[data-shot]'))
        el.setAttribute('aria-pressed',el.dataset.shot===name)
    if(name==='tower'){
        block=36
        inspect(City.frame(town,year,care))
    }
}
for(const el of all('[data-shot]'))
    el.onclick=()=>shot(el.dataset.shot)
function freeCamera(){
    mapped=false
    markBlock()
    for(const el of all('[data-shot]'))
        el.setAttribute('aria-pressed',false)
}
$('city').addEventListener('pointermove',e=>{
    if(e.buttons&&Math.hypot(e.movementX,e.movementY)>1)freeCamera()
})
$('city').addEventListener('wheel',freeCamera)
function jump(t){
    care=false
    seek(t)
}
$('first').onclick=()=>{
    const e=town.wild.events.find(e=>e.type==='collapse')
    block=town.homes[e.id].block
    shot('map')
    jump(e.year)
}
$('cross').onclick=()=>{
    const spans=town.wild.events.filter(e=>e.type==='span')
    shot('river')
    jump((spans.find(e=>e.year>year)||spans[0]).year)
}
$('bell').onclick=()=>{
    shot('tower')
    jump(town.blocks[36].homes[0].fall)
}
function rate(v){
    speed=v
    print('speed',v+' yr/s')
}
$('speed').onclick=()=>rate(speed===20?100:speed===100?2:20)
$('play').onclick=()=>{
    if(!running&&year===City.limit)seek(0)
    play(!running)
}
$('reset').onclick=()=>{
    town=City.city()
    care=true
    night=false
    block=36
    rate(20)
    shot('skyline')
    seek(0)
}
$('csv').onclick=()=>{
    const rows=['seed,rain,scenario,year,people,buildings,bridges,road,vegetation']
    for(const key of ['kept','wild']){
        for(const f of town[key].years)
            rows.push([town.seed,town.rain,key,f.year,f.population,
                f.intact,bridges(f),f.road,f.green].join(','))
    }
    const a=document.createElement('a')
    const data=new Blob([rows.join('\n')],{type:'text/csv'})
    a.href=URL.createObjectURL(data)
    a.download='Meridian-'+town.rain+'.csv'
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function loop(ms){
    const dt=Math.min(.25,(ms-(last??ms))/1000)
    last=ms
    if(running){
        carry+=dt*speed
        if(carry>=1){
            const step=Math.floor(carry)
            carry-=step
            year=Math.min(City.limit,year+step)
            if(year===City.limit)play(false)
            update()
        }
    }
    scene.draw(ms/1000)
    requestAnimationFrame(loop)
}
update()
requestAnimationFrame(loop)
