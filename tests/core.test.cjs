const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const ctx=vm.createContext({});
vm.runInContext(`const h=(n,w=2)=>n.toString(16).padStart(w,'0');let flash,valid,r,io,ram,pc,count,cycles,log,loaded=true;const ports={A:[25,26,27,3],B:[22,23,24,8],D:[16,17,18,7]};let pressed=false;function level(pin){let [a,d,p]=ports[pin[0]],m=1<<Number(pin[1]);return io[d]&m?+(!!(io[p]&m)):pin==='D0'&&pressed?0:+(!!(io[p]&m))} `+fs.readFileSync('core/hex.js','utf8')+fs.readFileSync('core/cpu.js','utf8'),ctx);
function run(s){return vm.runInContext(s,ctx)}
function init(hex){ctx.source=hex;run('({flash,valid}=parseHex(source));r=new Uint8Array(32);io=new Uint8Array(64);ram=new Uint8Array(128);io[61]=223;pc=count=cycles=0;log=[];pressed=false')}
const hex=n=>fs.readFileSync(`tests/lab11_part${n}.hex`,'utf8');
init(hex(1));run('for(let i=0;i<30;i++)tick()');assert.equal(run('io[24]'),127);run('pressed=true;for(let i=0;i<9;i++)tick()');assert.equal(run('io[24]'),126);console.log('PASS button released/pressed');
init(hex(2));let seq=run('let seq=[];for(let i=0;i<500000;i++){let old=io[24];tick();if(old!==io[24])seq.push(io[24])};seq');assert.deepEqual(Array.from(seq.slice(0,9)),[1,2,3,4,5,6,7,8,9]);console.log('PASS ball first sequence');
init(hex(3));let edges=run('let edges=[];for(let i=0;i<180000;i++){let old=io[24];tick();if(old!==io[24])edges.push([count,io[24]])};edges');assert(edges.length>50);assert(edges.every(e=>[0,3].includes(e[1])));assert(Math.abs(edges[1][0]-edges[0][0]-1500)<20);console.log('PASS Morse synchronous outputs and first dot');
assert.throws(()=>run('parseHex(":0000000100")'));assert.throws(()=>run('parseHex(":00000001FF")'));console.log('PASS malformed HEX rejected');
run('io[61]=223');assert.throws(()=>run('pop()'));run('push(42)');assert.equal(run('pop()'),42);console.log('PASS stack bounds and roundtrip');

init(hex(1));run('tick();tick()');assert.equal(run('cycles'),2);
run('pc=12;tick()');assert.equal(run('cycles'),4);
init(hex(2));run('for(let i=0;i<7;i++)tick()');assert.equal(run('cycles'),9);
console.log('PASS cycle accounting LDI OUT RJMP RCALL');
