const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{test}=require('node:test'),{assemble}=require('../core/assembler.js');
const ctx=vm.createContext({});
const app=fs.readFileSync('app.js','utf8');
const appState=app.slice(0,app.indexOf('function halt()'));
const level=app.slice(app.indexOf('function level('),app.indexOf('const names='));
vm.runInContext(appState+level+fs.readFileSync('core/hex.js','utf8')+fs.readFileSync('core/cpu.js','utf8')+fs.readFileSync('examples.js','utf8')+';this.extra=AVR_EXTRA_EXAMPLES;',ctx);
const run=s=>vm.runInContext(s,ctx);
function init(id){const e=ctx.extra.find(x=>x.id===id);ctx.source=assemble(e.asm).hex;ctx.parts=JSON.parse(JSON.stringify(e.devices));run('({flash,valid}=parseHex(source));r.fill(0);io.fill(0);ram.fill(0);pc=count=cycles=0;log=[];io[61]=223;loaded=true;devices=parts');}
function sequence(n){return Array.from(run(`(()=>{let seq=[];for(let i=0;i<${n};i++){let old=io[24];tick();if(old!==io[24])seq.push(io[24])}return seq})()`));}
test('binary counter wraps 15 to 0',()=>{init('counter');assert.deepEqual(sequence(80000).slice(0,16),Array.from({length:16},(_,i)=>(i+1)%16));assert.equal(run('io[23]'),15);});
test('traffic light sequence and repetition',()=>{init('traffic');assert.deepEqual(sequence(100000).slice(0,6),[1,3,4,2,1,3]);assert.equal(run('io[23]'),7);});
test('AND truth table and release',()=>{init('logic');for(const [a,b,want] of [[false,false,0],[true,false,0],[true,true,1],[false,true,0],[false,false,0],[true,true,1],[true,false,0]]){ctx.a=a;ctx.b=b;run('devices[0].on=a;devices[1].on=b;for(let i=0;i<30;i++)tick()');assert.equal(run('io[24]&1'),want);}assert.equal(run('io[18]'),3);});
