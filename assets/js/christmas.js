(function(){
  var URL="https://yqjjyzrpgegadykbhfnz.supabase.co";
  var KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlxamp5enJwZ2VnYWR5a2JoZm56Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzMzMjk3MzcsImV4cCI6MjA4ODkwNTczN30.dNIWi4UVudTXLKhWwBkz95xNSQwQHETN9HLDiuYwzV4";
  var URL_=window.URL||window.webkitURL;
  var headers={"apikey":KEY,"Authorization":"Bearer "+KEY,"Content-Type":"application/json"};
  var INVITE_BASE="https://narr0wapp.com/christmas/";
  var NAME_MAX=32;
  var CITY_MAX=32;

  // Flip to true only after the vote/wall migration is applied.
  var ENABLE_VOTE_WALL=true;

  // Swap labels or ids here. The proposed SQL allow-list must match.
  var NEXT_CHAPTERS=[
    {id:"john_1", label:"John 1"},
    {id:"psalm_23", label:"Psalm 23"},
    {id:"luke_15", label:"Luke 15"}
  ];
  var VOTE_REVEAL_AT=50;

  // The pick is locked once it is saved. Kept in this browser so a reload still shows it.
  var PICK_KEY="narr0w.christmas.pick";
  // Text drawn on the invite card image. Change the time line here when the plan is final.
  var CARD_TIME_LINE="December 23 to 25. Read any time.";
  var CARD_BG="/assets/img/invite-card-bg.jpg";
  var CARD_FILE="narr0w-christmas-invite.png";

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
    var rooms=Number(data&&data.rooms)||0;
    if(rooms>=10) return rooms+" rooms so far. The goal is 1,000.";
    return "The goal is 1,000 rooms.";
  }

  function setCount(data){
    data=data||{};
    var rooms=Number(data.rooms)||0;
    var text=formatCount(data);
    var a=document.getElementById("count");
    var b=document.getElementById("count-after");
    if(a) a.textContent=text;
    if(b){
      if(rooms>=10){ b.textContent=text; b.hidden=false; }
      else { b.textContent=""; b.hidden=true; }
    }
    renderVoteWall(data);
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
  var ageNote=document.getElementById("age-note");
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
  var saveBtn=document.getElementById("save-btn");
  var sharePreview=document.getElementById("share-preview");
  var shareCardEl=document.getElementById("share-card");
  var inviteFriends=document.getElementById("invite-friends");
  var choices=document.getElementById("choices");
  var wallOpt=document.getElementById("wall-opt");
  var onTheWall=document.getElementById("on-the-wall");
  var nextRead=document.getElementById("next-read");
  var nextHeading=document.getElementById("next-heading");
  var nextSub=document.getElementById("next-sub");
  var nextCopy=document.getElementById("next-copy");
  var picks=document.getElementById("picks");
  var tally=document.getElementById("tally");
  var firstNight=document.getElementById("first-night");
  var wallList=document.getElementById("wall-list");
  var reader=document.getElementById("reader");
  var readerSheet=reader && reader.querySelector(".reader-sheet");
  var readerClose=document.getElementById("reader-close");
  var readerRef=document.getElementById("reader-ref");
  var readerTitle=document.getElementById("reader-title");
  var readerBody=document.getElementById("reader-body");
  var readerVote=document.getElementById("reader-vote");
  var readerPick=document.getElementById("reader-pick");
  var confirmVote=document.getElementById("confirm-vote");
  var confirmPicks=document.getElementById("confirm-picks");
  var voteErr=document.getElementById("vote-err");
  var lastPick=null;
  var readerChapter="";
  var lockedPick="";
  var pendingPick="";

  var PRIVACY='We\'ll only write about the 3 Days of Christmas and NARR0W. Want it deleted? Email <a href="mailto:support@narr0wapp.com">support@narr0wapp.com</a>.';
  var CHAPTER_IDS=NEXT_CHAPTERS.map(function(c){return c.id});

  var mode="host";
  var step=0;
  var answers={name:"",city:"",email:"",chapter:""};
  var inviteLink="";
  var roomNumber=null;
  var copyTimer=0;
  var saveTimer=0;

  var hostSteps=[
    {key:"name", ask:"Your name.", type:"text", auto:"name", max:80},
    {key:"city", ask:"Where you are.", type:"text", auto:"address-level2", max:80},
    {key:"email", ask:"Your email.", type:"email", auto:"email", max:254, inputmode:"email", note:PRIVACY, wall:ENABLE_VOTE_WALL}
  ];
  var remindSteps=[
    {key:"email", ask:"Your email.", type:"email", auto:"email", max:254, inputmode:"email", note:PRIVACY}
  ];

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

  // ---- Invite card image (drawn in the browser, so the name and QR are real) ----------------
  var cardBlob=null, cardFile=null, cardUrl="", cardJob=0, cardPromise=null;

  function fontsReady(){
    if(!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.all([
      document.fonts.load('italic 400 66px "Cormorant Garamond"'),
      document.fonts.load('500 22px Inter')
    ]).catch(function(){});
  }

  function loadImg(src){
    return new Promise(function(res, rej){
      var i=new Image();
      i.onload=function(){res(i)};
      i.onerror=function(){rej(new Error("img"))};
      i.src=src;
    });
  }

  // Letter-spaced, centered. Safari has no ctx.letterSpacing everywhere, so draw per character.
  function trackText(ctx, text, cx, y, sp){
    var chars=text.split(""), ws=chars.map(function(c){return ctx.measureText(c).width});
    var total=ws.reduce(function(a,b){return a+b},0)+sp*(chars.length-1);
    var x=cx-total/2, i;
    ctx.textAlign="left";
    for(i=0;i<chars.length;i++){ ctx.fillText(chars[i], x, y); x+=ws[i]+sp; }
    ctx.textAlign="center";
  }

  function fitSize(ctx, text, maxW, start, min, tpl){
    var n=start;
    while(n>min){
      ctx.font=tpl.replace("{n}", n);
      if(ctx.measureText(text).width<=maxW) break;
      n-=2;
    }
    ctx.font=tpl.replace("{n}", n);
    return n;
  }

  function drawQr(ctx, text, x, y, size){
    var Qr=window.qrcodegen && qrcodegen.QrCode;
    if(!Qr) return;
    var qr=Qr.encodeText(text, Qr.Ecc.MEDIUM);
    var n=qr.size, quiet=2, dim=n+quiet*2, m=size/dim, i, j;
    ctx.fillStyle="#efe4cf";
    ctx.fillRect(x, y, size, size);
    ctx.fillStyle="#2b2118";
    for(j=0;j<n;j++){
      for(i=0;i<n;i++){
        if(qr.getModule(i,j)) ctx.fillRect(Math.round(x+(i+quiet)*m), Math.round(y+(j+quiet)*m), Math.ceil(m), Math.ceil(m));
      }
    }
  }

  function drawCard(from, place, link, room){
    return Promise.all([loadImg(CARD_BG), fontsReady()]).then(function(r){
      var W=1080, H=1350, c=document.createElement("canvas");
      c.width=W; c.height=H;
      var ctx=c.getContext("2d");
      var serif='"Cormorant Garamond",Georgia,"Times New Roman",serif';
      var sans='Inter,"Helvetica Neue",Helvetica,Arial,sans-serif';
      var CREAM="#efe4cf", GOLD="#d9be86";
      ctx.drawImage(r[0], 0, 0, W, H);
      ctx.textAlign="center";
      ctx.textBaseline="alphabetic";

      if(room){
        ctx.fillStyle="rgba(217,190,134,.9)";
        ctx.font="500 22px "+sans;
        trackText(ctx, "ROOM #"+room, W/2, 212, 5);
      }

      var tpl="italic 400 {n}px "+serif;
      var l1=from+" invited you";
      var size=Math.min(fitSize(ctx, l1, 900, 84, 40, tpl), fitSize(ctx, "to the 3 Days of Christmas.", 900, 84, 40, tpl));
      var gap=Math.round(size*1.06);
      var y=852;
      ctx.fillStyle=CREAM;
      ctx.fillText(l1, W/2, y);
      // "to the 3 Days of Christmas." with the event name in gold
      ctx.font=tpl.replace("{n}", size);
      var a="to the ", b="3 Days of Christmas.";
      var wa=ctx.measureText(a).width, wb=ctx.measureText(b).width;
      var x0=W/2-(wa+wb)/2;
      ctx.textAlign="left";
      y+=gap;
      ctx.fillStyle=CREAM; ctx.fillText(a, x0, y);
      ctx.fillStyle=GOLD; ctx.fillText(b, x0+wa, y);
      ctx.textAlign="center";

      y+=54;
      if(place){
        ctx.fillStyle="rgba(239,228,207,.62)";
        ctx.font="500 21px "+sans;
        trackText(ctx, place.toUpperCase(), W/2, y, 5);
        y+=50;
      }
      ctx.fillStyle="rgba(217,190,134,.95)";
      ctx.font="italic 400 36px "+serif;
      ctx.fillText(CARD_TIME_LINE, W/2, y);

      var q=164, qy=Math.max(y+34, 1090);
      drawQr(ctx, link, (W-q)/2, qy, q);
      return c;
    });
  }

  function canvasBlob(c){
    return new Promise(function(res){
      if(c.toBlob) c.toBlob(function(b){res(b)}, "image/png");
      else res(null);
    });
  }

  function prepareCardImage(from, place){
    var job=++cardJob;
    cardBlob=null; cardFile=null;
    if(cardUrl){ try{URL_.revokeObjectURL(cardUrl)}catch(e){} cardUrl=""; }
    hide(sharePreview);
    hide(shareCardEl);
    cardPromise=drawCard(from, place, inviteLink, ENABLE_VOTE_WALL && roomNumber>0 ? roomNumber : 0).then(canvasBlob).then(function(blob){
      if(job!==cardJob) return;
      if(!blob) throw new Error("blob");
      cardBlob=blob;
      try{ cardFile=new File([blob], CARD_FILE, {type:"image/png"}); }catch(e){ cardFile=null; }
      cardUrl=URL_.createObjectURL(blob);
      if(sharePreview){
        sharePreview.src=cardUrl;
        sharePreview.alt=from+" invited you to the 3 Days of Christmas, December 23 to 25.";
        show(sharePreview);
      }
      hide(shareCardEl);
    }).catch(function(){
      // Canvas or the image failed: the dark HTML card stays on screen as the fallback.
      if(job!==cardJob) return;
      show(shareCardEl);
    });
    return cardPromise;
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
    prepareCardImage(from, place);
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
    inviteLead.appendChild(document.createTextNode("to the "));
    var em=document.createElement("em");
    em.textContent="3 Days of Christmas.";
    inviteLead.appendChild(em);
    inviteLead.hidden=false;
    document.body.classList.add("is-invited");
  }
  applyInviteFromQuery();

  function canVote(){
    return ENABLE_VOTE_WALL && !!(answers.email) && document.body.classList.contains("is-done");
  }

  function joinPayload(){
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
    payload.p_next_chapter=answers.chapter||null;
    payload.p_on_the_wall=mode==="host" ? !!(onTheWall&&onTheWall.checked) : false;
    return payload;
  }

  // ---- The pick is final -------------------------------------------------------------
  function validChapter(id){return typeof id==="string" && CHAPTER_IDS.indexOf(id)!==-1}

  function readSavedPick(){
    try{
      var raw=window.localStorage.getItem(PICK_KEY);
      if(!raw) return "";
      var v=JSON.parse(raw);
      return v && validChapter(v.id) ? v.id : "";
    }catch(e){ return ""; }
  }

  function lockPick(id){
    if(!validChapter(id)) return;
    lockedPick=id;
    pendingPick="";
    answers.chapter=id;
    try{ window.localStorage.setItem(PICK_KEY, JSON.stringify({id:id})); }catch(e){}
    applyVoteLock();
    if(reader && !reader.hidden) closeReader();
  }

  // Once there is a pick (saved or being saved), only that card is left and it has no button.
  function applyVoteLock(){
    var id=lockedPick||pendingPick;
    var label=id?chapterLabel(id):"";
    [picks, confirmPicks].forEach(function(c){
      if(!c) return;
      c.classList.toggle("is-locked", !!id);
      var cards=c.querySelectorAll(".pick"), i, card, mine, vb, tag;
      for(i=0;i<cards.length;i++){
        card=cards[i];
        mine=card.getAttribute("data-id")===id;
        card.hidden=!!id && !mine;
        card.classList.toggle("is-picked", !!id && mine);
        vb=card.querySelector(".pick-vote");
        if(vb){
          vb.hidden=!!id;
          vb.disabled=!!id;
        }
        tag=card.querySelector(".pick-lock");
        if(id && mine){
          if(!tag){ tag=document.createElement("p"); tag.className="pick-lock"; card.appendChild(tag); }
          tag.textContent=lockedPick ? "Your pick. It\u2019s locked in." : "Saving your pick.";
        } else if(tag){
          card.removeChild(tag);
        }
      }
    });
    var ch=document.getElementById("confirm-vote-heading");
    if(ch) ch.textContent=id ? "You picked "+label.replace(/ /g,"\u00A0")+"." : "One more thing: what should we read in January?";
    if(ENABLE_VOTE_WALL && nextHeading) nextHeading.textContent=id ? "You picked "+label.replace(/ /g,"\u00A0")+"." : "What should we read in January?";
    if(nextSub) nextSub.textContent=id ? "Your pick is locked." : "Tap one to read it. Then pick.";
    if(readerVote){
      if(id) hide(readerVote);
      else if(canVote() && reader && !reader.hidden) show(readerVote);
    }
  }

  function markVoteCards(){ applyVoteLock(); }

  function castVote(id){
    if(!canVote()) return;
    if(!validChapter(id)) return;
    if(lockedPick || pendingPick) return;
    pendingPick=id;
    answers.chapter=id;
    if(voteErr) voteErr.textContent="";
    applyVoteLock();
    rpc("join_christmas_eve", joinPayload()).then(function(data){
      lockPick(validChapter(data&&data.next_chapter) ? data.next_chapter : id);
      return loadCount();
    }).catch(function(e){
      if(lockedPick) return;
      pendingPick="";
      answers.chapter="";
      applyVoteLock();
      if(voteErr) voteErr.textContent=e&&e.message?e.message:"Something went wrong. Please try again.";
    });
  }

  function chapterData(id){
    var all=window.CHRISTMAS_CHAPTERS||{};
    return all[id]||null;
  }

  function fillPickCard(container, votable){
    if(!container) return;
    container.innerHTML="";
    NEXT_CHAPTERS.forEach(function(meta){
      var ch=chapterData(meta.id)||{id:meta.id, ref:meta.label, title:meta.label, hook:""};
      var card=document.createElement("div");
      card.className="pick";
      card.setAttribute("data-id", ch.id);
      var open=document.createElement("button");
      open.type="button";
      open.className="pick-open";
      var ref=document.createElement("p");
      ref.className="ref";
      ref.textContent=ch.ref||meta.label;
      var title=document.createElement("p");
      title.className="title";
      title.textContent=ch.title||meta.label;
      var hook=document.createElement("p");
      hook.className="hook";
      hook.textContent=ch.hook||"";
      open.appendChild(ref);
      open.appendChild(title);
      if(ch.hook) open.appendChild(hook);
      open.addEventListener("click", function(){ openReader(ch.id, open); });
      card.appendChild(open);
      if(votable){
        var voteBtn=document.createElement("button");
        voteBtn.type="button";
        voteBtn.className="pick-vote";
        voteBtn.setAttribute("data-id", ch.id);
        voteBtn.textContent="Pick";
        voteBtn.addEventListener("click", function(e){
          e.preventDefault();
          e.stopPropagation();
          castVote(ch.id);
        });
        card.appendChild(voteBtn);
      }
      container.appendChild(card);
    });
    applyVoteLock();
  }

  function buildPicks(){
    if(!picks || picks.childNodes.length) return;
    fillPickCard(picks, false);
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
    readerChapter=id;
    if(readerVote){
      if(canVote() && !lockedPick && !pendingPick) show(readerVote);
      else hide(readerVote);
    }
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

  lockedPick=readSavedPick();
  buildPicks();

  function renderVoteWall(data){
    show(nextRead);
    buildPicks();
    if(ENABLE_VOTE_WALL){
      if(nextHeading) nextHeading.textContent="What should we read in January?";
      if(nextCopy) nextCopy.textContent="In January, every room reads the chapter that wins.";
    } else {
      hide(nextRead); hide(tally); hide(firstNight);
      return;
    }

    // If the server ever sends this browser's own stored pick, it wins.
    if(!lockedPick && validChapter(data.next_chapter)) lockPick(data.next_chapter);
    applyVoteLock();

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
     
    } else {
      hide(tally);
      tally.innerHTML="";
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
    answers={name:"",city:"",email:"",chapter:lockedPick||""};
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
    hide(inviteBlock); hide(invitePrompt); hide(nameAsk); hide(confirmVote);
    if(done) done.classList.remove("has-card");
    if(voteErr) voteErr.textContent="";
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
    if(ageNote){
      if(s.key==="email" && mode==="host"){
        ageNote.textContent="You must be 13 or older to host.";
        show(ageNote);
      } else {
        hide(ageNote);
      }
    }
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
    goOn.disabled=true;
    return rpc("join_christmas_eve",joinPayload()).then(function(data){
      roomNumber=data&&data.room_n?Number(data.room_n):null;
      if(validChapter(data&&data.next_chapter)) lockPick(data.next_chapter);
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
    hide(inviteBlock); hide(invitePrompt); hide(nameAsk); hide(confirmVote);
    if(done) done.classList.remove("has-card");
    if(mode==="host"){
      thanks.textContent="We've got your circle down.";
      detail.textContent="";
      hide(detail);
      showShareCard(answers.name, answers.city);
    } else {
      thanks.textContent="We'll write you before December\u00A023.";
      detail.textContent="";
      hide(detail);
      show(invitePrompt);
    }
    if(ENABLE_VOTE_WALL && !silent){
      fillPickCard(confirmPicks, true);
      show(confirmVote);
    }
    if(silent){thanks.textContent="You're in."; detail.textContent=""; hide(detail); hide(invitePrompt); hide(inviteBlock); hide(nameAsk); hide(confirmVote)}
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
    var text=from+" invited you to the 3 Days of Christmas, December 23 to 25.";
    var title="3 Days of Christmas \u00B7 NARR0W";
    if(!navigator.share){ copyLink(); return; }
    var go=function(){
      var file=cardFile;
      var data;
      if(file && navigator.canShare && navigator.canShare({files:[file]})){
        // The link rides in the text so every app that takes an image and a message keeps it.
        data={files:[file], title:title, text:text+" "+inviteLink};
      } else {
        data={title:title, text:text, url:inviteLink};
      }
      navigator.share(data).catch(function(e){
        if(e && e.name==="AbortError") return;
        copyLink();
      });
    };
    if(!cardFile && cardPromise) cardPromise.then(go, go); else go();
  }

  function saveImage(){
    var done=function(){
      saveBtn.textContent="Saved";
      clearTimeout(saveTimer);
      saveTimer=setTimeout(function(){saveBtn.textContent="Save image"}, 1800);
    };
    var go=function(){
      var a=document.createElement("a");
      if(cardBlob && cardUrl){
        a.href=cardUrl;
      } else {
        a.href="/assets/img/christmas-og.png";
      }
      a.download=CARD_FILE;
      a.rel="noopener";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      done();
    };
    if(!cardBlob && cardPromise) cardPromise.then(go, go); else go();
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
  if(saveBtn) saveBtn.addEventListener("click", saveImage);

  if(readerClose) readerClose.addEventListener("click", closeReader);
  if(readerPick) readerPick.addEventListener("click", function(){
    if(!readerChapter) return;
    castVote(readerChapter);
    closeReader();
  });
  if(reader) reader.addEventListener("click", function(e){
    if(e.target===reader) closeReader();
  });
  document.addEventListener("keydown", function(e){
    if(e.key==="Escape") closeReader();
  });
})();
