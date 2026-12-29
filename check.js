const City=require('./city.js')
const year=Number(process.argv[2]||0)
const s=City.city()
const pct=x=>Math.round(x*100)+'%'
for(const care of [true,false]){
    const f=City.frame(s,year,care)
    console.log(care?'Maintained':'Empty','year',f.year,'people',f.population)
    console.log('Buildings',f.intact,'roads',pct(f.road),'green',pct(f.green))
}
