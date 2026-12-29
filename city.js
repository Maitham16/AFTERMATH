const City=(()=>{
    const limit=1000,spacing=5.2
    const list=(n,f)=>Array.from({length:n},(_,i)=>f(i))
    const cap=x=>Math.max(0,Math.min(x,1))
    function stream(seed){
        return ()=>((seed=seed*16807%2147483647)/2147483647)
    }
    function layout(seed){
        const r=stream(seed)
        const blocks=[],homes=[]
        for(let i=0;i<64;i++){
            const col=i%8,row=i>>3
            const bank=col<4?-1:1
            const x=bank*(3.2+Math.abs(col-3.5)*spacing)
            const z=(row-3.5)*spacing
            const quay=col===3||col===4?1:.1+r()*.3
            const center=cap(1-Math.hypot(x,z)/23)
            const tower=i===36
            const park=!tower&&(i===27||r()<.115)
            const block={i,x,z,park,tower,quay,near:[],homes:[]}
            blocks.push(block)
            if(park)continue
            for(let n=0;n<(tower?1:4);n++){
                if(!tower&&r()<.09)continue
                const dx=tower?0:n%2?1:-1
                const dz=tower?0:n<2?-1:1
                const floors=tower?32:2+Math.floor(r()*6+center**2*43*r())
                const material=tower?2:floors>10?1:0
                const life=tower?710:material?190+220*r():80+330*r()
                const a={id:homes.length,block:i,x:x+dx,z:z+dz,
                    width:tower?2.45:1.28+.47*r(),
                    height:floors*.315,floors,material,life,fall:null}
                homes.push(a)
                block.homes.push(a)
            }
        }
        for(const a of blocks)for(const b of blocks)
            if(a!==b&&Math.hypot(a.x-b.x,a.z-b.z)<5.4)
                a.near.push(b.i)
        return {blocks,homes}
    }
    function simulate(map,storms,rain,care){
        const {homes,blocks}=map
        const years=[],events=[]
        let cover=blocks.map(b=>b.park?.76:.035)
        let wear=blocks.map(()=>0)
        const damage=homes.map(()=>0)
        const residents=homes.reduce((v,a)=>v+8*a.floors,0)
        const spans=[280,535,351]
        let corrosion=0,retreat=0
        for(let year=0;year<=limit;year++){
            const wet=rain*storms[year]
            if(year){
                wear=blocks.map(b=>care?0:cap(wear[b.i]+
                    (.0021+wet*(.0028+.003*b.quay)+cover[b.i]*.008)))
                cover=blocks.map(b=>{
                    const i=b.i,u=cover[i]
                    if(care)return u
                    const spread=b.near.reduce((v,j)=>v+cover[j],0)/b.near.length
                    const growth=.00035+.015*spread+.07*u
                    return cap(u+growth*(1-u)*wet*(.16+wear[i]+.23*b.quay))
                })
                if(!care){
                    corrosion+=.18+.82*wet
                    if(corrosion>235)retreat=Math.min(3.1,retreat+wet*.0029)
                }
            }
            let intact=0
            for(const a of homes){
                const b=blocks[a.block]
                if(year&&!care){
                    const load=.34+wet*(.48+.27*b.quay)+.24*cover[b.i]
                    damage[a.id]=cap(damage[a.id]+load/a.life)
                }
                if(damage[a.id]<1)intact++
                else if(a.fall===null){
                    a.fall=year
                    events.push({year,type:'collapse',id:a.id})
                }
            }
            const bridges=spans.map(life=>cap(corrosion/life))
            const prev=years.at(-1)
            if(prev)bridges.forEach((v,i)=>{
                if(v===1&&prev.bridges[i]<1)events.push({year,type:'span',id:i})
            })
            const mean=a=>a.reduce((x,y)=>x+y,0)/a.length
            years.push({year,cover,wear,bridges,intact,damage:damage.slice(),
                green:mean(cover),road:1-mean(wear),retreat,
                population:care?residents:0,power:care})
        }
        return {years,events}
    }
    function city(seed=73,rain=1){
        const map=layout(seed)
        const rand=stream(seed+319)
        const storms=list(limit+1,()=>rand()<.055?3.5:.53+rand()*.75)
        const kept=simulate(map,storms,rain,true)
        const wild=simulate(map,storms,rain,false)
        return {...map,seed,rain,kept,wild}
    }
    function frame(s,year,care=false){
        const i=Math.round(Math.max(0,Math.min(limit,year)))
        return (care?s.kept:s.wild).years[i]
    }
    return {city,frame,stream,cap,spacing,limit,list}
})()
if(typeof module!=='undefined')module.exports=City
