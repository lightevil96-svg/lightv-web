const INIT=[0x6A09E667,0xBB67AE85,0x3C6EF372,0xA54FF53A,0x510E527F,0x9B05688C,0x1F83D9AB,0x5BE0CD19];
const STATE=[0xFD9FBEA2,0x91243CE7,0xBE499094,0xCD2E1E0A,0x6C006F49,0x04BD35AB,0xFEB0A7E4,0x03EFFBD2];
const SCHED=[0xEB24BF9E,0x1558691F,0xA0C09EE2,0x0CFA32BA,0xA622EE8C,0xD1DD9491,0xC0DD25A0,0xF9E70AB6,0xF0C31573,0x7058CE4E,0x7188E606,0x00E5AB33,0xD258B060,0x72766564];
const K=[0x428A2F98,0x71374491,0xB5C0FBCF,0xE9B5DBA5,0x3956C25B,0x59F111F1,0x923F82A4,0xAB1C5ED5,0xD807AA98,0x12835B01,0x243185BE,0x550C7DC3,0x72BE5D74,0x80DEB1FE,0x9BDC06A7,0xC19BF174,0xE49B69C1,0xEFBE4786,0x0FC19DC6,0x240CA1CC,0x2DE92C6F,0x4A7484AA,0x5CB0A9DC,0x76F988DA,0x983E5152,0xA831C66D,0xB00327C8,0xBF597FC7,0xC6E00BF3,0xD5A79147,0x06CA6351,0x14292967,0x27B70A85,0x2E1B2138,0x4D2C6DFC,0x53380D13,0x650A7354,0x766A0ABB,0x81C2C92E,0x92722C85,0xA2BFE8A1,0xA81A664B,0xC24B8B70,0xC76C51A3,0xD192E819,0xD6990624,0xF40E3585,0x106AA070,0x19A4C116,0x1E376C08,0x2748774C,0x34B0BCB5,0x391C0CB3,0x4ED8AA4A,0x5B9CCA4F,0x682E6FF3,0x748F82EE,0x78A5636F,0x84C87814,0x8CC70208,0x90BEFFFA,0xA4506CEB,0xBEF9A3F7,0xC67178F2];
const ADJ=0xC9DC06A7;
const KB=K.slice(); KB[14]=ADJ;
const rotr=(x,n)=>((x>>>n)|(x<<(32-n)))>>>0;
const sigma0=x=>((x>>>7)^(x<<25)^(x>>>18)^(x<<14)^(x>>>3))>>>0;
const sigma1=x=>((x>>>17)^(x<<15)^(x>>>19)^(x<<13)^(x>>>10))>>>0;
function expand(words,first=16){for(let i=first;i<64;i++){const x=words[i-2],y=words[i-15];
  words.push((sigma1(x)+words[i-7]+sigma0(y)+words[i-16])>>>0);}}
function rounds(state,words,first=0){let[a,b,c,d,e,f,g,h]=state;const constants=first===14?KB:K;
  for(let i=first;i<64;i++){
    const S1=rotr(e,6)^rotr(e,11)^rotr(e,25), ch=(e&f)^(~e&g);
    const t1=(h+S1+ch+constants[i]+words[i])>>>0;
    const S0=rotr(a,2)^rotr(a,13)^rotr(a,22), maj=(a&b)^(a&c)^(b&c);
    const t2=(S0+maj)>>>0;
    h=g;g=f;f=e;e=(d+t1)>>>0;d=c;c=b;b=a;a=(t1+t2)>>>0;}
  return[a,b,c,d,e,f,g,h];}
function shaInit(data){
  const words=new Array(14).fill(0);
  words.push(((data[0]<<16)|(data[1]<<8)|data[2])>>>0);
  words.push(((data[3]<<24)|(data[4]<<16)|(data[5]<<8)|data[6])>>>0);
  for(let i=16;i<30;i++){let v=SCHED[i-16];
    if(i-2>=14)v+=(i===16?(sigma1(words[i-2])^0x000B92C0)>>>0:sigma1(words[i-2]));
    if(i-7>=14)v+=words[i-7];
    if(i-15>=14)v+=(i===29?(sigma0(words[i-15])^0x059C0B80)>>>0:sigma0(words[i-15]));
    words.push(v>>>0);}
  words.push((sigma1(words[28])+words[23]+sigma0(words[15])+words[14]+ADJ-K[14])>>>0);
  expand(words,31);
  const w=rounds(STATE,words,14);
  return INIT.map((x,i)=>(x+w[i])>>>0);}
function shaDigest(data){
  const length=57+data.length;
  const padLen=((55-length)%64+64)%64;
  const padded=[...data.slice(7),0x80,...new Array(padLen).fill(0)];
  const bits=length*8;
  for(let i=7;i>=0;i--)padded.push(Math.floor(bits/2**(8*i))%256);
  let state=shaInit(data.slice(0,7));
  for(let off=0;off<padded.length;off+=64){
    const words=[];
    for(let i=0;i<16;i++){const j=off+i*4;words.push(((padded[j]<<24)|(padded[j+1]<<16)|(padded[j+2]<<8)|padded[j+3])>>>0);}
    expand(words);
    const w=rounds(state,words);
    state=state.map((x,i)=>(x+w[i])>>>0);}
  const out=[];for(const x of state)out.push(x>>>24,(x>>>16)&255,(x>>>8)&255,x&255);
  return out;}
const COEF=[[0xE82E91B1,0xB32700D0],[0x44DE24C6,0x88DFF51D],[0x3BEB65BC,0x29514038],[0xC89C5933,0xB328CBDF],[0x8D1EC211,0xD405B4D5],[0x314EF5D5,0x26E55F3C],[0xE92491B1,0x607801C6],[0xF0A5B9D5,0x82B2C1FB],[0x06064CF3,0xFA51A3DA],[0xDA79FA60,0x207CC464],[0xBED20560,0x3C3C74F3],[0x89F9C9F8,0xD2D14B61],[0x35FA38C6,0xBB04A2C1],[0xCB49E3C6,0xC5626167]];
const rol16=x=>(((x<<16)|(x>>>16))>>>0);
const mul=(a,b)=>Math.imul(a,b)>>>0;
function cs64(data,digest){
  const le=o=>(digest[o]|(digest[o+1]<<8)|(digest[o+2]<<16)|(digest[o+3]<<24))>>>0;
  const keyA=(le(0)|1)>>>0,keyB=(le(4)|1)>>>0;
  const factors=[mul(keyA,0x82893933),mul(keyB,0x82893933)];
  const terms=COEF.map(([c],i)=>mul(c,factors[i%2]));
  const offsets=COEF.map(([,o])=>o);
  const raw=[0,...data];const padded=[...raw,...new Array((-raw.length%4+4)%4).fill(0)];
  const words=[];for(let i=0;i<padded.length;i+=4)words.push((padded[i]|(padded[i+1]<<8)|(padded[i+2]<<16)|(padded[i+3]<<24))>>>0);
  if(words.length%2)words.push(0);
  words.forEach((word,index)=>{
    let term=mul(word,index%2===0?keyA:keyB);
    let offset=mul(rol16(word),index%2===0?0xEF0569FB:0xC31713DB);
    if(index===0){term=(term+mul(0xF2F90B1A,factors[0]))>>>0;offset=(offset+0x0B1A0000)>>>0;}
    terms.push(term);offsets.push(offset);});
  let swapAcc=0,swapLast=0,state=0,acc=0;
  for(let index=0;index<terms.length;index+=2){
    const x=terms[index],y=terms[index+1];
    let t=rol16((offsets[index]+x)>>>0),q=mul(t,0x76F50F34);
    swapAcc=(swapAcc+mul(rol16(q),0xC3EFEA97)+q)>>>0;
    t=rol16((offsets[index+1]+y)>>>0);q=mul(t,0x1881CE3C);
    swapLast=(mul(rol16(q),0x35BD1EC9)+q)>>>0;
    swapAcc=(swapAcc+swapLast)>>>0;
    state=mul(state,keyA);state=(state+x)>>>0;
    state=mul(rol16(state),0xCF98B111);
    state=mul(rol16(state),0x87085B9F);
    state=mul(rol16(state),0x12CEB96D);
    state=mul(rol16(state),0x257E1D83);
    acc=(acc+state)>>>0;
    t=(mul(state,keyB)+y)>>>0;
    t=mul(rol16(t),0xA27416F5);
    t=mul(rol16(t),0xD38396FF);
    state=mul(rol16(mul(rol16(t),0x7C932B89)),0xBFA49F69);
    acc=(acc+state)>>>0;}
  return[(swapLast^state)>>>0,(swapAcc^acc)>>>0];}
function gecV2(unixTs){
  let ticks=(unixTs??Date.now()/1000)+11644473600;
  ticks-=ticks%300; ticks*=10000000;
  const str=String(Math.round(ticks))+"6A5AA1D4EAFF4E9FB37E23D68491D6F4";
  const data=[...str].map(c=>c.charCodeAt(0));
  const digest=shaDigest(data);
  const cs=cs64(data,digest);
  const csHex=cs.map(x=>[x&255,(x>>>8)&255,(x>>>16)&255,x>>>24].map(b=>b.toString(16).padStart(2,"0")).join("")).join("").toUpperCase();
  const shaHex=digest.map(b=>b.toString(16).padStart(2,"0")).join("").toUpperCase();
  return csHex+"-"+shaHex;}
const TOKEN = "6A5AA1D4EAFF4E9FB37E23D68491D6F4";
const CORS = {"Access-Control-Allow-Origin":"*","Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"Content-Type"};
export default {async fetch(req){
if(req.method==="OPTIONS")return new Response(null,{headers:CORS});
if(req.method!=="POST")return new Response("POST saja",{status:405,headers:CORS});
const {text,pitch}=await req.json().catch(()=>({}));
if(!text)return new Response("text kosong",{status:400,headers:CORS});
const cid=crypto.randomUUID().replace(/-/g,"");
const muid=[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,"0")).join("").toUpperCase();
const url="https://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1"
+`?TrustedClientToken=${TOKEN}&ConnectionId=${cid}&Sec-MS-GEC=${gecV2()}&Sec-MS-GEC-Version=2-143.0.3650.75`;
const resp=await fetch(url,{headers:{"Upgrade":"websocket","Pragma":"no-cache","Cache-Control":"no-cache",
"User-Agent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0",
"Accept-Encoding":"gzip, deflate, br, zstd","Accept-Language":"en-US,en;q=0.9",
"Origin":"chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold","Cookie":`muid=${muid};`}});
const ws=resp.webSocket;
if(!ws)return new Response("upstream menolak: "+resp.status,{status:502,headers:CORS});
ws.accept();
const d=new Date(),D=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],M=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],p2=n=>String(n).padStart(2,"0");
const ts=`${D[d.getUTCDay()]} ${M[d.getUTCMonth()]} ${p2(d.getUTCDate())} ${d.getUTCFullYear()} ${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}:${p2(d.getUTCSeconds())} GMT+0000 (Coordinated Universal Time)`;
ws.send(`X-Timestamp:${ts}\r\nContent-Type:application/json; charset=utf-8\r\nPath:speech.config\r\n\r\n`
+JSON.stringify({context:{synthesis:{audio:{metadataoptions:{sentenceBoundaryEnabled:"true",wordBoundaryEnabled:"false"},outputFormat:"audio-24khz-48kbitrate-mono-mp3"}}}})+"\r\n");
const esc=String(text).slice(0,500).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const ssml="<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'>"
+`<voice name='id-ID-ArdiNeural'><prosody pitch='${pitch||"-12Hz"}' rate='-2%' volume='+0%'>${esc}</prosody></voice></speak>`;
ws.send(`X-RequestId:${crypto.randomUUID().replace(/-/g,"")}\r\nContent-Type:application/ssml+xml\r\nX-Timestamp:${ts}Z\r\nPath:ssml\r\n\r\n${ssml}`);
const chunks=[];const frames=[];
await new Promise(resolve=>{const to=setTimeout(resolve,15000);
ws.addEventListener("message",e=>{if(typeof e.data==="string"){frames.push(e.data.slice(0,300));if(e.data.includes("Path:turn.end")){clearTimeout(to);resolve();}}
else{frames.push("BIN "+typeof e.data+" "+(e.data.byteLength??e.data.size??"?"));const buf=e.data instanceof ArrayBuffer?e.data:null;if(buf){const v=new DataView(buf),hlen=v.getUint16(0);chunks.push(buf.slice(2+hlen));}else if(e.data.arrayBuffer)e.data.arrayBuffer().then(b=>{const v=new DataView(b),hlen=v.getUint16(0);chunks.push(b.slice(2+hlen));});}});
ws.addEventListener("close",()=>{clearTimeout(to);resolve();});
ws.addEventListener("error",()=>{clearTimeout(to);resolve();});});
try{ws.close();}catch(e){}
if(!chunks.length)return new Response("audio kosong\n"+frames.join("\n---\n"),{status:502,headers:CORS});
return new Response(new Blob(chunks,{type:"audio/mpeg"}),{headers:{...CORS,"Content-Type":"audio/mpeg"}});
}};
