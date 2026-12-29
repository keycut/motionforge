(function(){
"use strict";
var currentPreset="Bounce", playing=true, start=performance.now();
var presets=[["↟", "Bounce"], ["⬌", "Squash & Stretch"], ["⇄", "Loop X,Y"], ["✦", "Light Flicker"], ["●", "Bounce Physics"], ["▦", "Stop Motion"], ["~", "Wave Position"], ["◷", "Follow Delay"], ["◠", "Pendulum Swing"], ["◎", "Orbit"], ["♪", "Audio Position"], ["◆", "Smart Motion"], ["↔", "Map Range"], ["↓", "Gravity Drop"], ["◎", "Face Target"], ["↻", "Speed Rotation"], ["✧", "Range Glow"], ["∿", "Path Wave"], ["⚓", "Anchor Lock"], ["⊕", "Center Lock"], ["◷", "Time"], ["≋", "Wiggle"], ["⟲", "Loop"], ["🔒", "Lock Position"]];
function $(id){return document.getElementById(id)}
function evalHost(script,output){
  if(window.__adobe_cep__&&window.__adobe_cep__.evalScript){
    window.__adobe_cep__.evalScript(script,function(result){output.textContent=result||"Done."});
  }else{output.textContent="Preview mode: open this panel inside After Effects to run the tool."}
}
function quoted(value){return JSON.stringify(String(value))}
document.querySelectorAll("nav button").forEach(function(btn){
  btn.addEventListener("click",function(){
    document.querySelectorAll("nav button").forEach(function(b){b.classList.remove("active")});
    document.querySelectorAll(".page").forEach(function(p){p.classList.remove("active")});
    btn.classList.add("active");$(btn.dataset.page).classList.add("active");
  });
});
var grid=$("presetGrid");
presets.forEach(function(item){
  var b=document.createElement("button");
  b.innerHTML='<span class="icon">'+item[0]+'</span><span>'+item[1]+'</span>';
  if(item[1]===currentPreset)b.classList.add("selected");
  b.addEventListener("click",function(){
    currentPreset=item[1];$("presetName").textContent=currentPreset;configureControls();
    grid.querySelectorAll("button").forEach(function(x){x.classList.remove("selected")});b.classList.add("selected");
  });
  grid.appendChild(b);
});

var presetConfig={"Bounce": {"controls": [["Amplitude", 0, 1, 0.04, 0.01], ["Frequency", 0, 10, 1.8, 0.1], ["Decay", 0, 10, 3, 0.1], ["Time Max", 0, 10, 3, 0.1]]}, "Squash & Stretch": {"controls": [["Max Deviation", 0, 100, 3, 1], ["Speed", 0, 100, 10, 1], ["Decay", 0, 10, 1, 0.1]]}, "Loop X,Y": {"controls": [["Amplitude", 0, 200, 18, 1], ["Cycle Duration", 0.1, 10, 2, 0.1], ["Phase Offset", -1, 1, 0, 0.01], ["Ease In Duration", 0, 5, 0.4, 0.1], ["Micro Noise", 0, 50, 0, 1], ["Offset", -500, 500, 20, 1], ["Move in X Axis", 0, 1, 1, 1]]}, "Light Flicker": {"controls": [["Cycle Duration", 0.01, 5, 0.5, 0.01], ["Blinks", 0, 50, 3, 1], ["Blink Pause (sec)", 0, 5, 0.1, 0.01], ["Min Opacity", 0, 100, 20, 1], ["Max Opacity", 0, 100, 100, 1], ["Rest After N Blinks", 0, 50, 5, 1], ["Rest Duration (sec)", 0, 10, 0.5, 0.1]]}, "Bounce Physics": {"controls": [["Height (amp)", 0, 1000, 200, 1], ["Gravity (g)", 0, 2000, 980, 10], ["Bounce Factor", 0, 1, 0.6, 0.01]]}, "Stop Motion": {"controls": [["FPS", 1, 60, 8, 1]]}, "Wave Position": {"controls": [["Amplitude", 0, 1000, 150, 1], ["Direction Right", 0, 1, 1, 1], ["Axis X", -10, 10, 2, 0.1], ["Axis Y", -10, 10, 0, 0.1], ["Curve Power", 0.1, 5, 1, 0.1]]}, "Follow Delay": {"controls": [["Delay (sec)", -5, 5, 0.2, 0.01]]}, "Pendulum Swing": {"controls": [["Amplitude (deg)", 0, 90, 30, 1], ["Frequency", 0, 5, 0.5, 0.01], ["Stop Time (s)", 0, 20, 5, 0.1], ["Length (px)", 0, 1000, 300, 1]]}, "Orbit": {"controls": [["Radius", 0, 2000, 10, 1], ["Speed", 0, 5, 0.5, 0.01]]}, "Audio Position": {"controls": [["Divisor", 0, 100, 50, 1]]}, "Smart Motion": {"controls": [["AMP", 0, 500, 50, 1], ["FREQ", 0, 10, 2, 0.1], ["DECAY", 0, 10, 5, 0.1], ["Type", 0, 7, 0, 1], ["Amount", -500, 500, 2, 1], ["Delay (s)", 0, 20, 0, 0.1]]}, "Map Range": {"controls": [["Input Min", -9999, 9999, 40, 1], ["Input Max", -9999, 9999, 45, 1], ["Output Min", -9999, 9999, 0, 0.01], ["Output Max", -9999, 9999, 0.3, 0.01]]}, "Gravity Drop": {"controls": [["Gravity", 0, 5000, 500, 10], ["Start Delay (s)", 0, 60, 2, 0.1], ["Dir X", -1, 1, 1, 0.1], ["Dir Y", -1, 1, 1, 0.1], ["Dir Z", -1, 1, 0, 0.1]]}, "Face Target": {"controls": [["Delay (s)", 0, 5, 0, 0.1]]}, "Speed Rotation": {"controls": [["Multiplier", -10, 10, 0.9, 0.01], ["Direction", -1, 1, 1, 2]]}, "Range Glow": {"controls": [["Full ON Dist", 0, 5000, 250, 1], ["Full OFF Dist", 0, 5000, 400, 1], ["Output Min", -1000, 1000, 0, 0.01], ["Output Max", -1000, 1000, 0.1, 0.01]]}, "Path Wave": {"controls": [["Base Amp", 0, 1000, 50, 1], ["Frequency", 0, 20, 2, 0.1], ["Shape", 0, 2, 0, 1], ["Rot→PX", 0, 100, 5, 1], ["Max Speed", 0, 5000, 500, 10], ["Smooth Frames", 1, 60, 6, 1]]}, "Anchor Lock": {"controls": [["Lock From Left", 0, 1, 0, 1]]}, "Center Lock": {"controls": [["X Offset", -1000, 1000, 0, 1], ["Y Offset", -1000, 1000, 0, 1]]}, "Time": {"controls": [["Multiplier", 0, 1000, 100, 1]]}, "Wiggle": {"controls": [["Frequency", 0, 20, 1, 0.1], ["Amplitude", 0, 500, 30, 1]]}, "Loop": {"controls": [["Type", 0, 3, 0, 1], ["NumKeys", 0, 20, 0, 1]]}, "Lock Position": {"controls": [["Axis X", 0, 1, 1, 1]]}};
var controlInputs=[];
function configureControls(){
  var container=$("dynamicControls");container.innerHTML="";controlInputs=[];
  presetConfig[currentPreset].controls.forEach(function(control){
    var row=document.createElement("div");row.className="control-row";
    var label=document.createElement("label");label.textContent=control[0];
    var input=document.createElement("input");input.type="range";input.min=control[1];input.max=control[2];input.step=control[4];input.value=control[3];
    var number=document.createElement("input");number.type="number";number.min=control[1];number.max=control[2];number.step=control[4];number.value=control[3];
    input.addEventListener("input",function(){number.value=input.value});
    number.addEventListener("input",function(){input.value=number.value});
    row.appendChild(label);row.appendChild(input);row.appendChild(number);container.appendChild(row);
    controlInputs.push(input);
  });
}
function controlValues(){return controlInputs.map(function(input){return Number(input.value)})}
function syncLabels(){}
configureControls();
$("playBtn").addEventListener("click",function(){playing=!playing;this.textContent=playing?"⏸":"▶";if(playing){start=performance.now()-elapsed*1000;requestAnimationFrame(draw)}});
var elapsed=0;
function point(w,h,t){
  var v=controlValues();
  var x=w/2,y=h/2,scale=1,scaleX=1,scaleY=1,opacity=1,angle=0;
  if(currentPreset==="Bounce"){var amp=v[0]*300,freq=v[1],decay=v[2];y-=Math.abs(Math.sin(t*freq*3.14))*amp*Math.exp(-decay*(t%2))*0.35}
  else if(currentPreset==="Squash & Stretch"){var dev=v[0]*3,spd=v[1],dec=v[2];var s=Math.sin(spd*t)/Math.exp(dec*(t%2));scaleX=1+dev*s/100;scaleY=1/Math.max(.35,scaleX)}
  else if(currentPreset==="Loop X,Y"){var off=Math.sin(t/(v[1]||2)*6.28)*(v[0]||18)*2;if(v[6])x+=off;else y+=off}
  else if(currentPreset==="Light Flicker"){opacity=((t%(v[2]||.1))<((v[2]||.1)/2)?(v[4]||100):(v[3]||20))/100}
  else if(currentPreset==="Bounce Physics"){y-=Math.abs(Math.sin(t*2.2))*Math.min(95,(v[0]||200)*.45)}
  else if(currentPreset==="Stop Motion"){x+=Math.floor(Math.sin(t*3.14)*4)*18}
  else if(currentPreset==="Wave Position"){x+=Math.sin(t*3.14)*(v[2]||2)*22;y+=Math.sin(t*3.14)*(v[3]||0)*22}
  else if(currentPreset==="Pendulum Swing"){angle=Math.sin(t*(v[1]||.5)*6.28)*(v[0]||30);x+=Math.sin(angle*Math.PI/180)*110;y+=Math.cos(angle*Math.PI/180)*48-28}
  else if(currentPreset==="Orbit"){var r=Math.min(130,Math.max(24,v[0]||10));x+=Math.cos(t*(v[1]||.5)*6.28)*r;y+=Math.sin(t*(v[1]||.5)*6.28)*r*.55}
  else if(currentPreset==="Wiggle"){x+=Math.sin(t*(v[0]||1)*7)*(v[1]||30)*1.6;y+=Math.cos(t*(v[0]||1)*5.3)*(v[1]||30)}
  else if(currentPreset==="Gravity Drop"){var gt=Math.max(0,(t%2)-(v[1]||0)*.2);y+=Math.min(95,gt*gt*(v[0]||500)*.08);x+=Math.min(70,gt*gt*(v[2]||0)*30)}
  else if(currentPreset==="Speed Rotation"||currentPreset==="Time"){angle=(t*(v[0]||1)*90)%360}
  else{x+=Math.sin(t*3.14)*70;y+=Math.cos(t*3.14)*24}
  return{x:x,y:y,scale:scale,scaleX:scaleX,scaleY:scaleY,opacity:opacity,angle:angle};
}
function draw(now){
  if(!playing)return;
  elapsed=(now-start)/1000;
  var canvas=$("preview"),ctx=canvas.getContext("2d"),w=canvas.width,h=canvas.height;
  ctx.clearRect(0,0,w,h);
  ctx.strokeStyle="rgba(120,100,220,.28)";ctx.lineWidth=1;
  ctx.beginPath();ctx.moveTo(24,h/2);ctx.lineTo(w-24,h/2);ctx.moveTo(w/2,18);ctx.lineTo(w/2,h-18);ctx.stroke();
  var p=point(w,h,elapsed),size=58*p.scale;
  ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle*Math.PI/180);ctx.scale(p.scaleX||1,p.scaleY||1);ctx.globalAlpha=p.opacity;
  ctx.shadowColor="#ff4fd8";ctx.shadowBlur=28;
  var grad=ctx.createLinearGradient(-size/2,-size/2,size/2,size/2);grad.addColorStop(0,"#a79cff");grad.addColorStop(1,"#7c6cff");
  ctx.fillStyle=grad;ctx.beginPath();if(ctx.roundRect){ctx.roundRect(-size/2,-size/2,size,size,14)}else{ctx.rect(-size/2,-size/2,size,size)}ctx.fill();
  ctx.shadowBlur=0;ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(0,0,5,0,Math.PI*2);ctx.fill();ctx.restore();
  requestAnimationFrame(draw);
}
draw(performance.now());
$("applyBtn").addEventListener("click",function(){evalHost("$.global.AEO_applyXExpression("+quoted(currentPreset)+","+quoted(JSON.stringify(controlValues()))+")",$("exprOutput"))});
$("removeBtn").addEventListener("click",function(){evalHost("$.global.AEO_removeExpressions()",$("exprOutput"))});
$("scanBtn").addEventListener("click",function(){evalHost("$.global.AEO_scan()",$("organizerOutput"))});
$("organizeBtn").addEventListener("click",function(){evalHost("$.global.AEO_organize()",$("organizerOutput"))});
var anchors=[[0,0],[.5,0],[1,0],[0,.5],[.5,.5],[1,.5],[0,1],[.5,1],[1,1]];
anchors.forEach(function(v,i){
  var b=document.createElement("button");b.textContent=i===4?"◎":"●";
  b.addEventListener("click",function(){evalHost("$.global.AEO_anchor("+v[0]+","+v[1]+")",$("quickOutput"))});
  $("anchorGrid").appendChild(b);
});
function makeButtons(target,items){
  items.forEach(function(item){
    var b=document.createElement("button");b.innerHTML='<span class="icon">'+item[0]+'</span><span>'+item[1]+'</span>';
    b.addEventListener("click",function(){evalHost(item[2],$("quickOutput"))});$(target).appendChild(b);
  });
}
makeButtons("createGrid",[
["◯","Null",'$.global.AEO_createLayer("Null")'],["▢","Shape",'$.global.AEO_createLayer("Shape")'],["T","Text",'$.global.AEO_createLayer("Text")'],["◐","Adjust",'$.global.AEO_createLayer("Adjustment")'],["■","Solid",'$.global.AEO_createLayer("Solid")'],["▣","Camera",'$.global.AEO_createLayer("Camera")'],["☀","Light",'$.global.AEO_createLayer("Light")']
]);
makeButtons("transformGrid",[
["⊕","Center",'$.global.AEO_center()'],["⛶","Fit",'$.global.AEO_fit("fit")'],["↔","Width",'$.global.AEO_fit("width")'],["↕","Height",'$.global.AEO_fit("height")']
]);
makeButtons("effectsGrid",[
["◌","Blur",'$.global.AEO_effect("ADBE Gaussian Blur 2","Gaussian Blur")'],["✦","Glow",'$.global.AEO_effect("ADBE Glow","Glow")'],["▽","Shadow",'$.global.AEO_effect("ADBE Drop Shadow","Drop Shadow")'],["■","Fill",'$.global.AEO_effect("ADBE Fill","Fill")'],["◐","Levels",'$.global.AEO_effect("ADBE Levels2","Levels")'],["⌒","Curves",'$.global.AEO_effect("ADBE CurvesCustom","Curves")'],["◑","Hue/Sat",'$.global.AEO_effect("ADBE HUE SATURATION","Hue/Saturation")'],["⬌","Transform",'$.global.AEO_effect("ADBE Geometry2","Transform")'],["◒","Tint",'$.global.AEO_effect("ADBE Tint","Tint")']
]);

var curve={x1:.42,y1:0,x2:.58,y2:1},dragHandle=null;
var curvePresets=[["Linear",0,0,1,1],["Ease",.25,.1,.25,1],["Ease In",.42,0,1,1],["Ease Out",0,0,.58,1],["Ease In Out",.42,0,.58,1],["Back",.34,1.56,.64,1],["Snap",.85,0,.15,1],["Smooth",.65,0,.35,1],["Fast Start",.12,.8,.25,1],["Slow End",.75,0,.88,.2]];
function curvePoint(t){
  var mt=1-t;
  return{x:3*mt*mt*t*curve.x1+3*mt*t*t*curve.x2+t*t*t,y:3*mt*mt*t*curve.y1+3*mt*t*t*curve.y2+t*t*t};
}
function drawCurve(){
  var canvas=$("curveCanvas");if(!canvas)return;
  var ctx=canvas.getContext("2d"),w=canvas.width,h=canvas.height,pad=54;
  var plotW=w-pad*2,plotH=h-pad*2;
  function X(v){return pad+v*plotW} function Y(v){return h-pad-v*plotH}
  ctx.clearRect(0,0,w,h);
  ctx.strokeStyle="rgba(130,110,230,.22)";ctx.lineWidth=1;
  for(var i=0;i<=4;i++){ctx.beginPath();ctx.moveTo(X(i/4),pad);ctx.lineTo(X(i/4),h-pad);ctx.moveTo(pad,Y(i/4));ctx.lineTo(w-pad,Y(i/4));ctx.stroke()}
  ctx.strokeStyle="rgba(255,255,255,.35)";ctx.setLineDash([7,7]);ctx.beginPath();ctx.moveTo(X(0),Y(0));ctx.lineTo(X(curve.x1),Y(curve.y1));ctx.moveTo(X(1),Y(1));ctx.lineTo(X(curve.x2),Y(curve.y2));ctx.stroke();ctx.setLineDash([]);
  var grad=ctx.createLinearGradient(pad,0,w-pad,0);grad.addColorStop(0,"#a79cff");grad.addColorStop(1,"#7c6cff");
  ctx.strokeStyle=grad;ctx.lineWidth=6;ctx.shadowBlur=0;ctx.beginPath();
  for(var s=0;s<=80;s++){var p=curvePoint(s/80);if(s===0)ctx.moveTo(X(p.x),Y(p.y));else ctx.lineTo(X(p.x),Y(p.y))}
  ctx.stroke();ctx.shadowBlur=0;
  [[0,0,"#fff"],[1,1,"#fff"],[curve.x1,curve.y1,"#ffffff"],[curve.x2,curve.y2,"#8f83ff"]].forEach(function(pt){
    ctx.fillStyle=pt[2];ctx.beginPath();ctx.arc(X(pt[0]),Y(pt[1]),pt[2]==="#fff"?7:13,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle="#070711";ctx.lineWidth=3;ctx.stroke();
  });
  var t=(performance.now()/1800)%1,p2=curvePoint(t);
  ctx.fillStyle="#fff";ctx.shadowBlur=0;ctx.beginPath();ctx.arc(X(p2.x),Y(p2.y),8,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
  $("curveValues").textContent="cubic-bezier("+curve.x1.toFixed(2)+", "+curve.y1.toFixed(2)+", "+curve.x2.toFixed(2)+", "+curve.y2.toFixed(2)+")";
  requestAnimationFrame(drawCurve);
}
function curvePointer(event){
  var canvas=$("curveCanvas"),rect=canvas.getBoundingClientRect(),pad=54;
  var x=((event.clientX-rect.left)/rect.width*canvas.width-pad)/(canvas.width-pad*2);
  var y=1-(((event.clientY-rect.top)/rect.height*canvas.height-pad)/(canvas.height-pad*2));
  return{x:Math.max(0,Math.min(1,x)),y:Math.max(-.35,Math.min(1.35,y))};
}
var curveCanvasEl=$("curveCanvas");
curveCanvasEl.addEventListener("pointerdown",function(event){
  var p=curvePointer(event);
  dragHandle=Math.hypot(p.x-curve.x1,p.y-curve.y1)<Math.hypot(p.x-curve.x2,p.y-curve.y2)?"1":"2";
  curveCanvasEl.setPointerCapture(event.pointerId);
});
curveCanvasEl.addEventListener("pointermove",function(event){
  if(!dragHandle)return;var p=curvePointer(event);
  if(dragHandle==="1"){curve.x1=p.x;curve.y1=p.y}else{curve.x2=p.x;curve.y2=p.y}
});
curveCanvasEl.addEventListener("pointerup",function(){dragHandle=null});
curvePresets.forEach(function(item){
  var b=document.createElement("button");
  var mini=document.createElement("canvas");mini.className="preset-curve";mini.width=160;mini.height=88;
  var label=document.createElement("span");label.textContent=item[0];
  b.appendChild(mini);b.appendChild(label);
  var ctx=mini.getContext("2d"),pad=12,w=mini.width,h=mini.height;
  ctx.strokeStyle="rgba(255,255,255,.14)";ctx.lineWidth=1;
  ctx.beginPath();ctx.moveTo(pad,pad);ctx.lineTo(pad,h-pad);ctx.lineTo(w-pad,h-pad);ctx.stroke();
  ctx.strokeStyle="#8f83ff";ctx.lineWidth=4;ctx.lineCap="round";ctx.beginPath();
  for(var s=0;s<=50;s++){
    var t=s/50,mt=1-t;
    var x=3*mt*mt*t*item[1]+3*mt*t*t*item[3]+t*t*t;
    var y=3*mt*mt*t*item[2]+3*mt*t*t*item[4]+t*t*t;
    var px=pad+x*(w-pad*2),py=h-pad-y*(h-pad*2);
    if(s===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
  }
  ctx.stroke();
  b.addEventListener("click",function(){curve={x1:item[1],y1:item[2],x2:item[3],y2:item[4]}});
  $("curvePresets").appendChild(b);
});
$("resetCurveBtn").addEventListener("click",function(){curve={x1:.42,y1:0,x2:.58,y2:1}});
$("applyEasingBtn").addEventListener("click",function(){
  evalHost("$.global.AEO_applyEasing("+curve.x1+","+curve.y1+","+curve.x2+","+curve.y2+")",$("easingOutput"));
});
drawCurve();

})();
