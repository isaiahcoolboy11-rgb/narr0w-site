(function(){
  var URL="https://yqjjyzrpgegadykbhfnz.supabase.co";
  var KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlxamp5enJwZ2VnYWR5a2JoZm56Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzMzMjk3MzcsImV4cCI6MjA4ODkwNTczN30.dNIWi4UVudTXLKhWwBkz95xNSQwQHETN9HLDiuYwzV4";
  var headers={"apikey":KEY,"Authorization":"Bearer "+KEY,"Content-Type":"application/json"};
  var INVITE_BASE="https://narr0wapp.com/christmas/";
  var NAME_MAX=32;
  var CITY_MAX=32;

  // Flip to true only after the vote/wall migration is applied.
  var ENABLE_VOTE_WALL=false;

  // Swap labels or ids here. The proposed SQL allow-list must match.
  var NEXT_CHAPTERS=[
    {id:"john_1", label:"John 1"},
    {id:"psalm_23", label:"Psalm 23"},
    {id:"luke_15", label:"Luke 15"}
  ];
  var VOTE_REVEAL_AT=50;

  var reduced=false;
  try{reduced=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){}

  function rpc(name, body){
    return fetch(URL+"/rest/v1/rpc/"+name,{method:"POST",headers:headers,body:JSON.stringify(body||{})}).then(function(res){
      return res.json().then(function(data){
        if(!res.ok){
          var msg=(data&&(data.message||data.error_description||data.error))||"Something went wrong. Please try again.";
          throw new Error(msg);
        }
        return data;
      });
    });
  }

  function formatCount(data){
    data=data||{};
    var rooms=Number(data.rooms)||0;
    var readers=Number(data.readers)||0;
    var nCities=Array.isArray(data.cities)?data.cities.filter(Boolean).length:0;
    function part(n, one, many){return n+" "+(n===1?one:many)}
    return part(rooms,"room.","rooms.")+" "+part(readers,"reader.","readers.")+" "+part(nCities,"city.","cities.");
  }

  function setCount(data){
    var text=formatCount(data);
    var a=document.getElementById("count");
    var b=document.getElementById("count-after");
    if(a) a.textContent=text;
    if(b) b.textContent=text;
    renderVoteWall(data||{});
  }

  function loadCount(){
    return rpc("christmas_eve_count",{}).then(setCount).catch(function(){});
  }
  loadCount();
  setInterval(loadCount, 60000);

  var hero=document.getElementById("hero");
  var letter=document.getElementById("letter");
  var done=document.getElementById("done");
  var scene=document.getElementById("scene");
  var form=document.getElementById("paper");
  var input=document.getElementById("line");
  var ask=document.getElementById("ask");
  var written=document.getElementById("written");
  var note=document.getElementById("note");
  var err=document.getElementById("err");
  var goOn=document.getElementById("go-on");
  var thanks=document.getElementById("thanks");
  var detail=document.getElementById("detail");
  var back=document.getElementById("back");
  var inviteLead=document.getElementById("invite-lead");
  var invitePrompt=document.getElementById("invite-prompt");
  var inviteBlock=document.getElementById("invite-block");
  var nameAsk=document.getElementById("name-ask");
  var inviteName=document.getElementById("invite-name");
  var nameErr=document.getElementById("name-err");
  var cardWho=document.getElementById("card-who");
  var cardCity=document.getElementById("card-city");
  var cardRoom=document.getElementById("card-room");
  var cardQr=document.getElementById("card-qr");
  var shareBtn=document.getElementById("share-btn");
  var copyBtn=document.getElementById("copy-btn");
  var inviteFriends=document.getElementById("invite-friends");
  var choices=document.getElementById("choices");
  var wallOpt=document.getElementById("wall-opt");
  var onTheWall=document.getElementById("on-the-wall");
  var nextRead=document.getElementById("next-read");
  var nextHeading=document.getElementById("next-heading");
  var nextCopy=document.getElementById("next-copy");
  var picks=document.getElementById("picks");
  var tally=document.getElementById("tally");
  var tallyWait=document.getElementById("tally-wait");
  var firstNight=document.getElementById("first-night");
  var wallList=document.getElementById("wall-list");
  var whenEl=document.getElementById("when");
  var untilEl=document.getElementById("until");
  var reader=document.getElementById("reader");
  var readerSheet=reader && reader.querySelector(".reader-sheet");
  var readerClose=document.getElementById("reader-close");
  var readerRef=document.getElementById("reader-ref");
  var readerTitle=document.getElementById("reader-title");
  var readerBody=document.getElementById("reader-body");
  var lastPick=null;

  var PRIVACY='We only use your email for Christmas Eve and NARR0W updates. You can ask us to delete it at <a href="mailto:support@narr0wapp.com">support@narr0wapp.com</a>.';
  var REMIND_NOTE='This is an email reminder. Nothing is sent until we write you. '+PRIVACY;
  var VOTE_NOTE='In January, every room reads the chapter that wins.';
  var CHAPTER_IDS=NEXT_CHAPTERS.map(function(c){return c.id});

  var mode="host";
  var step=0;
  var answers={name:"",city:"",email:"",chapter:""};
  var inviteLink="";
  var roomNumber=null;
  var copyTimer=0;

  var voteStep={key:"chapter", ask:"What we read next.", type:"choice", note:VOTE_NOTE};
  var hostSteps=[
    {key:"name", ask:"Your name.", type:"text", auto:"name", max:80},
    {key:"city", ask:"Where you are.", type:"text", auto:"address-level2", max:80}
  ];
  if(ENABLE_VOTE_WALL) hostSteps.push(voteStep);
  hostSteps.push({key:"email", ask:"Your email.", type:"email", auto:"email", max:254, inputmode:"email", note:PRIVACY, wall:ENABLE_VOTE_WALL});
  var remindSteps=ENABLE_VOTE_WALL
    ? [voteStep, {key:"email", ask:"Your email.", type:"email", auto:"email", max:254, inputmode:"email", note:REMIND_NOTE}]
    : [{key:"email", ask:"Your email.", type:"email", auto:"email", max:254, inputmode:"email", note:REMIND_NOTE}];

  function steps(){return mode==="host"?hostSteps:remindSteps}

  function show(el){if(el) el.hidden=false}
  function hide(el){if(el) el.hidden=true}

  function cleanText(s, max){
    s=String(s==null?"":s);
    s=s.replace(/[\u0000-\u001F\u007F-\u009F]/g,"");
    s=s.replace(/[<>]/g,"");
    s=s.replace(/\s+/g," ").trim();
    if(max && s.length>max) s=s.slice(0,max).trim();
    return s;
  }

  function hasWord(s){
    try{return /[\p{L}\p{N}]/u.test(s)}catch(e){return /[A-Za-z0-9]/.test(s)}
  }

  function isSafeParam(s){
    if(s==null) return false;
    s=String(s);
    if(/[<>]/.test(s)) return false;
    if(/https?:|javascript:|data:|\/\//i.test(s)) return false;
    return true;
  }

  function firstNameOf(s){
    if(!isSafeParam(s)) return "";
    s=cleanText(s, 80);
    if(!s) return "";
    return cleanText(s.split(/\s+/)[0], NAME_MAX);
  }

  function chapterLabel(id){
    var i;
    for(i=0;i<NEXT_CHAPTERS.length;i++){
      if(NEXT_CHAPTERS[i].id===id) return NEXT_CHAPTERS[i].label;
    }
    return "";
  }

  function inviteUrl(name, city){
    var from=firstNameOf(name);
    var place=cleanText(city, CITY_MAX);
    if(!from || !hasWord(from)) return INVITE_BASE;
    var url=INVITE_BASE+"?from="+encodeURIComponent(from);
    if(place && hasWord(place)) url+="&city="+encodeURIComponent(place);
    return url;
  }

  function qrSvg(text){
    var Qr=window.qrcodegen && qrcodegen.QrCode;
    if(!Qr) return "";
    var qr=Qr.encodeText(text, Qr.Ecc.MEDIUM);
    var n=qr.size, quiet=2, parts=[], x, y;
    for(y=0;y<n;y++){
      for(x=0;x<n;x++){
        if(qr.getModule(x,y)) parts.push("M"+(x+quiet)+" "+(y+quiet)+"h1v1h-1z");
      }
    }
    var dim=n+quiet*2;
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+dim+' '+dim+'" shape-rendering="crispEdges" focusable="false"><rect width="100%" height="100%" fill="#efe4cf"/><path fill="#2b2118" d="'+parts.join("")+'"/></svg>';
  }

  function setRoomLabel(n){
    if(!cardRoom) return;
    if(ENABLE_VOTE_WALL && n && n>0){
      cardRoom.textContent="Room #"+n;
      cardRoom.hidden=false;
    } else {
      cardRoom.textContent="";
      cardRoom.hidden=true;
    }
  }

  function showShareCard(name, city){
    var from=firstNameOf(name);
    var place=cleanText(city, CITY_MAX);
    if(!from || !hasWord(from)) return;
    inviteLink=inviteUrl(from, place);
    cardWho.textContent=from;
    cardCity.textContent=place && hasWord(place)?place:"";
    setRoomLabel(roomNumber);
    cardQr.innerHTML=qrSvg(inviteLink);
    hide(invitePrompt);
    hide(nameAsk);
    show(inviteBlock);
    if(done) done.classList.add("has-card");
  }

  function applyInviteFromQuery(){
    var params;
    try{params=new URLSearchParams(window.location.search)}catch(e){return}
    var from=firstNameOf(params.get("from"));
    if(!from || !hasWord(from)) return;
    inviteLead.textContent="";
    inviteLead.appendChild(document.createTextNode(from+" invited you"));
    inviteLead.appendChild(document.createElement("br"));
    inviteLead.appendChild(document.createTextNode("to read "));
    var em=document.createElement("em");
    em.textContent="Luke 2";
    inviteLead.appendChild(em);
    inviteLead.appendChild(document.createElement("br"));
    var keep=document.createElement("span");
    keep.className="keep";
    keep.textContent="on Christmas\u00A0Eve.";
    inviteLead.appendChild(keep);
    inviteLead.hidden=false;
    document.body.classList.add("is-invited");
  }
  applyInviteFromQuery();

  function renderChoices(){
    if(!choices) return;
    choices.innerHTML="";
    NEXT_CHAPTERS.forEach(function(ch){
      var btn=document.createElement("button");
      btn.type="button";
      btn.textContent=ch.label;
      btn.setAttribute("aria-pressed", answers.chapter===ch.id ? "true" : "false");
      btn.addEventListener("click", function(){
        answers.chapter=ch.id;
        renderChoices();
        err.textContent="";
      });
      choices.appendChild(btn);
    });
  }

  function fillWhen(){
    var tz="";
    try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||""}catch(e){}
    if(whenEl) whenEl.textContent="8 PM your time.";
    if(!untilEl) return;
    var now=new Date();
    var target=new Date(2026,11,24,20,0,0,0);
    // target is Dec 24, 2026, 8 PM in the visitor's own zone (same source as tz above).
    void tz;
    var ms=target-now;
    var text="";
    if(ms>0){
      var sameDay=now.getFullYear()===2026 && now.getMonth()===11 && now.getDate()===24;
      var tomorrow=new Date(now.getFullYear(), now.getMonth(), now.getDate()+1);
      var isTomorrow=tomorrow.getFullYear()===2026 && tomorrow.getMonth()===11 && tomorrow.getDate()===24;
      if(sameDay) text="Tonight.";
      else if(isTomorrow) text="Tomorrow.";
      else {
        var days=Math.floor(ms/86400000);
        text=days+" "+(days===1?"day":"days")+" to go.";
      }
    }
    untilEl.textContent=text;
  }
  fillWhen();
  setInterval(fillWhen, 60000);

  function chapterData(id){
    var all=window.CHRISTMAS_CHAPTERS||{};
    return all[id]||null;
  }

  function buildPicks(){
    if(!picks || picks.childNodes.length) return;
    NEXT_CHAPTERS.forEach(function(meta){
      var ch=chapterData(meta.id)||{id:meta.id, ref:meta.label, title:meta.label, hook:""};
      var btn=document.createElement("button");
      btn.type="button";
      btn.className="pick";
      btn.setAttribute("data-id", ch.id);
      var ref=document.createElement("p");
      ref.className="ref";
      ref.textContent=ch.ref||meta.label;
      var title=document.createElement("p");
      title.className="title";
      title.textContent=ch.title||meta.label;
      var hook=document.createElement("p");
      hook.className="hook";
      hook.textContent=ch.hook||"";
      btn.appendChild(ref);
      btn.appendChild(title);
      if(ch.hook) btn.appendChild(hook);
      btn.addEventListener("click", function(){ openReader(ch.id, btn); });
      picks.appendChild(btn);
    });
  }

  function openReader(id, from){
    var ch=chapterData(id);
    if(!ch || !reader || !readerBody) return;
    lastPick=from||document.querySelector('.pick[data-id="'+id+'"]');
    readerRef.textContent=ch.ref||"";
    readerTitle.textContent=ch.title||"";
    readerBody.textContent="";
    (ch.verses||[]).forEach(function(v, i){
      if(v.k && i===0){
        var k=document.createElement("p");
        k.className="reader-kicker";
        k.textContent=v.k;
        readerBody.appendChild(k);
      }
      var p=document.createElement("p");
      p.className=v.t && v.t.indexOf("\n")>=0 ? "v poem" : "v";
      var n=document.createElement("span");
      n.className="n";
      n.textContent=String(v.n);
      p.appendChild(n);
      p.appendChild(document.createTextNode(v.t||""));
      readerBody.appendChild(p);
    });
    document.body.classList.add("is-reading");
    reader.hidden=false;
    if(readerSheet) readerSheet.scrollTop=0;
    if(readerClose) readerClose.focus();
  }

  function closeReader(){
    if(!reader || reader.hidden) return;
    reader.hidden=true;
    document.body.classList.remove("is-reading");
    if(lastPick) lastPick.focus();
  }

  buildPicks();

  function renderVoteWall(data){
    show(nextRead);
    buildPicks();
    if(ENABLE_VOTE_WALL){
      if(nextHeading) nextHeading.textContent="Vote on what we read next.";
      if(nextCopy) nextCopy.textContent="In January, every room reads the chapter that wins. Read any of them first.";
    } else {
      if(nextHeading) nextHeading.textContent="Read one now.";
      if(nextCopy) nextCopy.textContent="Three short chapters. Tap\u00A0one.";
      hide(tally); hide(tallyWait); hide(firstNight);
      return;
    }

    var votes=data.votes||{};
    var total=Number(votes.total)||0;
    var revealed=votes.revealed===true && total>=VOTE_REVEAL_AT;
    var counts=votes.counts||{};
    if(revealed){
      tally.innerHTML="";
      NEXT_CHAPTERS.forEach(function(ch){
        var n=Number(counts[ch.id])||0;
        var li=document.createElement("li");
        var name=document.createElement("span");
        name.textContent=ch.label;
        var bar=document.createElement("span");
        bar.className="bar";
        var fill=document.createElement("span");
        fill.style.width=(total?Math.round(n/total*100):0)+"%";
        bar.appendChild(fill);
        var num=document.createElement("span");
        num.textContent=String(n);
        li.appendChild(name);
        li.appendChild(bar);
        li.appendChild(num);
        tally.appendChild(li);
      });
      show(tally);
      hide(tallyWait);
    } else {
      hide(tally);
      tally.innerHTML="";
      show(tallyWait);
    }

    var wall=Array.isArray(data.wall)?data.wall:[];
    wallList.innerHTML="";
    var shown=0;
    wall.forEach(function(row){
      var first=firstNameOf(row && (row.first_name||row.name));
      var city=cleanText(row && row.city, CITY_MAX);
      if(!first || !hasWord(first)) return;
      var li=document.createElement("li");
      var line=first+"\u2019s room";
      if(city && hasWord(city)) line+=", "+city;
      li.textContent=line;
      wallList.appendChild(li);
      shown++;
    });
    if(shown) show(firstNight); else hide(firstNight);
  }

  function openLetter(nextMode){
    mode=nextMode;
    step=0;
    answers={name:"",city:"",email:"",chapter:""};
    roomNumber=null;
    if(onTheWall) onTheWall.checked=true;
    document.body.classList.add("is-writing");
    document.body.classList.remove("is-done","is-reading");
    if(reader) reader.hidden=true;
    hide(hero); show(letter); hide(done);
    scene.classList.remove("is-folding","is-sealed");
    show(form);
    written.innerHTML="";
    written.hidden=true;
    hide(inviteBlock); hide(invitePrompt); hide(nameAsk);
    if(done) done.classList.remove("has-card");
    renderStep();
    if(back) back.focus();
    setTimeout(function(){
      var s=steps()[step];
      if(s && s.type!=="choice") input.focus();
    }, 80);
  }

  function closeLetter(){
    if(step>0){
      step--;
      renderStep();
      var s=steps()[step];
      if(s && s.type!=="choice") input.focus();
      return;
    }
    document.body.classList.remove("is-writing","is-done");
    show(hero); hide(letter); hide(done);
    var start=mode==="remind"?document.getElementById("start-remind"):document.getElementById("start-host");
    if(start) start.focus();
  }

  function renderWritten(){
    written.innerHTML="";
    var lines=[];
    if(answers.name) lines.push(answers.name);
    if(answers.city) lines.push(answers.city);
    if(answers.chapter) lines.push(chapterLabel(answers.chapter));
    if(!lines.length){written.hidden=true; return}
    lines.forEach(function(t){var p=document.createElement("p"); p.textContent=t; written.appendChild(p)});
    written.hidden=false;
  }

  function renderStep(){
    var s=steps()[step];
    err.textContent="";
    ask.textContent=s.ask;
    var choosing=s.type==="choice";
    form.classList.toggle("is-choosing", choosing);
    if(choosing){
      hide(input);
      show(choices);
      renderChoices();
    } else {
      show(input);
      hide(choices);
      input.type=s.type==="number"?"text":s.type;
      input.autocomplete=s.auto||"off";
      input.inputMode=s.inputmode||(s.type==="email"?"email":"text");
      input.maxLength=s.max||80;
      input.value=answers[s.key]||"";
      input.setAttribute("aria-label", s.ask);
    }
    if(s.note){note.innerHTML=s.note; note.hidden=false} else {note.innerHTML=""; note.hidden=true}
    if(s.wall && ENABLE_VOTE_WALL) show(wallOpt); else hide(wallOpt);
    goOn.textContent = step===steps().length-1 ? "Send" : "Continue";
    renderWritten();
  }

  function validStep(){
    var s=steps()[step];
    if(s.key==="chapter"){
      if(CHAPTER_IDS.indexOf(answers.chapter)===-1) return "Please pick a chapter.";
      return "";
    }
    var v=(input.value||"").trim();
    if(s.key==="name"){
      if(!v) return "Please enter your name.";
    } else if(s.key==="city"){
      if(!v) return "Please enter your city.";
    } else if(s.key==="email"){
      if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) return "Please enter a valid email address.";
    }
    answers[s.key]=v;
    return "";
  }

  function submitAll(){
    if((form.elements.company&&form.elements.company.value)||false){
      finish(true);
      return Promise.resolve();
    }
    var payload;
    if(mode==="host"){
      payload={
        p_kind:"host",
        p_name:answers.name,
        p_city:answers.city,
        p_expected_people:1,
        p_email:answers.email,
        p_consent_updates:true
      };
    } else {
      payload={p_kind:"waitlist", p_email:answers.email, p_consent_updates:true};
    }
    if(ENABLE_VOTE_WALL){
      payload.p_next_chapter=answers.chapter;
      payload.p_on_the_wall=mode==="host" ? !!(onTheWall&&onTheWall.checked) : false;
    }
    goOn.disabled=true;
    return rpc("join_christmas_eve",payload).then(function(data){
      roomNumber=data&&data.room_n?Number(data.room_n):null;
      return loadCount();
    }).then(function(){
      playFinish();
    }).catch(function(e){
      goOn.disabled=false;
      err.textContent=e&&e.message?e.message:"Something went wrong. Please try again.";
    });
  }

  function playFinish(){
    if(reduced){finish(false); return}
    scene.classList.add("is-folding");
    setTimeout(function(){scene.classList.add("is-sealed")}, 520);
    setTimeout(function(){finish(false)}, 1600);
  }

  function finish(silent){
    document.body.classList.remove("is-writing");
    document.body.classList.add("is-done");
    hide(letter); hide(hero); show(done);
    goOn.disabled=false;
    hide(inviteBlock); hide(invitePrompt); hide(nameAsk);
    if(done) done.classList.remove("has-card");
    if(mode==="host"){
      thanks.textContent="We've got your circle down.";
      detail.textContent="";
      hide(detail);
      showShareCard(answers.name, answers.city);
    } else {
      thanks.textContent="We'll remind you before Christmas\u00A0Eve.";
      detail.textContent="An email reminder, when it's time.";
      show(detail);
      show(invitePrompt);
    }
    if(silent){thanks.textContent="You're in."; detail.textContent=""; hide(detail); hide(invitePrompt); hide(inviteBlock); hide(nameAsk)}
    thanks.focus();
  }

  function copyLink(){
    if(!inviteLink) return Promise.resolve();
    var ok=function(){
      copyBtn.textContent="Copied";
      clearTimeout(copyTimer);
      copyTimer=setTimeout(function(){copyBtn.textContent="Copy link"}, 1800);
    };
    if(navigator.clipboard&&navigator.clipboard.writeText){
      return navigator.clipboard.writeText(inviteLink).then(ok).catch(function(){fallbackCopy(); ok()});
    }
    fallbackCopy();
    ok();
    return Promise.resolve();
  }

  function fallbackCopy(){
    var ta=document.createElement("textarea");
    ta.value=inviteLink;
    ta.setAttribute("readonly","");
    ta.style.position="fixed";
    ta.style.left="-9999px";
    document.body.appendChild(ta);
    ta.select();
    try{document.execCommand("copy")}catch(e){}
    document.body.removeChild(ta);
  }

  function shareInvite(){
    var from=cardWho.textContent||"A friend";
    var text=from+" invited you to read Luke 2 on Christmas Eve.";
    if(navigator.share){
      navigator.share({title:"Christmas Eve · NARR0W", text:text, url:inviteLink}).catch(function(){});
      return;
    }
    copyLink();
  }

  document.getElementById("start-host").addEventListener("click", function(){openLetter("host")});
  document.getElementById("start-remind").addEventListener("click", function(){openLetter("remind")});
  back.addEventListener("click", closeLetter);

  form.addEventListener("submit", function(e){
    e.preventDefault();
    var msg=validStep();
    if(msg){err.textContent=msg; return}
    if(step<steps().length-1){
      step++;
      renderStep();
      var s=steps()[step];
      if(s && s.type!=="choice") input.focus();
      return;
    }
    submitAll();
  });

  inviteFriends.addEventListener("click", function(){
    hide(invitePrompt);
    show(nameAsk);
    setTimeout(function(){inviteName.focus()}, 40);
  });

  nameAsk.addEventListener("submit", function(e){
    e.preventDefault();
    var v=firstNameOf(inviteName.value);
    nameErr.textContent="";
    if(!v || !hasWord(v)){nameErr.textContent="Please enter your name."; return}
    answers.name=v;
    showShareCard(v, answers.city||"");
  });

  shareBtn.addEventListener("click", shareInvite);
  copyBtn.addEventListener("click", function(){copyLink()});

  if(readerClose) readerClose.addEventListener("click", closeReader);
  if(reader) reader.addEventListener("click", function(e){
    if(e.target===reader) closeReader();
  });
  document.addEventListener("keydown", function(e){
    if(e.key==="Escape") closeReader();
  });
})();
