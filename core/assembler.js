/* Two-pass AVR assembler, word-addressed .org, deliberately limited syntax. */
function assemble(source){
 const symbols={RAMEND:223,SPL:61,SREG:63,PINA:25,DDRA:26,PORTA:27,PINB:22,DDRB:23,PORTB:24,PIND:16,DDRD:17,PORTD:18,ACSR:8}, aliases=Object.create(null), rows=[], words=new Map();let pc=0,line=0;
 const fail=m=>{throw Error(`Строка ${line}: ${m}`)};
 const value=s=>{const tokens=s.toUpperCase().match(/0X[0-9A-F]+|0B[01]+|[0-9]+|[A-Z_][A-Z_0-9]*|[()+*/%-]/g)||[];if(tokens.join('')!==s.toUpperCase().replace(/\s/g,''))fail('Некорректное выражение: '+s);let i=0;function atom(){let t=tokens[i++];if(t==='+'||t==='-')return (t==='-'?-1:1)*atom();if(t==='('){let n=expr();if(tokens[i++]!==')')fail('Ожидается )');return n}if(Object.hasOwn(symbols,t))return symbols[t];if(t&&/^(0X[0-9A-F]+|0B[01]+|[0-9]+)$/.test(t))return Number(t);fail('Неизвестное число или метка: '+t)}function term(){let n=atom();while(['*','/','%'].includes(tokens[i])){let op=tokens[i++],b=atom();if(op!=='*'&&!b)fail('Деление на ноль');n=op==='*'?n*b:op==='/'?Math.trunc(n/b):n%b}return n}function expr(){let n=term();while(['+','-'].includes(tokens[i])){let op=tokens[i++],b=term();n+=op==='+'?b:-b}return n}let n=expr();if(i!==tokens.length||!Number.isSafeInteger(n))fail('Некорректное выражение');return n};
 const range=(n,min,max)=>{if(!Number.isInteger(n)||n<min||n>max)fail(`Значение вне диапазона ${min}…${max}`);return n};
 const reg=s=>{s=s.toUpperCase();s=aliases[s]||s;if(!/^R(?:[0-9]|[12][0-9]|3[01])$/.test(s))fail('Ожидается регистр: '+s);return +s.slice(1)};
 const rr={MOV:0x2c00,ADD:0xc00,ADC:0x1c00,SUB:0x1800,SBC:0x800,CP:0x1400,CPC:0x400,AND:0x2000,EOR:0x2400,OR:0x2800,CPSE:0x1000};
 const imm={LDI:0xe000,CPI:0x3000,SBCI:0x4000,SUBI:0x5000,ORI:0x6000,ANDI:0x7000};
 const unary={COM:0x9400,NEG:0x9401,SWAP:0x9402,INC:0x9403,ASR:0x9405,LSR:0x9406,ROR:0x9407,DEC:0x940a,PUSH:0x920f,POP:0x900f};
 const branches=['BRCS','BREQ','BRMI','BRVS','BRLT','BRHS','BRTS','BRIE','BRCC','BRNE','BRPL','BRVC','BRGE','BRHC','BRTC','BRID'];
 for(const raw of source.split(/\r?\n/)){line++;let s=raw.split(';')[0].trim();if(!s)continue;let m=s.match(/^([\w]+):\s*(.*)$/);if(m){let k=m[1].toUpperCase();if(Object.hasOwn(symbols,k))fail('Повторная метка '+k);symbols[k]=pc;s=m[2];if(!s)continue}m=s.match(/^\.(equ|def)\s+(\w+)\s*=\s*(.+)$/i);if(m){let k=m[2].toUpperCase();if(m[1].toLowerCase()==='equ')symbols[k]=value(m[3]);else aliases[k]='R'+reg(m[3].trim());continue}if(/^\.cseg$/i.test(s))continue;if(/^\.org\s+/i.test(s)){pc=range(value(s.slice(5)),0,1023);continue}let [op,...rest]=s.split(/\s+/);op=op.toUpperCase();rows.push({line,pc,op,args:rest.length?rest.join(' ').split(',').map(x=>x.trim()):[]});pc+=['LDS','STS'].includes(op)?2:1;range(pc,1,1024)}
 for(const row of rows){({line,pc}=row);let {op,args:a}=row;let w,extra;const ar=n=>{if(a.length!==n||a.some(x=>!x))fail('Ожидается операндов: '+n)};const v=i=>value(a[i]);const r=i=>reg(a[i]);const rel=b=>range(v(0)-pc-1,-(1<<(b-1)),(1<<(b-1))-1)&((1<<b)-1);
 if(Object.hasOwn(rr,op)){ar(2);let d=r(0),b=r(1);w=rr[op]|d<<4|(b&15)|(b&16)<<5}
 else if(Object.hasOwn(imm,op)){ar(2);let d=range(r(0),16,31)-16,k=range(v(1),0,255);w=imm[op]|(k&240)<<4|d<<4|k&15}
 else if(Object.hasOwn(unary,op)){ar(1);w=unary[op]|r(0)<<4}
 else if(op==='IN'||op==='OUT'){ar(2);let d=r(op==='IN'?0:1),k=range(v(op==='IN'?1:0),0,63);w=(op==='IN'?0xb000:0xb800)|(k&48)<<5|d<<4|k&15}
 else if(op==='RJMP'||op==='RCALL'){ar(1);w=(op==='RJMP'?0xc000:0xd000)|rel(12)}
 else if(branches.includes(op)){ar(1);let i=branches.indexOf(op);w=0xf000|(i>=8?0x400:0)|rel(7)<<3|i&7}
 else if(['CBI','SBIC','SBI','SBIS'].includes(op)){ar(2);w=0x9800|['CBI','SBIC','SBI','SBIS'].indexOf(op)<<8|range(v(0),0,31)<<3|range(v(1),0,7)}
 else if(op==='SBRC'||op==='SBRS'){ar(2);w=(op==='SBRC'?0xfc00:0xfe00)|r(0)<<4|range(v(1),0,7)}
 else if(op==='LDS'||op==='STS'){ar(2);w=(op==='LDS'?0x9000:0x9200)|r(op==='LDS'?0:1)<<4;extra=range(v(op==='LDS'?1:0),0,223)}
 else if(op==='NOP'||op==='RET'){ar(0);w=op==='NOP'?0:0x9508}else fail('Инструкция не поддерживается: '+op);
 for(const [p,n] of [[pc,w],...(extra===undefined?[]:[[pc+1,extra]])]){if(words.has(p))fail('Перекрытие Flash');words.set(p,n)} }
 if(!words.has(0))fail('Нет инструкции по адресу 0');const bytes=new Map();for(const [p,w] of words){bytes.set(p*2,w&255);bytes.set(p*2+1,w>>8)}const record=(a,data)=>{let b=[data.length,a>>8,a&255,0,...data];b.push((-b.reduce((x,y)=>x+y,0))&255);return ':'+b.map(x=>x.toString(16).padStart(2,'0')).join('').toUpperCase()};let records=[],keys=[...bytes.keys()].sort((a,b)=>a-b);for(let i=0;i<keys.length;){let start=keys[i],data=[];while(i<keys.length&&keys[i]===start+data.length&&data.length<16)data.push(bytes.get(keys[i++]));records.push(record(start,data))}return {hex:records.concat(':00000001FF').join('\n'),bytes:bytes.size,rows};
}
if(typeof module!=='undefined')module.exports={assemble};
