const {test}=require('node:test');const assert=require('node:assert/strict');const {assemble}=require('../core/assembler.js');
function bytes(src){return Buffer.concat(assemble(src).hex.split('\n').filter(l=>l.slice(7,9)==='00').map(l=>Buffer.from(l.slice(9,-2),'hex'))).toString('hex')}
const vectors=[['ldi r16,255','0fef'],['out 23,r16','07bb'],['in r31,63','ffb7'],['add r31,r31','ff0f'],['rjmp 0','ffcf'],['brne 0','f9f7'],['lds r16,223','0091df00'],['sts 223,r31','f093df00'],['sbi 31,7','ff9a'],['ret','0895']];
for(const [src,expected] of vectors)test(src,()=>assert.equal(bytes(src),expected));
for(const src of ['ldi r16,,1','ldi r16,1,','nop ,','ldi ,r16,1','ldi r15,1','out 64,r16','sbi 32,0','rjmp missing','ldi r16,256'])test('reject '+src,()=>assert.throws(()=>assemble(src)));
