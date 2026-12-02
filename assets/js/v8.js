/* NARR0W v8 home: depth reveals, the narrowing wordmark, and the two live demos. Transform/opacity only. */
(function(){
var d=document,w=window,mm=function(q){return w.matchMedia&&w.matchMedia(q).matches};
var reduce=mm("(prefers-reduced-motion: reduce)");
var io=("IntersectionObserver" in w);

/* 1. Depth reveals: each piece comes toward you from down the path. */
var dep=d.querySelectorAll(".depth");
if(!io||reduce){dep.forEach(function(e){e.classList.add("in")})}
else{var o=new IntersectionObserver(function(a){a.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");o.unobserve(e.target)}})},{rootMargin:"0px 0px -10% 0px",threshold:.12});dep.forEach(function(e){o.observe(e)})}

/* 2. The wordmark: tap it and it narrows, pushes into the screen, and comes back through the gate. */
var hero=d.querySelector(".hero"),wm=d.querySelector(".wm-btn");
if(wm&&hero){wm.addEventListener("click",function(){
  if(reduce||hero.classList.contains("narrowing"))return;
  hero.classList.add("narrowing");
  setTimeout(function(){hero.classList.remove("narrowing")},1500);
});}


/* 2b. The walk: on scroll, the figure goes up the road and gets smaller (perspective: size follows distance to the horizon).
   One transform on one element and one opacity on one element per frame, written from a rAF loop that eases toward the scroll position.
   No layout reads in the loop: measurements happen once and on resize. Falls back to the still painting if anything is missing. */
var walking=false;
(function(){
  var track=d.querySelector("[data-track]"),hero=track&&track.querySelector(".hero"),scene=track&&track.querySelector(".scene"),walker=scene&&scene.querySelector(".walker"),heroIn=d.querySelector("[data-heroin]");
  if(!track||!scene||!walker||reduce||w.scrollY>40||!w.CSS||!CSS.supports||!CSS.supports("width","1cqw")||!CSS.supports("position","sticky"))return;
  var conn=navigator.connection;if(conn&&conn.saveData)return;
  var imgs=[].slice.call(scene.querySelectorAll("img"));
  scene.hidden=false;imgs.forEach(function(i){i.loading="eager"});
  Promise.all(imgs.map(function(i){return i.decode?i.decode().catch(function(){}):Promise.resolve()})).then(start);
  /* road geometry in painting pixels (2400 x 4267): feet start at (967,3557), the road runs up and to the right; the horizon sits at y 2040 */
  var P0=[967,3557],P1=[1050,3150],P2=[1290,2880],P3=[1345,2650],HOR=2040,FEET0=3557-HOR;
  var k=1,dist=1,top=0,cur=0,raf=0,lastY=-1;
  function measure(){var r=track.getBoundingClientRect();top=r.top+w.scrollY;dist=Math.max(1,track.offsetHeight-hero.offsetHeight);k=scene.offsetWidth/2400}
  function clamp(v){return v<0?0:v>1?1:v}
  function bez(t,a,b,c,d_){var u=1-t;return u*u*u*a+3*u*u*t*b+3*u*t*t*c+t*t*t*d_}
  function render(p){
    var e=.5-.5*Math.cos(Math.PI*p);               /* gentle ease in and out */
    var x=bez(e,P0[0],P1[0],P2[0],P3[0]),y=bez(e,P0[1],P1[1],P2[1],P3[1]);
    var s=(y-HOR)/FEET0;                            /* shrinks with distance to the horizon */
    var ph=e*Math.PI*10;
    var bob=Math.abs(Math.sin(ph))*1.6,sway=Math.sin(ph)*.35;  /* a tiny step, and a tiny lean */
    walker.style.transform="translate3d("+((x-P0[0])*k).toFixed(2)+"px,"+(((y-P0[1])*k)-bob*s).toFixed(2)+"px,0) scale("+s.toFixed(4)+") rotate("+(sway*s).toFixed(3)+"deg)";
    var fade=clamp((e-.72)/.28);walker.style.opacity=(1-.28*fade*fade).toFixed(3);
    var h=clamp((p-.5)/.42);if(heroIn)heroIn.style.opacity=(1-h).toFixed(3)}
  function frame(){raf=0;var y=w.scrollY,t=clamp((y-top)/dist);cur+=(t-cur)*.16;if(Math.abs(t-cur)<.0006)cur=t;render(cur);if(cur!==t)raf=requestAnimationFrame(frame)}
  function kick(){if(!raf)raf=requestAnimationFrame(frame)}
  function start(){
    track.classList.add("walking");hero.classList.add("walk");walking=true;measure();
    var y=w.scrollY;cur=clamp((y-top)/dist);render(cur);
    w.addEventListener("scroll",kick,{passive:true});
    var rt=0;w.addEventListener("resize",function(){clearTimeout(rt);rt=setTimeout(function(){measure();kick()},150)});
    if(w.ResizeObserver){}
  }
})();

/* 3. Word study: light, then darkness, while it is on screen. */
/* plain intersecting inside a slightly shrunk viewport: no ratio thresholds to flutter on at the edge */
function whenVisible(el,on,off){if(!el)return;if(!io){on();return}
  new IntersectionObserver(function(a){a.forEach(function(e){e.isIntersecting?on():off()})},{rootMargin:"-12% 0px -12% 0px",threshold:0}).observe(el)}
var st=d.querySelector("[data-study] .device");
if(st){
  if(reduce){st.className=st.className.replace(/\bis-\w+/g,"")+" is-light"}
  else{var sTimer=null,sStep=0,states=["is-none","is-light","is-light","is-dark","is-dark"];
    function sSet(c){st.classList.remove("is-none","is-light","is-dark");st.classList.add(c)}
    whenVisible(st,function(){if(sTimer)return;sStep=0;sSet("is-none");sTimer=setInterval(function(){sStep=(sStep+1)%states.length;sSet(states[sStep])},1500)},
      function(){clearInterval(sTimer);sTimer=null});}
}

/* 4. Read along: each word lights as it is read. */
var rd=d.querySelector("[data-read]");
if(rd){var ws=rd.querySelectorAll(".rl span"),bar=rd.querySelector(".bar i"),n=ws.length;
  function paint(k){for(var i=0;i<n;i++){ws[i].classList.toggle("lit",i<k);ws[i].classList.toggle("now",i===k-1)}if(bar)bar.style.transform="scaleX("+(k/n).toFixed(3)+")"}
  if(reduce){paint(n)}
  else{var rT=null,k=0;
    whenVisible(rd,function(){if(rT)return;k=0;paint(0);rd.classList.add("playing");
      rT=setInterval(function(){k++;if(k>n+5){k=0}paint(Math.min(k,n))},340)},
      function(){clearInterval(rT);rT=null;rd.classList.remove("playing")});}
}

if(reduce)return;
/* 5. Pointer devices only: a gentle parallax on the painting, and the phone that leans toward your cursor.
   Touch screens get neither: scroll-driven JS fights iOS momentum scrolling and shows up as jitter. */
if(mm("(hover:hover) and (pointer:fine)")){
  var art=d.querySelector("[data-parallax]"),tick=false;
  function par(){tick=false;var y=w.scrollY;if(art&&!walking&&y<w.innerHeight*1.2)art.style.transform="translate3d(0,"+(y*.18).toFixed(1)+"px,0) scale(1.04)"}
  w.addEventListener("scroll",function(){if(!tick){tick=true;requestAnimationFrame(par)}},{passive:true});par();
  d.querySelectorAll("[data-tilt]").forEach(function(ph){var sec=ph.closest(".moment");
    sec.addEventListener("pointermove",function(e){var r=ph.getBoundingClientRect(),x=(e.clientX-(r.left+r.width/2))/r.width,y=(e.clientY-(r.top+r.height/2))/r.height;
      x=Math.max(-1,Math.min(1,x));y=Math.max(-1,Math.min(1,y));ph.style.setProperty("--rx",(-y*5).toFixed(2)+"deg");ph.style.setProperty("--ry",(x*7).toFixed(2)+"deg");ph.style.setProperty("--gx",(50+x*30).toFixed(1)+"%")});
    sec.addEventListener("pointerleave",function(){ph.style.setProperty("--rx","0deg");ph.style.setProperty("--ry","0deg");ph.style.setProperty("--gx","50%")});
  });
}
})();
