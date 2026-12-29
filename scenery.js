function Scenery(canvas,pick){
    const T=THREE,scene=new T.Scene()
    const camera=new T.PerspectiveCamera(39,1,.045,240)
    const gl=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true})
    gl.setPixelRatio(Math.min(2,devicePixelRatio))
    const sky=new T.HemisphereLight(0xfff9ef,0xa0adce,1.56)
    const sun=new T.DirectionalLight(0xffe6c6,2.2)
    sun.position.set(-25,38,19)
    scene.add(sky,sun)
    gl.shadowMap.enabled=true
    gl.shadowMap.type=T.PCFShadowMap
    gl.shadowMap.autoUpdate=false
    sun.castShadow=true
    sun.shadow.mapSize.set(2048,2048)
    Object.assign(sun.shadow.camera,{left:-36,right:36,top:36,bottom:-36,near:1,far:115})
    sun.shadow.camera.updateProjectionMatrix()
    sun.shadow.normalBias=.026
    sun.shadow.bias=-.0002
    const matte=new T.MeshLambertMaterial()
    const flat=new T.MeshBasicMaterial()
    const cube=new T.BoxGeometry()
    const rock=new T.IcosahedronGeometry(1,0)
    const cone=new T.ConeGeometry(1,1,7)
    const tint=new T.Color(),tmp=new T.Object3D()
    const pools=[]
    function pool(shape,material,capacity,shade=true){
        const m=new T.InstancedMesh(shape,material,capacity)
        m.count=0
        m.frustumCulled=false
        m.castShadow=shade
        m.receiveShadow=true
        scene.add(m)
        pools.push(m)
        return m
    }
    function put(m,c,x,y,z,w,h,d,turn=0,tilt=0){
        tmp.position.set(x,y,z)
        tmp.scale.set(w,h,d)
        tmp.rotation.set(0,turn,tilt,'YXZ')
        tmp.updateMatrix()
        m.setMatrixAt(m.count,tmp.matrix)
        m.setColorAt(m.count++,tint.set(c))
    }
    const boxes=pool(cube,matte,18000)
    const panels=pool(cube,flat,3200,false)
    const leaves=pool(rock,matte,15000)
    const crowns=pool(cone,matte,7800)
    const stone=pool(rock,matte,2600)
    const road=pool(cube,matte,4200,false)
    function facade(floors,lit){
        const paper=document.createElement('canvas')
        paper.width=192
        paper.height=floors*42
        const c=paper.getContext('2d')
        const rand=City.stream(floors*421)
        c.fillStyle=lit?'#43465a':'#f9f4e9'
        c.fillRect(0,0,paper.width,paper.height)
        for(let i=0;i<floors;i++)for(let j=0;j<5;j++){
            const x=9+j*36,y=i*42+6
            const light=rand()
            c.fillStyle='#182a42'
            c.fillRect(x,y,29,30)
            c.fillStyle=lit?light<.46?'#ffcd72':'#232837':
                light<.3?'#59758b':light<.75?'#799aa8':'#3e5b72'
            c.fillRect(x+1,y+4,27,24)
            c.fillStyle=lit?'#696075':'#c3cdd1'
            c.fillRect(x+13,y+4,1,24)
            c.fillRect(x-2,y+30,33,2)
        }
        const map=new T.CanvasTexture(paper)
        map.colorSpace=T.SRGBColorSpace
        map.anisotropy=4
        const paint=lit?T.MeshBasicMaterial:T.MeshLambertMaterial
        return pool(cube,new paint({map}),280)
    }
    const walls=[false,true].map(n=>[5,11,22].map(h=>facade(h,n)))
    const roofs=[0xbc694e,0xb55c48,0x596573,0xcac1ab]
    const paint=[0xffd69a,0xffdbbd,0xecd2be,0xbdc8cf,0xffefe0]
    function house(a,f,lit){
        const {id,x,z,height:h,width:w,material}=a
        const d=f.damage[id]
        const rand=City.stream(id*1761+77)
        if(d>=1){
            const age=f.year-a.fall
            const height=(material===2?2.45:.73)/(1+age*.003)
            put(boxes,0x837a68,x,.18,z,w,.3,w)
            for(let i=0;i<8;i++){
                const size=.13+rand()*.31
                const y=height*rand()
                put(stone,i%2?0x988a70:0x736e60,x+(rand()-.5)*w,.21+y*.55,
                    z+(rand()-.5)*w,size,y*.7+.1,size,rand()*3,rand()-.5)
            }
            put(boxes,0x877b68,x-w*.4,.15+height/2,z,.17,height,w*.77)
            return
        }
        const c=material===2?0xefaa72:material?0xc1dfed:paint[id%5]
        const color=new T.Color(c).lerp(new T.Color(0x747862),d*.77)
        const mesh=walls[Number(lit)][h>5?2:h>2.3?1:0]
        put(mesh,lit?0xffffff:color,x,.13+h/2,z,w,h,w)
        put(boxes,0x655f59,x,.18,z,w+.08,.18,w+.08)
        const top=h+.16
        put(boxes,0x918c82,x,top,z,w+.06,.117,w+.06)
        if(d<.77){
            put(boxes,roofs[id%4],x,top+.176,z,w*.69,.28,w*.73)
            if(h>2)put(boxes,0x718189,x+.18,top+.45,z,.4,.32,.49)
        }
        if(material===2)clock(x,top,z,lit,d)
        for(let j=0;j<18*d-1;j++){
            const side=j%2?1:-1
            const dx=(rand()-.5)*w*.73
            put(boxes,0x343b3c,x+dx,.26+rand()*(h-.2),z+side*w*.5,.23,.21,.03)
        }
        const ivy=f.cover[a.block]*d
        for(let j=0;j<16*ivy-1;j++){
            const side=j%2?1:-1
            const y=rand()*h*ivy
            put(leaves,j%3?0x416636:0x87a83f,x+side*w*.48,.18+y,
                z+(rand()-.5)*w,.23,.49,.21)
        }
    }
    const dials=pool(new T.CylinderGeometry(.5,.5,.065,40).rotateX(Math.PI/2),flat,4)
    function clock(x,y,z,lit,d){
        put(boxes,0xb17552,x,y+.82,z,1.87,1.62,1.87)
        for(let i=0;i<4;i++){
            const t=i*Math.PI/2,s=Math.sin(t),c=Math.cos(t)
            put(dials,lit?0xffdd85:0xfff1d0,x+s*.94,y+.85,z+c*.94,1.18,1.18,1,t)
            put(boxes,0x35312c,x+s,y+1,z+c,.062,.46,.046,t)
            put(boxes,0x35312c,x+s+c*.13,y+.8,z+c-s*.13,.3,.065,.045,t)
        }
        put(boxes,0xffdb9c,x,y+1.65,z,2,.15,2)
        if(d<.89){
            put(crowns,0x438780,x,y+2.51,z,1.39,1.73,1.39)
            put(boxes,0xfcc46b,x,y+3.46,z,.085,.77,.085)
        }
    }
    function tree(x,z,h,k){
        put(boxes,0x64422f,x,h*.29,z,.099*h,.58*h,.099*h)
        const c=[0x235b43,0x588f39,0x759f46,0x407940,0xa0ae42][k%5]
        if(k%3===0){
            put(crowns,c,x,h*.63,z,h*.32,h*.82,h*.32)
            put(crowns,0x356b45,x,h*.88,z,h*.23,h*.61,h*.23)
        }else{
            put(leaves,c,x,h*.78,z,h*.39,h*.46,h*.36,k)
            put(leaves,c,x+h*.19,h*.66,z-h*.11,h*.31,h*.32,h*.32,k)
        }
    }
    function woodland(b,f){
        const r=City.stream(b.i*75+335)
        const green=f.cover[b.i]
        for(let j=0;j<52;j++){
            const x=b.x+(r()-.5)*5.15,z=b.z+(r()-.5)*5.15
            const threshold=r()*.98,h=.94+r()*2.9
            const scale=City.cap((green-threshold)*4)
            if(scale<.06||Math.abs(x)<2.65+f.retreat)continue
            if(b.homes.some(a=>f.damage[a.id]<1&&
                Math.max(Math.abs(x-a.x),Math.abs(z-a.z))<a.width/2+.18))continue
            const age=f.power?0:Math.min(1,f.year/780)
            tree(x,z,(b.park?1.18:h*(.57+age*.64))*scale,j+b.i)
        }
    }
    const streets=Streets({T,pool,put,cube,matte,flat,boxes,panels,road,tree,stone,leaves})
    function build(s,f,night){
        for(const m of pools)m.count=0
        sky.intensity=night?.57:1.55
        sun.intensity=night?.28:2.27
        scene.fog=new T.FogExp2(night?0x243450:0xd9e1d7,night?.018:.012)
        canvas.classList.toggle('dark',night)
        streets.build(s,f,night)
        for(const b of s.blocks)woodland(b,f)
        for(const a of s.homes)house(a,f,night&&f.power)
        for(const m of pools){
            if(m.count>m.instanceMatrix.count)throw Error('Increase batch capacity')
            m.instanceMatrix.needsUpdate=true
            if(m.instanceColor)m.instanceColor.needsUpdate=true
        }
        gl.shadowMap.needsUpdate=true
    }
    const shots={
        skyline:[0,2.65,1,40,-.44,.45],
        river:[0,1.6,0,23,.02,.15],
        tower:[5.8,6.65,2.6,24,-.82,.21],
        street:[6.5,.75,0,9,-1.57,.053],
        map:[0,0,0,73,0,1.54]
    }
    let pose=shots.skyline.slice()
    function view(name){pose=shots[name].slice()}
    function draw(time){
        const w=canvas.clientWidth,h=canvas.clientHeight,ratio=gl.getPixelRatio()
        if(!w||!h)return
        if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio))
            gl.setSize(w,h,false)
        camera.aspect=w/h
        camera.updateProjectionMatrix()
        const [x,y,z,dist,a,b]=pose
        const r=dist*Math.max(1,.96/camera.aspect)
        camera.position.set(x+r*Math.sin(a)*Math.cos(b),y+r*Math.sin(b),
            z+r*Math.cos(a)*Math.cos(b))
        camera.lookAt(x,y,z)
        streets.move(time)
        gl.render(scene,camera)
    }
    let drag
    canvas.onpointerdown=e=>{
        canvas.setPointerCapture(e.pointerId)
        drag={x:e.clientX,y:e.clientY,a:pose[4],b:pose[5]}
    }
    canvas.onpointermove=e=>{
        if(!drag)return
        pose[4]=drag.a+(drag.x-e.clientX)*.006
        pose[5]=T.MathUtils.clamp(drag.b+(e.clientY-drag.y)*.005,.014,1.56)
    }
    canvas.onpointercancel=()=>drag=null
    canvas.onpointerup=e=>{
        if(!drag)return
        const d=Math.hypot(e.clientX-drag.x,e.clientY-drag.y)
        drag=null
        if(d>5)return
        const ray=new T.Raycaster(),p=new T.Vector3()
        ray.setFromCamera(new T.Vector2(2*e.offsetX/canvas.clientWidth-1,
            1-2*e.offsetY/canvas.clientHeight),camera)
        for(const m of walls.flat())m.computeBoundingSphere()
        const hits=ray.intersectObjects(walls.flat(),false)
        if(hits.length){
            const hit=hits[0],matrix=new T.Matrix4()
            hit.object.getMatrixAt(hit.instanceId,matrix)
            p.setFromMatrixPosition(matrix)
        }else if(!ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),p))return
        const col=Math.floor((Math.abs(p.x)-3.2)/5.2)
        const row=Math.floor(p.z/5.2+4)
        if(col>=0&&col<4&&row>=0&&row<8)
            pick(row*8+(p.x>0?4+col:3-col))
    }
    canvas.onwheel=e=>{
        e.preventDefault()
        pose[3]=T.MathUtils.clamp(pose[3]*Math.exp(e.deltaY*.001),2,85)
    }
    return {build,draw,view}
}
