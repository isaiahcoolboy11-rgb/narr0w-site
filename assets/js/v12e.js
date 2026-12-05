/* NARR0W v9 home. Transform/opacity only, one rAF per effect, no layout reads inside frames.
   Reduced motion (macOS "Reduce motion", Windows "Animation effects" off, iOS/Android settings) softens effects
   to fades and state swaps; it no longer switches the page off. */
(function(){
var d=document,w=window,root=d.documentElement,mm=function(q){return !!(w.matchMedia&&w.matchMedia(q).matches)};
var reduce=mm("(prefers-reduced-motion: reduce)");
var io=("IntersectionObserver" in w);
var raf=w.requestAnimationFrame?w.requestAnimationFrame.bind(w):function(f){return setTimeout(function(){f(Date.now())},16)};
function clamp(v){return v<0?0:v>1?1:v}
function seg(p,a,b){return clamp((p-a)/(b-a))}
function eo(t){return 1-Math.pow(1-t,3)}
function eio(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}

/* 1. Reveals. Mark what is already on screen first, then arm, so nothing flashes or hides. */
var rv=[].slice.call(d.querySelectorAll(".depth,.beat"));
var countUp=function(){};
function show(el,now){if(el.classList.contains("in"))return;if(now)el.classList.add("now");el.classList.add("in");if(now)raf(function(){raf(function(){el.classList.remove("now")})});if(el.classList.contains("b-add"))countUp(el,now)}
if(io){
  var vh=w.innerHeight;
  rv.forEach(function(el){var r=el.getBoundingClientRect();if(r.top<vh*.92&&r.bottom>0)show(el,true)});
  root.classList.add("rv");
  var ob=new IntersectionObserver(function(a){a.forEach(function(e){if(e.isIntersecting){show(e.target,false);ob.unobserve(e.target)}})},{rootMargin:"0px 0px -8% 0px",threshold:0});
  rv.forEach(function(el){if(!el.classList.contains("in"))ob.observe(el)});
}

/* In-page links: everything you fly past is simply there; only the destination settles in. No pop-in after you land. */
d.addEventListener("click",function(e){
  var a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a)return;
  var t=d.getElementById(a.getAttribute("href").slice(1));if(!t)return;
  var tTop=t.getBoundingClientRect().top;
  rv.forEach(function(el){if(el.classList.contains("in")||t.contains(el))return;var r=el.getBoundingClientRect();
    if((tTop>0&&r.top<tTop&&r.top>0)||(tTop<0&&r.top>tTop&&r.top<0))show(el,true)});
});

/* 2. ADDICTIVE: the numbers count up once. */
countUp=function(el,now){
  var ns=el.querySelectorAll("[data-n]");if(reduce||now){return}
  ns.forEach(function(n){var to=+n.getAttribute("data-n"),t0=0,dur=to>1000?1100:700;
    function f(t){if(!t0)t0=t;var k=clamp((t-t0)/dur),v=Math.round(to*eo(k));n.textContent=v.toLocaleString("en-US");if(k<1)raf(f)}
    n.textContent="0";setTimeout(function(){raf(f)},420)});
};

/* 3. The wordmark: tap it and it narrows through the gate. */
var hero=d.querySelector(".hero"),wm=d.querySelector(".wm-btn");
if(wm&&hero){wm.addEventListener("click",function(){if(reduce||hero.classList.contains("narrowing"))return;hero.classList.add("narrowing");setTimeout(function(){hero.classList.remove("narrowing")},1500)})}

/* 4. The walk. He steps (body rises on each stance, robe swings, weight shifts), shrinks with distance to the horizon,
   and the road pushes in toward the vanishing point. Position follows the scroll with a short time-based smoothing,
   so he stops when you stop (no coasting). Works from any scroll position. Reduced motion: he still moves with your
   scroll (you drive it), without the stepping or push-in. */
var walking=false;
(function(){
  var track=d.querySelector("[data-track]"),hero=track&&track.querySelector(".hero"),scene=track&&track.querySelector(".scene"),walker=scene&&scene.querySelector(".walker"),heroIn=d.querySelector("[data-heroin]");
  if(!track||!scene||!walker||!w.CSS||!CSS.supports||!CSS.supports("width","1cqw")||!CSS.supports("position","sticky"))return;
  var conn=navigator.connection;if(conn&&conn.saveData)return;
  var img=walker.querySelector("img");if(!img)return;
  /* three layers of the same cut-out: the body, and each foot below the hem, so the feet can actually step */
  var body=d.createElement("div"),legL=d.createElement("div"),legR=d.createElement("div"),sh=d.createElement("i");
  body.className="wk wk-body";legL.className="wk wk-l";legR.className="wk wk-r";sh.className="wk-shadow";
  legL.appendChild(img.cloneNode());legR.appendChild(img.cloneNode());body.appendChild(img);
  walker.appendChild(sh);
  /* the lamp (Psalm 119:105): a pool of amber light on the path just ahead of his feet, under him; the lantern swings from his hand, over him */
  var pool=d.createElement("div");pool.className="pool";pool.appendChild(d.createElement("i"));walker.appendChild(pool);
  walker.appendChild(legL);walker.appendChild(legR);walker.appendChild(body);
  /* v12: pre-blurred twins (baked blur, so no live filter on a big layer). They ride inside the same transformed parents. */
  var plateB=d.createElement("img");plateB.className="plate-b";plateB.src="/assets/img/plate4b-1000.webp";plateB.alt="";plateB.decoding="async";
  var wkB=d.createElement("img");wkB.className="wk-b";wkB.src="/assets/img/walker4b.webp";wkB.alt="";wkB.decoding="async";
  var lampB=d.createElement("img");lampB.className="lamp-b";lampB.src="/assets/img/lamp4b.webp";lampB.alt="";lampB.decoding="async";
  var lamp=d.createElement("button");lamp.type="button";lamp.className="lamp";lamp.setAttribute("aria-label","Psalm 119:105. A lamp to my feet. Press to read the verse.");lamp.appendChild(d.createElement("i"));var li=d.createElement("img");li.src="/assets/img/lamp4.webp";li.alt="";li.decoding="async";lamp.appendChild(li);lamp.appendChild(lampB);walker.appendChild(lamp);scene.removeAttribute("aria-hidden");
  walker.classList.add("stepping");
  scene.hidden=false;
  var platePic=scene.querySelector("picture");scene.insertBefore(plateB,platePic.nextSibling);walker.insertBefore(wkB,lamp);
  var art=scene.parentNode,exitB=-1,exitO=-1;
  function exitFade(){
    /* progress through the hero's own exit: 0 while the hero is pinned, 1 when it has scrolled a bit more than half a screen away */
    var y=w.scrollY-top,q=(y-dist)/(hero.offsetHeight*.62);
    var bl=eio(seg(q,-.3,.3)),fo=eio(seg(q,-.02,.78));   /* the blur starts just before the hero unpins, so he never stands there waiting */
    if(bl!==exitB){exitB=bl;var b=bl.toFixed(3);plateB.style.opacity=b;wkB.style.opacity=b;lampB.style.opacity=b;
      platePic.style.opacity=(1-bl).toFixed(3);body.style.opacity=(1-bl).toFixed(3);li.style.opacity=(1-bl).toFixed(3);
      legL.style.opacity=(1-bl).toFixed(3);legR.style.opacity=(1-bl).toFixed(3)}
    if(fo!==exitO){exitO=fo;art.style.opacity=(1-fo).toFixed(3);hero.classList.toggle("gone",fo>.98)}
  }
  /* road geometry in painting pixels (2400 x 3200), hero v10: feet start at (704,2662), the path winds up and to the right; far hills at y 1428 */
  var P0=[707,2669],P1=[1054,2533],P2=[1496,2295],P3=[1768,1989],HOR=1430,FEET0=2669-HOR,STEPS=14;
  var k=1,dist=1,top=0,cur=-1,tgt=0,rafId=0,last=0,fh=1,gph=0;
  /* The push-in toward the horizon re-samples the whole painting every frame. With a GPU that is free; on software
     rendering (GPU acceleration off, "Microsoft Basic Render Driver", SwiftShader) it costs frames, so there the
     camera drifts (a cheap translate) instead of pushing in. */
  var gpu=(function(){try{var c=d.createElement("canvas"),g=c.getContext("webgl")||c.getContext("experimental-webgl");if(!g)return false;
    var x=g.getExtension("WEBGL_debug_renderer_info"),r=String(x?g.getParameter(x.UNMASKED_RENDERER_WEBGL):g.getParameter(g.RENDERER));
    return !/swiftshader|llvmpipe|software|basic render/i.test(r)}catch(e){return false}})();
  var sw=1,cw=1;
  function pan(e){if(sw<=cw+1)return 0;var xc=(.35+.27*e)*sw;xc=Math.max(cw/2,Math.min(sw-cw/2,xc));return sw/2-xc}   /* narrow screens (phones) see a window of the painting; the window follows him along the path */
  function measure(){sw=scene.offsetWidth;cw=scene.parentNode.offsetWidth;var r=track.getBoundingClientRect();top=r.top+w.scrollY;dist=Math.max(1,track.offsetHeight-hero.offsetHeight);k=scene.offsetWidth/2400;fh=walker.offsetHeight||1;place()}
  function bez(t,a,b,c,e){var u=1-t;return u*u*u*a+3*u*u*t*b+3*u*t*t*c+t*t*t*e}
  /* The road below his first step (for the followers): x of the road's centre at a given y, painting pixels */
  function roadX(y){if(y>=2669)return 707-(y-2669)*.9;var lo=0,hi=1;for(var i=0;i<18;i++){var m=(lo+hi)/2;bez(m,P0[1],P1[1],P2[1],P3[1])>y?lo=m:hi=m}return bez(lo,P0[0],P1[0],P2[0],P3[0])}
  /* Footprints: 26 moonlit prints on the path behind him, one per step. Positions are written once per measure; per frame only opacity moves. */
  var NPR=26,prints=[],FOLK=[[240,600,.5,.12],[240,600,.5,.29],[240,600,.5,.46],[240,600,.5,.62],[240,600,.5,.78]],folk=[];
  var layer=d.createElement("div");layer.className="trail";scene.insertBefore(layer,walker);
  for(var i=0;i<NPR;i++){var im=d.createElement("img");im.src="/assets/img/footprint.webp?v=9";im.alt="";im.decoding="async";
    var t=(i+.6)/(NPR+.4),side=i%2?1:-1;prints.push({el:im,t:t,side:side});layer.appendChild(im)}
  /* Shadows: five soft painted shadows lying on the path behind him, cast in the moonlight along his footprints (no figures, no limbs).
     Revealed one by one by scroll; they stretch out of the footprints, always smaller than he is, never past him. */
  FOLK.forEach(function(f,i){var el=d.createElement("div");el.className="follower shade";el.style.width=(f[0]/24).toFixed(3)+"%";el.style.aspectRatio=f[0]+"/"+f[1];el.style.transformOrigin="50% 0";
    var im=d.createElement("img");im.src="/assets/img/shade4-"+(i+1)+".webp";im.alt="";el.appendChild(im);scene.insertBefore(el,walker);folk.push({el:el,w:f[0],h:f[1],at:f[3]})});

  /* ---- the lamp: damped pendulum, noise flicker, tap-to-read ---- */
  var gl=lamp.querySelector("i"),pl=pool.querySelector("i"),vs=d.querySelector(".lamp-verse"),lvT=vs&&vs.querySelector(".lv-t"),flare=0,th=0,om=0,lastPh=0,spd=0,lt=0,lraf=0,heroVis=true,vT1=0,vT2=0,seed=[];
  for(var q=0;q<256;q++)seed.push(Math.random());
  function vn(t){var i=Math.floor(t),f=t-i,a=seed[i&255],b=seed[(i+1)&255],u=f*f*(3-2*f);return a+(b-a)*u}
  function flick(t){var n=.5*vn(t*3.1)+.3*vn(t*7.7+40)+.2*vn(t*17.3+90);var g=vn(t*.9+200);return n+(g>.86?-(g-.86)*2.2:0)}   /* value noise at three speeds plus an occasional gutter: never a loop */
  function lampLoop(now){
    lraf=0;if(!heroVis||d.hidden)return;
    var t=now/1000,dt=lt?Math.min(.05,t-lt):.016;lt=t;
    var rate=Math.abs(gph-lastPh)/Math.max(dt,.004);lastPh=gph;spd+=(Math.min(1,rate/(STEPS*Math.PI*.22))-spd)*(1-Math.exp(-dt/.18));
    var plant=Math.max(0,Math.sin(2*gph));
    var A=(reduce?.8:6.2)*Math.sqrt(spd),drive=A*(Math.sin(gph-.55)+.3*Math.sin(2*gph-.2)+.2*plant*plant);
    var K=95,C=4.6;om+=(-K*(th-drive)-C*om)*dt;th+=om*dt;                     /* lag and overshoot come from the physics, not a tween */
    var fl=flick(t*(reduce?.45:1)),amp=reduce?.05:.16,I=1-amp+amp*2*fl;           /* ~0.84..1.16 */
    flare=Math.max(0,flare-dt/1.3);var fe=flare*flare*(3-2*flare)*(reduce?0:1);
    var bob=reduce?0:(.5-.5*Math.cos(2*gph))*-1.4;
    lamp.style.transform="translate3d(0,"+bob.toFixed(2)+"%,0) rotate("+th.toFixed(2)+"deg)";
    gl.style.opacity=Math.min(1,.78*I*(1+.7*fe)).toFixed(3);gl.style.transform="scale("+(1+.04*(I-1)+.75*fe).toFixed(3)+")";
    var stretch=1+Math.min(.14,Math.abs(om)*.0035);
    pool.style.transform="translate3d("+(th*1.5).toFixed(2)+"%,0,0) rotate(-14deg) scale("+(stretch*(1+.5*fe)).toFixed(3)+","+(1+.18*fe).toFixed(3)+")";
    pl.style.opacity=Math.min(1,.82*(.55+.45*I)*(1+.55*fe)).toFixed(3);
    lraf=raf(lampLoop)}
  function lampKick(){if(!lraf&&heroVis)lraf=raf(lampLoop)}
  if(io)new IntersectionObserver(function(a){heroVis=a[0].isIntersecting;if(heroVis){lt=0;lampKick()}}).observe(hero);
  d.addEventListener("visibilitychange",function(){if(!d.hidden){lt=0;lampKick()}});
  lampKick();
  function say(){
    if(!vs||!lvT)return;
    flare=1;
    clearTimeout(vT1);clearTimeout(vT2);
    vs.classList.remove("on","out");void vs.offsetWidth;                          /* restart cleanly: a second tap never stacks */
    lvT.textContent="Thy word is a lamp unto my feet, and a light unto my path.";
    vs.classList.add("on");
    vT1=setTimeout(function(){vs.classList.add("out");vT2=setTimeout(function(){vs.classList.remove("on","out");lvT.textContent=""},1200)},4600);
  }
  lamp.addEventListener("click",function(e){e.preventDefault();say()});
  function place(){prints.forEach(function(q){var x=bez(q.t,P0[0],P1[0],P2[0],P3[0]),y=bez(q.t,P0[1],P1[1],P2[1],P3[1]),s=(y-HOR)/FEET0;
    q.el.style.transform="translate3d("+((x+q.side*18*s-72*s)*k).toFixed(2)+"px,"+((y-14*s-38*s)*k).toFixed(2)+"px,0) scale("+s.toFixed(4)+")"})}
  var imgs=[].slice.call(scene.querySelectorAll("img"));imgs.forEach(function(i){i.loading="eager"});
  Promise.all(imgs.map(function(i){return i.decode?i.decode().catch(function(){}):Promise.resolve()})).then(start);
  function render(p){
    var e=eio(p);
    var x=bez(e,P0[0],P1[0],P2[0],P3[0]),y=bez(e,P0[1],P1[1],P2[1],P3[1]);
    var s=(y-HOR)/FEET0;
    var ph=e*STEPS*Math.PI;                       /* one step per half-cycle */
    gph=ph;
    /* v12e: the figure is one still cut-out, split into body and two foot layers. Always step those
       layers, including when prefers-reduced-motion is on (Windows "Animation effects" off) — this is a small, calm gait, not a flourish. */
    var kStep=reduce?.65:1;
    var lift=(.5-.5*Math.cos(2*ph))*fh*.015*kStep;
    var lean=Math.sin(ph)*.3*kStep;
    walker.style.transform="translate3d("+((x-P0[0])*k).toFixed(2)+"px,"+((y-P0[1])*k-lift*s).toFixed(2)+"px,0) scale("+s.toFixed(4)+") rotate("+lean.toFixed(3)+"deg)";
    sh.style.transform="translate3d(0,"+(lift).toFixed(2)+"px,0) scaleX("+(1-.08*Math.abs(Math.sin(ph))).toFixed(3)+")";
    var sw=Math.sin(ph),a=Math.max(0,sw),b=Math.max(0,-sw);a=a*a*(3-2*a);b=b*b*(3-2*b);
    var foot=fh*.028*kStep,stride=fh*.016*kStep;
    legL.style.transform="translate3d("+(a*stride).toFixed(2)+"px,"+(-a*foot).toFixed(2)+"px,0) scaleY("+(1-a*.1*kStep).toFixed(3)+")";
    legR.style.transform="translate3d("+(-b*stride).toFixed(2)+"px,"+(-b*foot).toFixed(2)+"px,0) scaleY("+(1-b*.1*kStep).toFixed(3)+")" 
    var tx=pan(e);scene.style.transform=reduce?"translate3d("+tx.toFixed(1)+"px,0,0)":gpu?"translate3d("+tx.toFixed(1)+"px,0,0) scale("+(1+.055*e).toFixed(4)+")":"translate3d("+tx.toFixed(1)+"px,"+(e*fh*.05).toFixed(1)+"px,0)";
    var fade=clamp((e-.74)/.26),wo=1-.3*fade*fade;walker.style.opacity=wo.toFixed(3);
    /* trail: a print shows once he is a step past it, then settles to a faint glow */
    for(var i=0;i<NPR;i++){var q=prints[i],a=clamp((e-q.t-.012)/.03);q.el.style.opacity=a?(a*(.35+.5*Math.exp(-(e-q.t)/.3))).toFixed(3):"0"}
    /* shadows: a chain down the path behind him; each one's top (the feet that cast it) sits on the trail */
    var fy=y+110*s;
    for(var j=0;j<folk.length;j++){var f=folk[j],r=clamp((e-f.at)/.12);
      if(!r){if(f.on){f.el.style.opacity="0";f.on=0}continue}
      var sf=s*.8*(.95-.07*j),yy=fy+(190+30*j)*s,xx=roadX(yy)+(j%2?1:-1)*(46+12*j)*sf,rr=eo(r);
      f.el.style.transform="translate3d("+((xx-f.w/2)*k).toFixed(2)+"px,"+(yy*k).toFixed(2)+"px,0) scale("+(sf*1.9*(.7+.3*rr)).toFixed(4)+","+(sf*.72*(.2+.8*rr)).toFixed(4)+")";
      f.el.style.opacity=(rr*(.8-.07*j)*wo).toFixed(3);f.on=1;fy=yy}
    var h=clamp((p-.5)/.42);if(heroIn)heroIn.style.opacity=(1-h).toFixed(3)}
  function frame(t){rafId=0;var dt=last?Math.min(64,t-last):16;last=t;
    tgt=clamp((w.scrollY-top)/dist);
    if(cur<0)cur=tgt;else cur+=(tgt-cur)*(1-Math.exp(-dt/70));
    if(Math.abs(tgt-cur)<.0004)cur=tgt;
    render(cur);if(cur!==tgt)rafId=raf(frame);else last=0}
  function kick(){if(!rafId)rafId=raf(frame);exitFade()}
  function start(){
    track.classList.add("walking");hero.classList.add("walk");walking=true;if(art)art.style.transform="";measure();
    cur=-1;frame(performance.now());exitFade();
    w.addEventListener("scroll",kick,{passive:true});
    var rt=0;w.addEventListener("resize",function(){clearTimeout(rt);rt=setTimeout(function(){measure();kick()},150)});
    if(w.ResizeObserver){var rT=0;new ResizeObserver(function(){clearTimeout(rT);rT=setTimeout(function(){measure();kick()},140)}).observe(d.body)}
  }
})();

/* 5. Word study: the verse is tapped, the sheet rises. Tap the phone to open or close it yourself. */
function whenVisible(el,on,off){if(!el)return;if(!io){on();return}
  new IntersectionObserver(function(a){a.forEach(function(e){e.isIntersecting?on():off()})},{rootMargin:"-12% 0px -12% 0px",threshold:0}).observe(el)}
var st=d.querySelector("[data-study] .device");
if(st){
  var sT=null,sHold=0,steps=[["",1300],["is-tap",650],["is-tap is-open",3800],["",400]],si=0,vis=false;
  function sSet(c){st.classList.remove("is-tap","is-open","is-light","is-dark");if(c)c.split(" ").forEach(function(x){st.classList.add(x)})}
  function tick(){if(!vis)return;if(Date.now()<sHold){sT=setTimeout(tick,500);return}var s=steps[si];sSet(s[0]);si=(si+1)%steps.length;sT=setTimeout(tick,s[1])}
  sSet("");
  whenVisible(st,function(){if(vis)return;vis=true;si=0;tick()},function(){vis=false;clearTimeout(sT)});
  st.addEventListener("click",function(){sHold=Date.now()+9000;var open=st.classList.contains("is-open");sSet(open?"":"is-tap is-open");si=open?1:3});
}

/* 6. Read along: real audio, word highlighting driven by the audio clock. Starts only on a tap (autoplay rules). */
var rd=d.querySelector("[data-read]");
if(rd){
  var ws=rd.querySelectorAll(".rl span"),bar=rd.querySelector(".bar i"),btn=rd.querySelector(".pp"),au=rd.querySelector("audio"),tm=rd.querySelector(".tm");
  var T=[];try{T=JSON.parse(rd.getAttribute("data-t"))}catch(e){}
  var n=Math.min(ws.length,T.length),loop=0;
  function paint(t,dur){
    for(var i=0;i<n;i++){var lit=t>=T[i][0];ws[i].classList.toggle("lit",lit);ws[i].classList.toggle("now",lit&&t<T[i][1]+.12&&(i===n-1||t<T[i+1][0]))}
    if(bar&&dur)bar.style.transform="scaleX("+clamp(t/dur).toFixed(4)+")";
    if(tm&&dur){var r=Math.max(0,Math.ceil(dur-t));tm.textContent="0:"+(r<10?"0":"")+r}}
  function run(){loop=0;if(au.paused)return;paint(au.currentTime,au.duration||6.2);loop=raf(run)}
  if(btn&&au){
    btn.addEventListener("click",function(){
      if(au.paused){
        if(au.ended||au.currentTime>=(au.duration||99)-.05)au.currentTime=0;
        rd.classList.remove("done");rd.classList.add("playing");
        if(au.currentTime===0)paint(0,6.2);
        var pr=au.play();if(pr&&pr.catch)pr.catch(function(){rd.classList.remove("playing","loading");btn.setAttribute("aria-pressed","false")});
        if("mediaSession" in navigator&&w.MediaMetadata){try{navigator.mediaSession.metadata=new MediaMetadata({title:"Matthew 7:14",artist:"NARR0W",album:"NARR0W Translation"})}catch(e){}}
      }else au.pause();
    });
    au.addEventListener("waiting",function(){rd.classList.add("loading")});
    au.addEventListener("playing",function(){rd.classList.remove("loading");btn.setAttribute("aria-pressed","true");btn.setAttribute("aria-label","Pause");if(!loop)loop=raf(run)});
    au.addEventListener("pause",function(){btn.setAttribute("aria-pressed","false");btn.setAttribute("aria-label","Play Matthew 7:14, read aloud");if(!au.ended)rd.classList.remove("playing")});
    au.addEventListener("ended",function(){paint(99,au.duration||6.2);rd.classList.remove("playing");rd.classList.add("done");if(bar)bar.style.transform="scaleX(1)";if(tm)tm.textContent="0:06"});
  }
}

/* 7. Your phone: the feed scrolls faster as you do, the words step in, then the screen narrows to one column of Scripture. */
(function(){
  var fs=d.querySelector(".feed");if(!fs)return;
  var phone=fs.querySelector(".feedphone"),cols=[].slice.call(fs.querySelectorAll(".fd-col")),hl=fs.querySelector(".fd-half.hl"),hr=fs.querySelector(".fd-half.hr"),slit=fs.querySelector(".slit"),read=fs.querySelector(".fd-read"),col=cols[0];
  var items=[].slice.call(fs.querySelectorAll(".fw li")),k=fs.querySelector(".fw-k"),nn=fs.querySelector(".fw-n"),lead=fs.querySelector(".fw-lead");
  if(reduce||!CSS.supports("position","sticky")){
    fs.classList.add("calm");
    whenVisible(phone,function(){setTimeout(function(){fs.classList.add("flip")},900)},function(){});
    return}
  fs.classList.add("live");
  var top=0,len=1,colH=1,rafId=0,lastP=-1;
  function measure(){var r=fs.getBoundingClientRect();top=r.top+w.scrollY;len=Math.max(1,fs.offsetHeight-w.innerHeight);colH=col.scrollHeight/2}
  var marks=[.05,.15,.25,.35];
  function cls(el,on,past){el.classList.toggle("on",on&&!past);el.classList.toggle("past",!!past)}
  function render(p){
    var f=seg(p,0,.62),ty="translate3d(0,"+(-colH*Math.pow(f,1.7)).toFixed(1)+"px,0)";cols.forEach(function(c){c.style.transform=ty});
    /* the split: a thread of light opens at the centre line, then the two halves slide apart and out; the verse is already there beneath */
    /* v12: each half travels its own width plus the bezel, so both are fully gone (and stay clipped by the screen) */
    var g=eio(seg(p,.64,.86));hl.style.transform="translate3d("+(-106*g).toFixed(2)+"%,0,0)";hr.style.transform="translate3d("+(106*g).toFixed(2)+"%,0,0)";
    var end=p>=.62;
    items.forEach(function(li,i){var on=p>=marks[i]&&!end,past=on&&i<items.length-1&&p>=marks[i+1];cls(li,on,past)});
    /* titles are scroll-driven (no CSS transition lag): only one is up at a time, both ways */
    var lo=1-eio(seg(p,.42,.52)), ko=eio(seg(p,.46,.54))*(1-eio(seg(p,.60,.66))), no=eio(seg(p,.68,.76));
    if(lead){lead.style.opacity=lo.toFixed(3);lead.classList.toggle("on",lo>.5)}
    if(k){k.style.opacity=ko.toFixed(3);k.style.transform=ko?"none":"translate3d(0,14px,0)";k.classList.toggle("on",ko>.5)}
    if(nn){nn.style.opacity=no.toFixed(3);nn.style.transform=no?"none":"translate3d(0,14px,0)";nn.classList.toggle("on",no>.5)}}
  function frame(){rafId=0;var p=clamp((w.scrollY-top)/len);if(p!==lastP){lastP=p;render(p)}}
  function kick(){if(!rafId)rafId=raf(frame)}
  measure();render(clamp((w.scrollY-top)/len));
  w.addEventListener("scroll",kick,{passive:true});
  var rt=0;w.addEventListener("resize",function(){clearTimeout(rt);rt=setTimeout(function(){measure();lastP=-1;kick()},150)});
  w.addEventListener("load",function(){measure();lastP=-1;kick()});
  if(w.ResizeObserver){var rT=0;new ResizeObserver(function(){clearTimeout(rT);rT=setTimeout(function(){measure();lastP=-1;kick()},140)}).observe(d.body)}   /* the walk track grows once its images decode */
})();

/* 9. Circle of Five: two phones, a verse is gifted. Scroll-scrubbed. Transform/opacity only. */
(function(){
  var g=d.querySelector("[data-gift]");if(!g)return;
  var a=g.querySelector(".gift-a"),b=g.querySelector(".gift-b"),sheet=g.querySelector(".ga-sheet"),
      v6=g.querySelector(".gv"),chip=g.querySelector(".gs-chips .maya"),send=g.querySelector(".gs-send"),
      fly=g.querySelector(".fly-card"),toast=g.querySelector(".gift-b .toast");
  if(reduce||!CSS.supports("position","sticky")){g.classList.add("calm");return}
  g.classList.add("live");
  var top=0,len=1,rafId=0,lastP=-1,ax=0,bx=0;
  function measure(){var r=g.getBoundingClientRect();top=r.top+w.scrollY;len=Math.max(1,g.offsetHeight-w.innerHeight);
    var pair=g.querySelector(".gift-pair"),rp=pair.getBoundingClientRect(),ra=a.getBoundingClientRect(),rb=b.getBoundingClientRect();
    ax=ra.left+ra.width/2-(rp.left+rp.width/2);bx=rb.left+rb.width/2-(rp.left+rp.width/2)}
  function render(p){
    var tap=seg(p,.08,.16),sh=seg(p,.18,.32),ch=seg(p,.36,.46),sd=seg(p,.48,.56),fl=seg(p,.58,.82),out=seg(p,.56,.68),rv=seg(p,.76,.9);
    if(v6)v6.classList.toggle("on",tap>.5);
    if(sheet){var sy=eio(sh)*(1-eio(out));sheet.style.transform="translate3d(0,"+((1-sy)*102).toFixed(2)+"%,0)";sheet.style.opacity=(sy?(.15+sy*.85):0).toFixed(3)}
    if(chip)chip.classList.toggle("on",ch>.5);g.classList.toggle("to-maya",ch>.5);
    if(send)send.classList.toggle("on",sd>.5);
    if(fly){
      var t=eio(fl),x=ax+(bx-ax)*t,y=-Math.sin(t*Math.PI)*Math.min(80,w.innerHeight*.1),rot=-10+t*20,sc=.9+.1*t;
      fly.style.opacity=(seg(p,.58,.64)*(1-seg(p,.8,.9))).toFixed(3);
      fly.style.transform="translate(-50%,-50%) translate3d("+x.toFixed(1)+"px,"+y.toFixed(1)+"px,0) rotate("+rot.toFixed(2)+"deg) scale("+sc.toFixed(3)+")";
    }
    if(toast){toast.style.opacity=rv.toFixed(3);toast.style.transform="translate3d(0,"+((1-eo(rv))*18).toFixed(1)+"px,0)"}
    g.classList.toggle("dim-read",sh>.2&&out<.6);
  }
  function frame(){rafId=0;var p=clamp((w.scrollY-top)/len);if(p!==lastP){lastP=p;render(p)}}
  function kick(){if(!rafId)rafId=raf(frame)}
  measure();render(clamp((w.scrollY-top)/len));
  w.addEventListener("scroll",kick,{passive:true});
  var rt=0;w.addEventListener("resize",function(){clearTimeout(rt);rt=setTimeout(function(){measure();lastP=-1;kick()},150)});
  w.addEventListener("load",function(){measure();lastP=-1;kick()});
  if(w.ResizeObserver){var rT=0;new ResizeObserver(function(){clearTimeout(rT);rT=setTimeout(function(){measure();lastP=-1;kick()},140)}).observe(d.body)}
})();


/* 10. v12: every piece of body text (not only titles) appears as you scroll to it: a gentle rise and fade, staggered
   paragraph by paragraph, tied to scroll position so it runs backwards cleanly when you scroll back up. The old
   one-shot ".depth" reveal on these text blocks is switched off (html.sfi) so the two never fight. */
(function(){
  if(reduce||!io)return;
  var groups=[
    [".years .wrap","> p"],
    [".why .grid","h2.big, .side>p, .side>a"],
    [".beats .wrap","> .label"],[".beats .bt","> h3, > p, > a"],
    [".mcopy","> .label, > h2, > p, > ul>li, > .c-close"],
    [".own .wrap","> h2, > p, > a"],
    [".inside .wrap","> .label, .fgroup"],
    [".ft-grid","> .label, > .quote, .ft-side>*"],
    [".final .wrap","> .find, > .wm-f, > .badge, > .go"]
  ];
  var items=[];
  groups.forEach(function(g){[].slice.call(d.querySelectorAll(g[0])).forEach(function(c){
    var k=0;[].slice.call(c.querySelectorAll(g[1].split(",").map(function(x){x=x.trim();return x.charAt(0)==">"?":scope "+x:x}).join(","))).forEach(function(el){
      if(el.closest(".screen,.device,.feed"))return;
      el.classList.add("sfi");el.style.setProperty("--k",Math.min(k++,4));items.push({el:el,top:0,h:0,last:-1})})})});
  if(!items.length)return;
  root.classList.add("sfi");
  var vh=w.innerHeight,rafId=0;
  /* measure the layout position, not the drawn one: the reveal's own 16px rise is a transform, and counting it made
     re-measures (resize, late images) drift, so text could come back faint or missing */
  function measure(){vh=w.innerHeight;items.forEach(function(q){var r=q.el.getBoundingClientRect();q.top=r.top+w.scrollY-(q.ty||0);q.h=r.height});}
  /* once a piece of text has fully appeared it stays: scrolling back up never fades it out again */
  function latch(q){if(q.done)return;q.done=1;q.ty=0;var st=q.el.style;st.opacity="1";st.transform="none"}
  function render(){var sy=w.scrollY,a=vh*.94,span=vh*.30;
    for(var i=0;i<items.length;i++){var q=items[i];if(q.done)continue;var k=+q.el.style.getPropertyValue("--k")||0;
      var t=clamp((a+k*vh*.045-(q.top-sy))/span);t=t*t*(3-2*t);
      if(t>=1){latch(q);continue}
      if(t!==q.last){q.last=t;var st=q.el.style,ty=(1-t)*16;q.ty=ty;
        st.opacity=t.toFixed(3);st.transform="translate3d(0,"+ty.toFixed(2)+"px,0)"}}}
  function frame(){rafId=0;render()}
  function kick(){if(!rafId)rafId=raf(frame)}
  /* in-page links (Hear it read, Meet the circle...): text you fly past, and the text you land on, is simply there */
  d.addEventListener("click",function(e){
    var a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a)return;
    var t=d.getElementById(a.getAttribute("href").slice(1));if(!t)return;
    var lim=t.getBoundingClientRect().bottom+w.scrollY;
    items.forEach(function(q){if(!q.done&&q.top<lim)latch(q)});
  },true);
  measure();render();
  w.addEventListener("scroll",kick,{passive:true});
  var rt=0;function remeasure(){clearTimeout(rt);rt=setTimeout(function(){measure();render()},160)}
  w.addEventListener("resize",remeasure);w.addEventListener("load",remeasure);
  if(w.ResizeObserver){var rT=0;new ResizeObserver(function(){clearTimeout(rT);rT=setTimeout(function(){remeasure()},140)}).observe(d.body)}
})();

if(reduce)return;
/* 8. Pointer devices: gentle painting parallax, and the phone that leans toward the cursor. */
if(mm("(hover:hover) and (pointer:fine)")){
  var art=d.querySelector("[data-parallax]"),tick=false;
  function par(){tick=false;var y=w.scrollY;if(art&&!walking&&y<w.innerHeight*1.2)art.style.transform="translate3d(0,"+(y*.18).toFixed(1)+"px,0) scale(1.04)"}
  w.addEventListener("scroll",function(){if(!tick){tick=true;raf(par)}},{passive:true});par();
  d.querySelectorAll("[data-tilt]").forEach(function(ph){var sec=ph.closest(".moment");if(!sec)return;
    sec.addEventListener("pointermove",function(e){var r=ph.getBoundingClientRect(),x=(e.clientX-(r.left+r.width/2))/r.width,y=(e.clientY-(r.top+r.height/2))/r.height;
      x=Math.max(-1,Math.min(1,x));y=Math.max(-1,Math.min(1,y));ph.style.setProperty("--rx",(-y*5).toFixed(2)+"deg");ph.style.setProperty("--ry",(x*7).toFixed(2)+"deg");ph.style.setProperty("--gx",(50+x*30).toFixed(1)+"%")});
    sec.addEventListener("pointerleave",function(){ph.style.setProperty("--rx","0deg");ph.style.setProperty("--ry","0deg");ph.style.setProperty("--gx","50%")});
  });
}
})();