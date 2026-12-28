// A compact logical screen, with responsive scaling handled by input.js.
const white='#fafafa',muted='#99999f',paper='#19191b',green='#51bb89',red='#f06b62';
function label(s,x,y,size=14,color=white,weight=500,align='left'){
  c.font=weight+' '+size+'px -apple-system,system-ui,sans-serif';
  c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(s,x,y);
}
function line(x,y,X,Y,w,color){
  c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=w;c.strokeStyle=color;c.stroke();
}
function grad(x,y,X,Y,...colors){
  const g=c.createLinearGradient(x,y,X,Y);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
}
function pill(x,y,w,h,title,bg=paper,fg=white){
  box(x,y,w,h,h/2,bg);text(title,x+w/2,y+h/2,14,fg);
}
function header(title){
  text(title,190,54,16,white);line(18,85,362,85,1,'#222');
}
function noise(w,h,opacity){
  const el=document.createElement('canvas');el.width=w;el.height=h;
  const ctx=el.getContext('2d'),pixels=ctx.createImageData(w,h);
  for(let i=0;i<pixels.data.length;i+=4){
    const n=Math.random()*255;
    pixels.data.set([n,n,n,opacity],i);
  }
  ctx.putImageData(pixels,0,0);return el;
}
function stage(draw,input){
  let sx,sy,at;
  run(380,760,draw,(type,x,y)=>{
    if(type==='start'){sx=x;sy=y;at=performance.now()}
    input(type,x,y,x-sx,y-sy,(performance.now()-at)/1000);
  });
}
// Fictional, fixed display values. This study has no trading backend.
const stocks=['VOLT','ORBT','WAVE','BLOOM','NOVA','FORGE','DELT','PINE'];
const names=['Volta Systems','Orbit Labs','Wave Health','Bloom Studio','Nova Cloud','Forge Software','Delta Motors','Pine Energy'];
const colors=['#7d74e5','#4282cc','#309985','#ed7458','#d69a36','#898a95','#43569a','#34aa75'];
const accounts=['Personal','Savings','Business','Retirement'];
const amounts=['8,410.20','2,640.72','9,231.85','21,817.12'];
function stock(i,y,light=false,change=0){
  const fg=light?'#18191b':white;
  box(20,y-17,34,34,10,colors[i]);text(stocks[i][0],37,y,18,white);
  label(stocks[i],66,y-9,15,fg,650);label(names[i],66,y+12,12,muted);
  label('$'+(124.72+24.2*cos(i*7)).toFixed(2),355,y-9,15,fg,600,'right');
  const v=sin(i+change+1)*3.84;
  label((v>0?'+':'')+v.toFixed(2)+'%',355,y+12,13,v>0?green:red,500,'right');
}
function market(period=0){
  header('Volta Systems  /  VOLT');label('$136.51',20,122,34,white,650);
  label('+$4.52  (3.42%)',20,158,14,green);
  c.beginPath();
  for(let i=0;i<=190;i++){
    const y=342-99*i/190+sin(i*.051+period)*37+cos(i*.28)*12+sin(i*4)*6+sin(i*17)*5;
    c.lineTo(i*2,y);
  }
  c.lineWidth=1.6;c.strokeStyle=green;c.stroke();
  ['1D','1W','1M','3M','1Y','All'].forEach((s,i)=>pill(13+61*i,408,48,31,s,period===i?paper:'#000'));
  label('Market details',20,481,19);
  ['Open','High','Low','Volume','P/E ratio','Average'].forEach((s,i)=>{
    const x=20+(i%2)*180,y=522+floor(i/2)*34;
    label(s,x,y,13,muted);label(['$134.72','$137.48','$129.50','24.3M','22.10','$131.20'][i],x+154,y,13,white,500,'right');
  });
}
function account(i,offset=0){
  box(17,662,219,64,32,paper);c.save();c.clip();
  for(let d=-1;d<=1;d++){
    const j=wrap(i+d,4),y=694+offset+d*64;
    c.globalAlpha=clamp(1-abs(y-694)/60);
    dot(43,y,7,colors[j]);label(accounts[j],61,y-10);label('$'+amounts[j],61,y+10,12,muted);
  }
  c.restore();text('⌃',210,697,16,muted);
}
let i=0,offset=0,number='',amount=false;
stage(dt=>{
  if(!pointer.down)offset*=exp(-16*dt);
  if(!amount){market();account(i,offset);pill(246,662,116,64,'Trade',white,'#111');return}
  header('Enter amount');text('$'+(number||'0'),190,215,56,number?white:muted);
  text(accounts[i]+'  ·  $'+amounts[i]+' available',190,301,15,muted);
  c.save();c.translate(0,-250);account(i,offset);c.restore();
  pill(248,412,114,64,'Done',white,'#111');
  '123456789.0⌫'.split('').forEach((s,k)=>{
    const x=14+k%3*119,y=494+floor(k/3)*58;
    box(x,y,114,53,12,paper);text(s,x+57,y+26,21,white);
  });
},(event,x,y,dx,dy)=>{
  if(event==='move')offset=clamp(dy,-63,63);
  if(event!=='end')return;
  if(abs(dy)>24){const d=Math.sign(dy);i=wrap(i-d,4);offset-=d*64;return}
  if(amount&&y>494){
    const k=floor((y-494)/58)*3+floor((x-14)/119),ch='123456789.0⌫'[k];
    if(ch==='⌫')number=number.slice(0,-1);
    else if(ch&&number.length<8&&!(ch==='.'&&number.includes('.')))number+=ch;
  }else if(x>236)amount=!amount;
});
