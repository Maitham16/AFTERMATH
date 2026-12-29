function Streets(tools){
    const {T,pool,put,cube,matte,flat,boxes,panels,road,tree,stone,leaves}=tools
    const moving=pool(cube,matte,4600,false)
    const light=pool(cube,flat,1800,false)
    const glass=pool(cube,matte,1800,false)
    const steps=5.2
    let current,night
    function build(s,f,dark){
        current=f
        night=dark
        const age=f.power?0:f.year
        const rand=City.stream(s.seed+91)
        const bank=2.57+f.retreat
        put(road,0x297e95,0,-.52,0,180,.2,180)
        for(const j of [-1,1]){
            const w=24.35-bank
            put(road,0x756453,j*(24.35-w/2),-.53,0,w,.96,42.85)
            const asphalt=new T.Color(0x596572).lerp(new T.Color(0x698345),1-f.road)
            put(road,asphalt,j*(24.35-w/2),-.032,0,w,.064,42.8)
            for(let k=0;k<52;k++){
                const z=k*.82-20.95
                const h=Math.max(.15,.55-age*.0009*rand())
                put(boxes,0x867c6f,j*bank,h/2-.48,z,.24,h,.796)
            }
        }
        for(let i=0;i<190;i++){
            const t=i*.33,r=52+rand()*22
            if(Math.abs(Math.sin(t))<.085)continue
            put(stone,i%2?0x578371:0x507774,r*Math.sin(t),-1,r*Math.cos(t),
                6+rand()*9,3+rand()*8,7+rand()*7,t)
        }
        for(const b of s.blocks){
            const green=f.cover[b.i],wear=f.wear[b.i]
            const color=new T.Color(0xd0c3aa).lerp(new T.Color(0x738a3b),green)
            const inset=b.quay===1?Math.max(0,bank-3.72):0
            put(road,color,b.x+Math.sign(b.x)*inset/2,.055,b.z,4.16-inset,.11,4.16)
            const x=b.x+Math.sign(b.x)*2.6
            const z=b.z+2.6
            for(let k=-2;k<=2;k++){
                if(rand()>wear)put(road,0xffe6a2,x,.009,b.z+k,.044,.014,.51)
                if(rand()>wear)put(road,0xffe6a2,b.x+k,.009,z,.51,.014,.044)
            }
            for(let j=-2;j<=2;j++){
                if(rand()>wear)put(road,0xe6e1d4,x+j*.165,.012,z-.83,.092,.01,.32)
            }
            if(age<97+b.i){
                const u=b.x+1.93,v=b.z+1.91
                put(boxes,0x394251,u,.63,v,.041,1.05,.041)
                put(boxes,0x394251,u,1.16,v+.116,.047,.05,.28)
                const on=dark&&f.power
                put(on?panels:boxes,on?0xffeca3:0x657077,u,1.13,v+.27,.1,.047,.21)
                if(on)put(panels,0xc49953,u,.016,v+.71,.53,.008,.38)
            }
            for(let i=0;i<22;i++){
                const a=rand()-.5,p=rand()*4-2,q=rand()
                if(q>wear||b.z>18&&i%2)continue
                const u=i%2?b.x+p:x+a,v=i%2?z+a:b.z+p
                put(road,0x353934,u,.016,v,.05,.016,.28,17*q)
                if(q<green)put(leaves,0x769541,u,.052,v,.19,.126,.2)
            }
        }
        f.bridges.forEach((v,i)=>{
            const z=(i-1)*10.4
            for(const x of [-1.98,1.98]){
                put(boxes,0x807566,x,-.315,z,.46,.74,.92)
                if(v===1)put(stone,0x7a7966,x,.012,z,.46,.37,.31)
            }
            if(v===1)return
            put(boxes,0x515669,0,-.06,z,bank*2+.18,.135,1.12)
            const c=i===1?0xcd523d:0x739193
            for(const j of [-1,1]){
                const side=z+.57*j
                put(boxes,c,0,.135,side,bank*2,.056,.055)
                for(let k=-6;k<=6;k++)
                    put(boxes,c,k*bank/6,.066,side,.041,.19,.041)
                const dx=bank/5,h=i===1?.93:.54
                put(boxes,c,0,h,side,bank*2,.067,.067)
                for(let k=0;k<10;k++)
                    put(boxes,c,-bank+(k+.5)*dx,h*.5,side,.066,
                        Math.hypot(dx,h),.066,0,(k%2?1:-1)*Math.atan2(dx,h))
            }
        })
    }
    const wrap=(v,n)=>((v%n)+n)%n
    const colors=[0xffbf39,0xd95143,0xffeee1,0x275272,0x91b3c9,0xf6f5ee]
    function travel(time,shift){
        const t=time+shift
        const part=City.cap(wrap(t,6)/3)
        return Math.floor(t/6)+part*part*(3-2*part)
    }
    function car(x,z,a,k,active){
        const paint=active?colors[k%6]:0x845d47
        put(moving,paint,x,.101,z,.386,.134,.21,a)
        put(glass,0x294251,x,.198,z,.23,.067,.185,a)
        put(moving,paint,x,.238,z,.22,.031,.18,a)
        const c=Math.cos(a),s=Math.sin(a)
        for(const j of [-1,1]){
            if(night&&active)
                put(light,0xfff2b1,x+c*.195+s*j*.067,.11,z-s*.195+c*j*.067,.02,.055,.05,a)
            for(const d of [-1,1])
                put(moving,0x222836,x+c*d*.12+s*j*.1,.05,
                    z-s*d*.12+c*j*.1,.069,.083,.035,a)
        }
    }
    function move(time){
        if(!current)return
        const f=current,live=f.power,t=live?time:0
        moving.count=glass.count=light.count=0
        const east=travel(t,0),north=travel(t,3)
        const green=wrap(t,6)<3
        for(let i=-1;i<=1;i++)for(const d of [-1,1]){
            for(let k=0;k<9;k++){
                if(!live&&f.year>=13+((k+4*i+8)*13)%40)continue
                const u=wrap(k+east,9)
                const x=u<4?-24+u*steps:u<5?-3.2+(u-4)*6.4:3.2+(u-5)*steps
                car((x-.72)*d,i*10.4+d*.235,d===1?0:Math.PI,k+7+i,live)
            }
        }
        for(let j=0;j<10;j++){
            const x=(j<5?-1:1)*(3.2+(j%5)*steps)
            for(let k=0;k<8;k++){
                const d=k%2?1:-1
                if(live||f.year<k*6+4)
                    car(x-d*.235,d*((wrap(k+north,8)-4)*steps-.72),
                        -d*Math.PI/2,j+k,live)
            }
            for(let k=-1;k<=1;k++){
                const z=k*10.4-.62
                if(!live&&f.year>80)continue
                put(moving,0x31343b,x+.62,.37,z,.048,.74,.048)
                put(moving,0x263346,x+.62,.82,z,.121,.256,.11)
                if(live)put(light,green?0x35ffad:0xff453e,x+.62,
                    green?.76:.884,z+.064,.083,.075,.025)
            }
        }
        if(live)for(let k=0;k<320;k++){
            const j=k%10,d=j<5?-1:1
            const x=d*(3.2+j%5*steps)-(j%5===4?d:-d)*.65
            const way=k%3?1:-1
            const z=wrap(k*7.71+time*way*(.24+k%7*.034),41.6)-20.8
            const stride=Math.sin(k+time*8)
            put(moving,colors[k%6],x,.257+Math.abs(stride)*.009,z,.081,.13,.071)
            put(moving,0xe6b592,x,.364,z,.073,.077,.068)
            for(const leg of [-1,1])
                put(moving,0x273446,x+leg*.021,.168,z+leg*stride*.034,.03,.118,.035)
        }
        for(let i=0;i<190;i++){
            const x=Math.sin(217*i)*(2.33+f.retreat)
            const z=wrap(i*.417+time*.52,74)-37
            put(light,night?0x41678d:0x7bc7c9,x,-.407,z,.046+i%5*.03,.012,.16+i%7*.09)
        }
        if(!live&&f.year>=5)for(let k=0;k<19;k++){
            const x=wrap(k*.91+time*2,53)-27
            const y=6.4+Math.sin(k*17+time*.62)
            for(const j of [-1,1])
                put(moving,0x22303a,x+j*.12,y,-1+k*.45,.265,.028,.074,0,
                    j*Math.sin(time*6+k)*.51)
        }
        for(const m of [moving,glass,light]){
            m.instanceMatrix.needsUpdate=true
            if(m.instanceColor)m.instanceColor.needsUpdate=true
        }
    }
    return {build,move}
}
