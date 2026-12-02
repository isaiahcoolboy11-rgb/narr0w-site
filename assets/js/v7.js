/* NARR0W v7 home: depth reveals, the narrowing wordmark, and the two live demos. Transform/opacity only. */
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
  function par(){tick=false;var y=w.scrollY;if(art&&y<w.innerHeight*1.2)art.style.transform="translate3d(0,"+(y*.18).toFixed(1)+"px,0) scale(1.04)"}
  w.addEventListener("scroll",function(){if(!tick){tick=true;requestAnimationFrame(par)}},{passive:true});par();
  d.querySelectorAll("[data-tilt]").forEach(function(ph){var sec=ph.closest(".moment");
    sec.addEventListener("pointermove",function(e){var r=ph.getBoundingClientRect(),x=(e.clientX-(r.left+r.width/2))/r.width,y=(e.clientY-(r.top+r.height/2))/r.height;
      x=Math.max(-1,Math.min(1,x));y=Math.max(-1,Math.min(1,y));ph.style.setProperty("--rx",(-y*5).toFixed(2)+"deg");ph.style.setProperty("--ry",(x*7).toFixed(2)+"deg");ph.style.setProperty("--gx",(50+x*30).toFixed(1)+"%")});
    sec.addEventListener("pointerleave",function(){ph.style.setProperty("--rx","0deg");ph.style.setProperty("--ry","0deg");ph.style.setProperty("--gx","50%")});
  });
}
})();
