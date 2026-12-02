/* NARR0W v8, every page except the legal ones: tap the 0 in the NARR0W wordmark three times to find the hidden verse. */
(function(){
var d=document,w=window,KEY="narr0w.found",ZONE=[.64,.79];  /* the 0 sits at 66.8% to 76.1% of the wordmark's width */
var taps=[],panel=null,last=null,navT=0;
function store(get,v){try{if(get)return w.localStorage.getItem(KEY);w.localStorage.setItem(KEY,v)}catch(e){}return null}
function build(){
  var words="But small is the gate and narrow the way that leads to life, and only a few find it.".split(" ");
  var p=d.createElement("div");p.className="secret";p.setAttribute("role","dialog");p.setAttribute("aria-modal","true");p.setAttribute("aria-label","A hidden verse");
  p.innerHTML='<i class="frame"></i><i class="slit"></i><div class="inner"><i class="mark" aria-hidden="true"></i><blockquote>'+words.map(function(x,i){return '<span style="--i:'+i+'">'+x+(i<words.length-1?" ":"")+'</span>'}).join("")+'</blockquote><cite>Matthew 7:14 &middot; NARR0W Translation</cite><p class="found-it">You found it.</p><div class="acts"><button type="button" data-close>Close</button><a href="/drop/">The Drop</a></div></div>';
  p.addEventListener("click",function(e){if(e.target===p||e.target.hasAttribute("data-close"))close()});
  d.body.appendChild(p);return p}
function open(){
  if(!panel)panel=build();last=d.activeElement;panel.offsetWidth;panel.classList.add("on");store(false,"1");
  var b=panel.querySelector("[data-close]");setTimeout(function(){b&&b.focus({preventScroll:true})},700);
  d.documentElement.style.overflow="hidden"}
function close(){if(!panel)return;panel.classList.remove("on");d.documentElement.style.overflow="";if(last&&last.focus)last.focus({preventScroll:true})}
d.addEventListener("keydown",function(e){if(e.key==="Escape")close()});
d.addEventListener("click",function(e){
  if(!e.target||!e.target.closest)return;
  var wm=(e.target.tagName==="IMG"&&/wordmark/.test(e.target.getAttribute("src")||""))?e.target:null;
  if(!wm){var host=e.target.closest(".wm-btn,.wm-f,.logo,.brand");wm=host&&host.querySelector('img[src*="wordmark"]')}
  if(!wm)return;
  var r=wm.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
  if(x<ZONE[0]||x>ZONE[1]||y<-.1||y>1.1){taps=[];return}
  var now=Date.now();taps=taps.filter(function(t){return now-t<1600});taps.push(now);
  var a=e.target.closest("a");
  if(a){e.preventDefault();clearTimeout(navT);navT=setTimeout(function(){if(taps.length<3)w.location.href=a.href},650)}   /* a logo link still goes home if you only tap once */
  if(taps.length>=3){taps=[];clearTimeout(navT);e.preventDefault();open()}
},true);
/* The Drop: show the quiet mark once the hidden verse has been found */
if(store(true)==="1"){var f=d.querySelector(".stamp .found");if(f)f.hidden=false}
})();
