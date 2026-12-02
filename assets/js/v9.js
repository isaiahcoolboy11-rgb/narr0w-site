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
  walker.appendChild(sh);walker.appendChild(legL);walker.appendChild(legR);walker.appendChild(body);walker.classList.add("stepping");
  scene.hidden=false;
  /* road geometry in painting pixels (2400 x 4267), hero pass 2: feet start at (1017,3280), the road runs up and to the right; horizon at y 1520 */
  var P0=[1017,3280],P1=[990,2850],P2=[1240,2650],P3=[1560,2250],HOR=1520,FEET0=3280-HOR,STEPS=13;
  var k=1,dist=1,top=0,cur=-1,tgt=0,rafId=0,last=0,fh=1;
  /* The push-in toward the horizon re-samples the whole painting every frame. With a GPU that is free; on software
     rendering (GPU acceleration off, "Microsoft Basic Render Driver", SwiftShader) it costs frames, so there the
     camera drifts (a cheap translate) instead of pushing in. */
  var gpu=(function(){try{var c=d.createElement("canvas"),g=c.getContext("webgl")||c.getContext("experimental-webgl");if(!g)return false;
    var x=g.getExtension("WEBGL_debug_renderer_info"),r=String(x?g.getParameter(x.UNMASKED_RENDERER_WEBGL):g.getParameter(g.RENDERER));
    return !/swiftshader|llvmpipe|software|basic render/i.test(r)}catch(e){return false}})();
  function measure(){var r=track.getBoundingClientRect();top=r.top+w.scrollY;dist=Math.max(1,track.offsetHeight-hero.offsetHeight);k=scene.offsetWidth/2400;fh=walker.offsetHeight||1;place()}
  function bez(t,a,b,c,e){var u=1-t;return u*u*u*a+3*u*u*t*b+3*u*t*t*c+t*t*t*e}
  /* The road below his first step (for the followers): x of the road's centre at a given y, painting pixels */
  function roadX(y){if(y>=3280)return 1017-(y-3280)*.118;var lo=0,hi=1;for(var i=0;i<18;i++){var m=(lo+hi)/2;bez(m,P0[1],P1[1],P2[1],P3[1])>y?lo=m:hi=m}return bez(lo,P0[0],P1[0],P2[0],P3[0])}
  /* Footprints: 26 moonlit prints on the path behind him, one per step. Positions are written once per measure; per frame only opacity moves. */
  var NPR=26,prints=[],FOLK=[[270,663,.489,.12],[287,691,.522,.29],[250,640,.488,.46],[284,696,.479,.62],[255,657,.509,.78]],folk=[];
  var layer=d.createElement("div");layer.className="trail";scene.insertBefore(layer,walker);
  for(var i=0;i<NPR;i++){var im=d.createElement("img");im.src="/assets/img/footprint.webp?v=9";im.alt="";im.decoding="async";
    var t=(i+.6)/(NPR+.4),side=i%2?1:-1;prints.push({el:im,t:t,side:side});layer.appendChild(im)}
  /* Followers: five soft shadow people on the narrow path behind him (between him and us), revealed one by one by scroll, always smaller than him, never past him */
  FOLK.forEach(function(f,i){var el=d.createElement("div");el.className="follower";el.style.width=(1340*f[0]/f[1]/24).toFixed(3)+"%";el.style.aspectRatio=f[0]+"/"+f[1];el.style.transformOrigin=(f[2]*100).toFixed(1)+"% 100%";
    var im=d.createElement("img");im.src="/assets/img/follower-"+(i+1)+".webp?v=9";im.alt="";el.appendChild(im);scene.insertBefore(el,walker);folk.push({el:el,w:f[0],h:f[1],fx:f[2],at:f[3]})});
  function place(){prints.forEach(function(q){var x=bez(q.t,P0[0],P1[0],P2[0],P3[0]),y=bez(q.t,P0[1],P1[1],P2[1],P3[1]),s=(y-HOR)/FEET0;
    q.el.style.transform="translate3d("+((x+q.side*22*s-90*s)*k).toFixed(2)+"px,"+((y-14*s-48*s)*k).toFixed(2)+"px,0) scale("+s.toFixed(4)+")"})}
  var imgs=[].slice.call(scene.querySelectorAll("img"));imgs.forEach(function(i){i.loading="eager"});
  Promise.all(imgs.map(function(i){return i.decode?i.decode().catch(function(){}):Promise.resolve()})).then(start);
  function render(p){
    var e=eio(p);
    var x=bez(e,P0[0],P1[0],P2[0],P3[0]),y=bez(e,P0[1],P1[1],P2[1],P3[1]);
    var s=(y-HOR)/FEET0;
    var ph=e*STEPS*Math.PI;                       /* one step per half-cycle */
    var lift=reduce?0:(.5-.5*Math.cos(2*ph))*fh*.011;   /* rises over the planted foot, dips at the change of feet */
    var sway=reduce?0:Math.sin(ph)*fh*.006;
    var lean=reduce?0:Math.sin(ph)*.7;
    walker.style.transform="translate3d("+((x-P0[0])*k+sway*s).toFixed(2)+"px,"+((y-P0[1])*k-lift*s).toFixed(2)+"px,0) scale("+s.toFixed(4)+") rotate("+lean.toFixed(3)+"deg)";
    sh.style.transform="translate3d(0,"+(lift).toFixed(2)+"px,0) scaleX("+(1-.08*Math.abs(Math.sin(ph))).toFixed(3)+")";
    if(!reduce){var sw=Math.sin(ph),a=Math.max(0,sw),b=Math.max(0,-sw);   /* one foot swings while the other is planted */
      legL.style.transform="translate3d(0,"+(-a*fh*.026).toFixed(2)+"px,0) scaleY("+(1-a*.1).toFixed(3)+")";
      legR.style.transform="translate3d(0,"+(-b*fh*.026).toFixed(2)+"px,0) scaleY("+(1-b*.1).toFixed(3)+")"}
    if(!reduce)scene.style.transform=gpu?"scale("+(1+.055*e).toFixed(4)+")":"translate3d(0,"+(e*fh*.05).toFixed(1)+"px,0)";
    var fade=clamp((e-.74)/.26),wo=1-.3*fade*fade;walker.style.opacity=wo.toFixed(3);
    /* trail: a print shows once he is a step past it, then settles to a faint glow */
    for(var i=0;i<NPR;i++){var q=prints[i],a=clamp((e-q.t-.012)/.03);q.el.style.opacity=a?(a*(.35+.5*Math.exp(-(e-q.t)/.3))).toFixed(3):"0"}
    /* followers: a chain down the path, each one's head just below the feet of the one ahead */
    var fy=y,fhh=1340*s*.95;
    for(var j=0;j<folk.length;j++){var f=folk[j],r=clamp((e-f.at)/.1);
      if(!r){if(f.on){f.el.style.opacity="0";f.on=0}continue}
      var sf=s*(.64-.05*j),hh=1340*sf,yy=fy+.02*fhh+hh,xx=roadX(yy)+(j%2?1:-1)*(40+18*j)*sf;
      var fb=reduce?0:Math.abs(Math.sin(ph-1.3*(j+1)))*1.4*sf;
      f.el.style.transform="translate3d("+((xx-f.fx*1340*f.w/f.h)*k).toFixed(2)+"px,"+((yy-1340)*k-fb).toFixed(2)+"px,0) scale("+(sf*(.9+.1*r)).toFixed(4)+")";
      f.el.style.opacity=(r*(.86-.06*j)*wo).toFixed(3);f.on=1;fy=yy;fhh=hh}
    var h=clamp((p-.5)/.42);if(heroIn)heroIn.style.opacity=(1-h).toFixed(3)}
  function frame(t){rafId=0;var dt=last?Math.min(64,t-last):16;last=t;
    tgt=clamp((w.scrollY-top)/dist);
    if(cur<0)cur=tgt;else cur+=(tgt-cur)*(1-Math.exp(-dt/70));
    if(Math.abs(tgt-cur)<.0004)cur=tgt;
    render(cur);if(cur!==tgt)rafId=raf(frame);else last=0}
  function kick(){if(!rafId)rafId=raf(frame)}
  function start(){
    track.classList.add("walking");hero.classList.add("walk");walking=true;measure();
    cur=-1;frame(performance.now());
    w.addEventListener("scroll",kick,{passive:true});
    var rt=0;w.addEventListener("resize",function(){clearTimeout(rt);rt=setTimeout(function(){measure();kick()},150)});
    if(w.ResizeObserver)new ResizeObserver(function(){measure();kick()}).observe(d.body);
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
  var phone=fs.querySelector(".feedphone"),col=fs.querySelector(".fd-col"),gl=fs.querySelector(".gl.l"),gr=fs.querySelector(".gl.r"),slit=fs.querySelector(".slit"),read=fs.querySelector(".fd-read");
  var items=[].slice.call(fs.querySelectorAll(".fw li")),k=fs.querySelector(".fw-k"),nn=fs.querySelector(".fw-n");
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
    var f=seg(p,0,.66);col.style.transform="translate3d(0,"+(-colH*Math.pow(f,1.7)).toFixed(1)+"px,0)";
    var g=eio(seg(p,.58,.72));gl.style.transform="translate3d("+(-100+100*g).toFixed(2)+"%,0,0)";gr.style.transform="translate3d("+(100-100*g).toFixed(2)+"%,0,0)";
    var sl=seg(p,.66,.72)*(1-seg(p,.76,.84));slit.style.opacity=sl.toFixed(3);
    read.style.opacity=seg(p,.74,.84).toFixed(3);
    var end=p>=.62;
    items.forEach(function(li,i){var on=p>=marks[i]&&!end,past=on&&i<items.length-1&&p>=marks[i+1];cls(li,on,past)});
    k.classList.toggle("on",p>=.46&&!end);
    nn.classList.toggle("on",p>=.78)}
  function frame(){rafId=0;var p=clamp((w.scrollY-top)/len);if(p!==lastP){lastP=p;render(p)}}
  function kick(){if(!rafId)rafId=raf(frame)}
  measure();render(clamp((w.scrollY-top)/len));
  w.addEventListener("scroll",kick,{passive:true});
  var rt=0;w.addEventListener("resize",function(){clearTimeout(rt);rt=setTimeout(function(){measure();lastP=-1;kick()},150)});
  w.addEventListener("load",function(){measure();lastP=-1;kick()});
  if(w.ResizeObserver)new ResizeObserver(function(){measure();lastP=-1;kick()}).observe(d.body);   /* the walk track grows once its images decode */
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
