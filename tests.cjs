const test=require('node:test')
const assert=require('node:assert/strict')
const {city,frame}=require('./city.js')
const s=city()
test('same map and starting state on both timelines',()=>{
    assert.equal(s.blocks.length,64)
    assert.equal(s.blocks.filter(b=>b.park).length,7)
    assert.equal(s.homes.length,197)
    const a=frame(s,0,true),b=frame(s,0)
    assert.equal(a.population,9744)
    assert.equal(b.population,0)
    assert.equal(b.power,false)
    assert.deepEqual(a,{...b,population:9744,power:true})
    for(const block of s.blocks){
        assert.ok(block.near.length>=2)
        for(const i of block.near)assert.ok(s.blocks[i].near.includes(block.i))
    }
})
test('scrubbing is bounded and deterministic',()=>{
    assert.equal(frame(s,-1).year,0)
    assert.equal(frame(s,1100).year,1000)
    assert.deepEqual(frame(city(),603),frame(s,603))
    assert.notDeepEqual(frame(city(74),603),frame(s,603))
    assert.notEqual(frame(s,0).damage,frame(s,1).damage)
})
test('every maintained year has a working grid, roads, structures and bridges',()=>{
    for(const f of s.kept.years){
        assert.equal(f.green,frame(s,0,true).green)
        assert.equal(f.intact,s.homes.length)
        assert.equal(f.road,1)
        assert.equal(f.power,true)
        assert.equal(f.population,9744)
        assert.deepEqual(f.bridges,[0,0,0])
    }
    assert.equal(s.kept.events.length,0)
})
test('all collapses correspond to the first full damage year',()=>{
    for(const c of [s,city(73,.45),city(73,1.65)]){
        assert.equal(c.wild.events.length,c.homes.length+3)
        for(const {year,type,id} of c.wild.events){
            const field=type==='span'?'bridges':'damage'
            assert.ok(frame(c,year-1)[field][id]<1)
            assert.equal(frame(c,year)[field][id],1)
        }
    }
})
test('natural succession and unrepaired damage progress across all 1000 years',()=>{
    for(const c of [s,city(73,.45),city(73,1.65)]){
        let prev=frame(c,0)
        for(const f of c.wild.years){
            assert.equal(f.population,0)
            assert.ok(f.green>=prev.green&&f.green<=1)
            assert.ok(f.road<=prev.road&&f.road>=0)
            assert.ok(f.intact<=prev.intact)
            assert.equal(f.intact,f.damage.filter(a=>a<1).length)
            assert.ok(f.retreat>=prev.retreat&&f.retreat<=3.1)
            prev=f
        }
        assert.equal(prev.intact,0)
        assert.deepEqual(prev.bridges,[1,1,1])
    }
})
test('rain changes dates, not the underlying buildings',()=>{
    for(const [rain,first,bell] of [[.45,122,784],[1,74,524],[1.65,52,381]]){
        const c=city(73,rain)
        const map=t=>t.homes.map(({fall,...rest})=>rest)
        assert.deepEqual(map(c),map(s))
        assert.deepEqual(c.wild.events[0],{year:first,id:164,type:'collapse'})
        assert.equal(c.blocks[36].homes[0].fall,bell)
    }
})
test('bridge schedule and final landmarks for the default seed',()=>{
    assert.deepEqual(s.wild.events.filter(e=>e.type==='span').map(e=>e.year),[268,336,509])
    assert.equal(frame(s,523).intact,1)
    assert.equal(frame(s,524).intact,0)
    assert.ok(frame(s,1000).retreat>2)
})
