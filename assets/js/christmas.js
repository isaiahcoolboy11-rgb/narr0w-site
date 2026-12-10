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
  var CARD_BG="/assets/img/card-bg.jpg?v=1";
  var CARD_FILE="narr0w-christmas-invite.png";
  var STORY_BG="/assets/img/story-bg.jpg?v=1";
  var STORY_FILE="narr0w-3-days-of-christmas.png";
  // Where the QR and the room line sit on the painted backgrounds (matches the art build script).
  var FOOT={
    card:{qrX:318, qrY:1172, qrBox:108, textX:452, hostY:1266},
    story:{qrX:318, qrY:1540, qrBox:108, textX:452, hostY:1634}
  };

  // Rooms (join a friend, the circle, short links) switch on by themselves once the
  // christmas_room RPC exists. Before that, the page works exactly as it did.
  var ROOM_CAP=5;
  var ME_KEY="narr0w.christmas.me";
  var CODE_RE=/^[A-Za-z0-9]{10}$/;
  var pageStart=Date.now();

  var reduced=false;
  try{reduced=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){}

  // ---- What the room page says, by the Eastern clock ----------------------------------------
  //   before : until Dec 21, 9 AM ET. No App Store button (an early download would use up the free week).
  //   get    : Dec 21, 9 AM ET (when the download email goes out) until Dec 23. The App Store button.
  //   reading: Dec 23 to Dec 25, 10 PM ET. "Today: Luke 1", the count line, the host's note, the button.
  //   after  : later.
  var APP_URL="https://apps.apple.com/us/app/narr0w/id6761238293";
  var MERGE_T=Date.parse("2026-12-22T18:00:00-05:00");  // solo and short rooms are merged then
  var DAY_T={get:Date.parse("2026-12-21T09:00:00-05:00"), read:Date.parse("2026-12-23T00:00:00-05:00"), end:Date.parse("2026-12-25T22:00:00-05:00")};
  var DAY_CH={"2026-12-23":"Luke 1","2026-12-24":"Matthew 1","2026-12-25":"Luke 2"};
  var COUNT_SHOW_AT=50;
  var WALL_MIN_ROOMS=5;
  function nowMs(){ var t=Number(window.__XMAS_NOW); return t>0 ? t : Date.now(); }
  function dayStage(ms){ return ms>=DAY_T.end ? "after" : ms>=DAY_T.read ? "reading" : ms>=DAY_T.get ? "get" : "before"; }
  function etDate(ms){
    try{ return new Intl.DateTimeFormat("en-CA",{timeZone:"America/New_York",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date(ms)); }
    catch(e){ return new Date(ms-5*3600000).toISOString().slice(0,10); }
  }
  function chapterToday(ms){ return DAY_CH[etDate(ms)]||""; }
  function todayCountLine(people, rooms, chapter){
    if(!(people>=COUNT_SHOW_AT)) return "Rooms all over are reading today.";
    return people+" people in "+(rooms===1?"1 room":rooms+" rooms")+" signed up to read "+chapter+" today.";
  }
  var lastCount={};

  function rpcSend(name, body){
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

  // ---- Tracked links: narr0wapp.com/christmas?s=tt3 ------------------------------------------
  // The code is kept for the visit (sessionStorage) and the browser (localStorage), sent with a host signup or a
  // room join once the database accepts it (probe below), and carried on invite links as f-<code> so a friend who
  // arrives from a host's link shows up as second-generation spread. Nothing here can block a signup.
  var ENABLE_SOURCE_TRACKING=true;
  var SRC_KEY="narr0w.christmas.src";
  var SRC_RE=/^[a-z0-9][a-z0-9_-]{0,23}$/;
  var SRC_RPCS=["join_christmas_eve","join_christmas_room"];
  function cleanSource(v){
    v=String(v==null?"":v).trim().toLowerCase();
    return SRC_RE.test(v) ? v : "";
  }
  function storeSource(v){
    try{ window.sessionStorage.setItem(SRC_KEY, v); }catch(e){}
    try{ window.localStorage.setItem(SRC_KEY, v); }catch(e){}
  }
  var sourceCode=(function(){
    if(!ENABLE_SOURCE_TRACKING) return "";
    var fromUrl="";
    try{ fromUrl=cleanSource(new URLSearchParams(window.location.search).get("s")); }catch(e){}
    if(fromUrl){ storeSource(fromUrl); return fromUrl; }
    var saved="";
    try{ saved=cleanSource(window.sessionStorage.getItem(SRC_KEY)); }catch(e){}
    if(!saved){ try{ saved=cleanSource(window.localStorage.getItem(SRC_KEY)); }catch(e){} }
    if(saved) storeSource(saved);
    return saved;
  })();
  // Turns on only after migration 05 is applied (christmas_source_ready exists). Until then nothing is sent.
  var sourceReady=false;
  var sourceProbe=sourceCode
    ? fetch(URL+"/rest/v1/rpc/christmas_source_ready",{method:"POST",headers:headers,body:"{}"})
        .then(function(res){ sourceReady=res.ok; return sourceReady; })
        .catch(function(){ sourceReady=false; return false; })
    : Promise.resolve(false);
  var SRC_MISSING=/could not find the function|could not choose the best candidate/i;

  function rpc(name, body){
    body=body||{};
    var wantsSource=!!sourceCode && SRC_RPCS.indexOf(name)>=0;
    if(!wantsSource) return rpcSend(name, body);
    return sourceProbe.then(function(){
      if(!sourceReady) return rpcSend(name, body);
      body.p_source=sourceCode;
      return rpcSend(name, body).catch(function(e){
        // The database doesn't take p_source after all: send it again without, so the signup still goes through.
        if(SRC_MISSING.test(e&&e.message||"")){
          sourceReady=false;
          delete body.p_source;
          return rpcSend(name, body);
        }
        throw e;
      });
    });
  }

  var roomsLive=false;
  var roomsProbe=fetch(URL+"/rest/v1/rpc/christmas_room",{method:"POST",headers:headers,body:JSON.stringify({p_code:"0000000000"})})
    .then(function(res){ roomsLive=res.ok; return roomsLive; })
    .catch(function(){ roomsLive=false; return false; });

  function loadRoom(code){
    if(!CODE_RE.test(code||"")) return Promise.resolve(null);
    return rpc("christmas_room",{p_code:code}).then(function(r){ return r && r.ok ? r : null; }).catch(function(){ return null; });
  }

  // ---- This browser's own signup ------------------------------------------------------
  function readMe(){
    try{
      var v=JSON.parse(window.localStorage.getItem(ME_KEY)||"null");
      if(!v || (v.role!=="host" && v.role!=="guest")) return null;
      return v;
    }catch(e){ return null; }
  }
  function saveMe(v){
    try{ window.localStorage.setItem(ME_KEY, JSON.stringify(v)); }catch(e){}
  }
  function forgetMe(){
    try{ window.localStorage.removeItem(ME_KEY); window.localStorage.removeItem(PICK_KEY); }catch(e){}
  }

  function formatCount(data){
    var rooms=Number(data&&data.rooms)||0;
    if(rooms>=10) return rooms+" rooms so far. The goal is 1,000.";
    return "The goal is 1,000 rooms.";
  }

  function setCount(data){
    data=data||{};
    lastCount=data;
    renderDays();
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
  var cardShareBtn=document.getElementById("card-share");
  var cardHint=document.getElementById("card-hint");
  var cardFrame=document.getElementById("card-frame");
  var cardMail=document.getElementById("card-mail");
  var cardMailBtn=document.getElementById("card-mail-btn");
  var cardMailNote=document.getElementById("card-mail-note");
  var sheet=document.getElementById("sheet");
  var sheetBack=document.getElementById("sheet-back");
  var sheetPanel=sheet && sheet.querySelector(".sheet-panel");
  var promptList=document.getElementById("prompts");
  var ownMsg=document.getElementById("own-msg");
  var msgPreview=document.getElementById("msg-preview");
  var sheetSend=document.getElementById("sheet-send");
  var sheetClose=document.getElementById("sheet-close");
  var stepNo=document.getElementById("step-no");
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
  var startHost=document.getElementById("start-host");
  var startJoin=document.getElementById("start-join");
  var startRemind=document.getElementById("start-remind");
  var roomNote=document.getElementById("room-note");
  var circle=document.getElementById("circle");
  var circleRoom=document.getElementById("circle-room");
  var circleSeats=document.getElementById("circle-seats");
  var circleCount=document.getElementById("circle-count");
  var notYou=document.getElementById("not-you");
  var storyBtn=document.getElementById("story-btn");
  var roomDay=document.getElementById("room-day");
  var roomView=document.getElementById("room-view");
  var rvRoom=document.getElementById("rv-room");
  var rvMembers=document.getElementById("rv-members");
  var rvCount=document.getElementById("rv-count");
  var rvDay=document.getElementById("rv-day");
  var howSec=document.getElementById("how");
  var noteBox=document.getElementById("note-box");
  var noteInput=document.getElementById("note-input");
  var noteSave=document.getElementById("note-save");
  var noteStatus=document.getElementById("note-status");
  var soloBox=document.getElementById("solo-box");
  var soloCheck=document.getElementById("solo-check");
  var soloStatus=document.getElementById("solo-status");
  var roomCount=0;       // people in this person's room, from the last load
  var roomMoved=false;   // true once this person's old room was merged into another
  var soloLoadedFor="";  // the room code the checkbox was last read for
  var stepSub=document.getElementById("step-sub");
  var iphoneLine=document.getElementById("iphone-line");
  var roomNoteText="";   // the host's note for the room on screen
  var viewRoom=null;     // a room shown read-only from a ?r= link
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
  var roomCode="";      // this person's room code (rooms live only)
  var roomHost="";      // first name of the room's host
  var roomFull=false;
  var arrivalCode="";   // ?r= from an invite link
  var arrivalRoom=null; // that room, once loaded
  var joinStatus="";
  var remembered=false;
  var copyTimer=0;
  var saveTimer=0;

  var hostSteps=[
    {key:"name", ask:"Your name.", type:"text", auto:"name", max:80, sub:"Start a room, invite up to 4 friends. We email you the details."},
    {key:"city", ask:"Where you are.", type:"text", auto:"address-level2", max:80},
    {key:"email", ask:"Your email.", type:"email", auto:"email", max:254, inputmode:"email", note:PRIVACY, wall:ENABLE_VOTE_WALL}
  ];
  var joinSteps=[
    {key:"name", ask:"Your first name.", type:"text", auto:"given-name", max:32},
    {key:"city", ask:"Your city. Optional.", type:"text", auto:"address-level2", max:80, optional:true},
    {key:"email", ask:"Your email.", type:"email", auto:"email", max:254, inputmode:"email", note:PRIVACY}
  ];
  var remindSteps=[
    {key:"email", ask:"Your email.", type:"email", auto:"email", max:254, inputmode:"email", note:PRIVACY}
  ];

  function steps(){return mode==="host"?hostSteps:(mode==="join"?joinSteps:remindSteps)}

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

  // Show names with a capital first letter ("isaiah" -> "Isaiah"). Display only; nothing stored changes.
  function disp(s){
    s=String(s==null?"":s);
    try{ return s.replace(/(^|[\s\-'\u2019])(\p{L})/gu, function(m,a,b){ return a+b.toLocaleUpperCase(); }); }
    catch(e){ return s.charAt(0).toUpperCase()+s.slice(1); }
  }

  // Message prompts for the invite sheet. Each one ends with the link when it is sent.
  var PROMPTS=[
    "will you read the christmas story with me dec 23 to 25? one chapter a day",
    "i saved you a seat in my room",
    "need 4 people who won't flake on me this christmas. you in?",
    "no pressure. just luke 1, matthew 1 and luke 2 with a few of us",
    "doing something for christmas and i want you in it",
    "it takes five minutes a day for three days. i'll be reading too"
  ];

  // Common typos in the part after the @.
  var DOMAIN_FIX={"gmial.com":"gmail.com","gmai.com":"gmail.com","gmail.co":"gmail.com","gmail.con":"gmail.com","gmsil.com":"gmail.com","gmsil.con":"gmail.com",
    "gmaill.com":"gmail.com","gnail.com":"gmail.com","gamil.com":"gmail.com","gmail.cmo":"gmail.com","gmail.om":"gmail.com","hotmial.com":"hotmail.com",
    "hotmail.con":"hotmail.com","yaho.com":"yahoo.com","yahoo.con":"yahoo.com","yahoo.co":"yahoo.com","outlok.com":"outlook.com","outlook.con":"outlook.com",
    "icloud.con":"icloud.com","iclod.com":"icloud.com","icloud.co":"icloud.com"};
  function suggestEmail(v){
    var i=v.lastIndexOf("@");
    if(i<1) return "";
    var dom=v.slice(i+1).toLowerCase(), fix=DOMAIN_FIX[dom];
    if(!fix && /\.con$/.test(dom)) fix=dom.replace(/\.con$/,".com");
    return fix ? v.slice(0,i+1)+fix : "";
  }

  function chapterLabel(id){
    var i;
    for(i=0;i<NEXT_CHAPTERS.length;i++){
      if(NEXT_CHAPTERS[i].id===id) return NEXT_CHAPTERS[i].label;
    }
    return "";
  }

  // A friend who opens an invite link gets s=f-<root code>, so their join counts as second-generation spread.
  function inviteSource(){
    if(!sourceCode) return "";
    var root=sourceCode.replace(/^f-/,"");
    return cleanSource("f-"+root);
  }

  function inviteUrl(name, city){
    var url=inviteUrlBase(name, city), src=inviteSource();
    if(!src) return url;
    return url+(url.indexOf("?")>=0 ? "&" : "?")+"s="+src;
  }

  function inviteUrlBase(name, city){
    var from=firstNameOf(name);
    var place=cleanText(city, CITY_MAX);
    if(!from || !hasWord(from)) return roomsLive && CODE_RE.test(roomCode) ? INVITE_BASE+"?r="+roomCode : INVITE_BASE;
    var url=INVITE_BASE+"?from="+encodeURIComponent(disp(from));
    if(roomsLive && CODE_RE.test(roomCode)) return url+"&r="+roomCode;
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
    ctx.fillStyle="#1a140d";
    for(j=0;j<n;j++){
      for(i=0;i<n;i++){
        if(qr.getModule(i,j)) ctx.fillRect(Math.round(x+(i+quiet)*m), Math.round(y+(j+quiet)*m), Math.ceil(m), Math.ceil(m));
      }
    }
  }

  // Small tracked caps, left aligned (Safari has no ctx.letterSpacing everywhere).
  function trackLeft(ctx, text, x, y, sp){
    var i, w;
    ctx.textAlign="left";
    for(i=0;i<text.length;i++){ ctx.fillText(text[i], x, y); w=ctx.measureText(text[i]).width; x+=w+sp; }
  }
  function trackWidth(ctx, text, sp){
    var i, t=0;
    for(i=0;i<text.length;i++) t+=ctx.measureText(text[i]).width;
    return t+sp*Math.max(0, text.length-1);
  }

  // The room line under the link: "ISAIAH'S ROOM · NO. 4", or "INVITED BY MAYA" with no room.
  function detailLine(from){
    var host=disp(roomHost||from);
    if(roomNumber>0 && host) return (host+"\u2019s room \u00B7 No. "+roomNumber).toUpperCase();
    if(from) return ("Invited by "+disp(from)).toUpperCase();
    return "";
  }

  // The title, star, painting, NARR0W and the short address are painted into the background.
  // Only the QR and the room line are drawn here.
  function drawPainted(bg, W, H, f, link, detail){
    return Promise.all([loadImg(bg), fontsReady()]).then(function(r){
      var c=document.createElement("canvas");
      c.width=W; c.height=H;
      var ctx=c.getContext("2d");
      var sans='Inter,"Helvetica Neue",Helvetica,Arial,sans-serif';
      ctx.drawImage(r[0], 0, 0, W, H);
      drawQr(ctx, link, f.qrX+7, f.qrY+7, f.qrBox-14);
      if(detail){
        var n=15, sp;
        do{ ctx.font="500 "+n+"px "+sans; sp=n*0.28; if(trackWidth(ctx, detail, sp)<=W-f.textX-60) break; n--; }while(n>10);
        ctx.fillStyle="rgba(217,190,134,.9)";
        ctx.textBaseline="alphabetic";
        trackLeft(ctx, detail, f.textX, f.hostY-3, sp);
      }
      return c;
    });
  }
  function drawCard(link, detail){ return drawPainted(CARD_BG, 1080, 1350, FOOT.card, link, detail); }
  function drawStory(link, detail){ return drawPainted(STORY_BG, 1080, 1920, FOOT.story, link, detail); }

  function canvasBlob(c){
    return new Promise(function(res){
      if(c.toBlob) c.toBlob(function(b){res(b)}, "image/png");
      else res(null);
    });
  }

  var storyBlob=null, storyFile=null, storyUrl="", storyPromise=null;

  function toFile(blob, name){
    try{ return new File([blob], name, {type:"image/png"}); }catch(e){ return null; }
  }

  function prepareCardImage(from){
    var job=++cardJob;
    var detail=detailLine(from);
    cardBlob=null; cardFile=null; storyBlob=null; storyFile=null;
    if(cardUrl){ try{URL_.revokeObjectURL(cardUrl)}catch(e){} cardUrl=""; }
    if(storyUrl){ try{URL_.revokeObjectURL(storyUrl)}catch(e){} storyUrl=""; }
    hide(sharePreview);
    hide(shareCardEl);
    cardPromise=drawCard(inviteLink, detail).then(canvasBlob).then(function(blob){
      if(job!==cardJob) return;
      if(!blob) throw new Error("blob");
      cardBlob=blob;
      cardFile=toFile(blob, CARD_FILE);
      cardUrl=URL_.createObjectURL(blob);
      if(sharePreview){
        sharePreview.src=cardUrl;
        sharePreview.alt="3 Days of Christmas, December 23 to 25. A star over the manger. "+(detail?detail.toLowerCase()+".":"");
        show(sharePreview);
      }
      hide(shareCardEl);
    }).catch(function(){
      // Canvas or the image failed: the dark HTML card stays on screen as the fallback.
      if(job!==cardJob) return;
      show(shareCardEl);
    });
    storyPromise=drawStory(inviteLink, detail).then(canvasBlob).then(function(blob){
      if(job!==cardJob || !blob) return;
      storyBlob=blob;
      storyFile=toFile(blob, STORY_FILE);
      storyUrl=URL_.createObjectURL(blob);
    }).catch(function(){});
    return cardPromise;
  }

  function showShareCard(name, city){
    var from=firstNameOf(name);
    var place=cleanText(city, CITY_MAX);
    if(!from || !hasWord(from)) return;
    inviteLink=inviteUrl(from, place);
    cardWho.textContent=disp(roomHost||from);
    cardCity.textContent=place && hasWord(place)?place:"";
    setRoomLabel(roomNumber);
    cardQr.innerHTML=qrSvg(inviteLink);
    prepareCardImage(from);
    if(shareBtn) shareBtn.hidden=roomFull;
    hide(invitePrompt);
    hide(nameAsk);
    show(inviteBlock);
    if(cardMail) cardMail.hidden=!(mode==="host" && roomsLive && CODE_RE.test(roomCode) && answers.email);
    if(done) done.classList.add("has-card");
    setTimeout(updateHint, 60);
  }

  function applyInviteFromQuery(){
    var params;
    try{params=new URLSearchParams(window.location.search)}catch(e){return}
    var from=disp(firstNameOf(params.get("from")));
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

  function arrivalParams(){
    try{
      var r=new URLSearchParams(window.location.search).get("r")||"";
      return CODE_RE.test(r) ? r : "";
    }catch(e){ return ""; }
  }
  arrivalCode=arrivalParams();
  // Any ?r= at all, even one cut off when it was pasted.
  var arrivalRaw=(function(){ try{ return new URLSearchParams(window.location.search).has("r"); }catch(e){ return false; } })();

  // Hero for someone who came from a friend's room link.
  function renderJoinHero(room){
    arrivalRoom=room;
    var host=disp(firstNameOf(room.host))||"your friend";
    var count=Number(room.count)||1, cap=Number(room.capacity)||ROOM_CAP;
    if(!inviteLead.textContent || inviteLead.hidden){
      inviteLead.textContent="";
      inviteLead.appendChild(document.createTextNode(host+" invited you"));
      inviteLead.appendChild(document.createElement("br"));
      inviteLead.appendChild(document.createTextNode("to the "));
      var em=document.createElement("em");
      em.textContent="3 Days of Christmas.";
      inviteLead.appendChild(em);
      inviteLead.hidden=false;
      document.body.classList.add("is-invited");
    }
    hide(startRemind);
    if(count>=cap){
      hide(startJoin);
      startHost.className="primary";
      startHost.textContent="Host your own room";
      if(roomNote){
        roomNote.textContent=host+"\u2019s room is full. Five is the most one room holds. You can start your own.";
        show(roomNote);
      }
    } else {
      startJoin.textContent="Join "+host+"\u2019s room";
      show(startJoin);
      startHost.className="remind-link";
      startHost.textContent="Host your own room";
      if(roomNote){ roomNote.textContent=""; hide(roomNote); }
    }
  }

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
    if(nextSub) nextSub.textContent=id ? "Your pick is locked." : (canVote() ? "Tap one to read it. Then pick." : "Tap one to read it. You can pick after you join.");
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
    var call=mode==="join" && roomCode
      ? rpc("join_christmas_room",{p_code:roomCode, p_first_name:firstNameOf(answers.name), p_email:answers.email, p_next_chapter:id})
      : rpc("join_christmas_eve", joinPayload());
    call.then(function(data){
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

    // The wall waits until there are a few real rooms. Rows that look like tests are never shown.
    var wall=Array.isArray(data.wall)?data.wall:[];
    if(!((Number(data.rooms)||0)>=WALL_MIN_ROOMS)) wall=[];
    wallList.innerHTML="";
    var shown=0;
    wall.forEach(function(row){
      var first=firstNameOf(row && (row.first_name||row.name));
      var city=cleanText(row && row.city, CITY_MAX);
      if(!first || !hasWord(first)) return;
      if(/\btest/i.test(first+" "+(city||""))) return;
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
    roomNumber=null; roomCode=""; roomHost=""; roomFull=false; joinStatus="";
    if(onTheWall) onTheWall.checked=true;
    document.body.classList.add("is-writing");
    document.body.classList.remove("is-done","is-reading");
    if(reader) reader.hidden=true;
    hide(hero); show(letter); hide(done);
    scene.classList.remove("is-folding","is-sealed");
    show(form);
    written.innerHTML="";
    written.hidden=true;
    hide(inviteBlock); hide(invitePrompt); hide(nameAsk); hide(confirmVote); hide(circle);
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
    var start=mode==="remind"?startRemind:(mode==="join"?startJoin:startHost);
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
      input.setAttribute("autocapitalize", s.type==="email" ? "none" : "words");
      input.setAttribute("autocorrect", s.type==="email" ? "off" : "on");
      input.spellcheck=s.type!=="email";
      input.enterKeyHint=step===steps().length-1 ? "send" : "next";
      if(stepNo) stepNo.textContent="Step "+(step+1)+" of "+steps().length;
      input.value=answers[s.key]||"";
      input.setAttribute("aria-label", s.ask);
    }
    if(s.note){note.innerHTML=s.note; note.hidden=false} else {note.innerHTML=""; note.hidden=true}
    if(stepSub){ stepSub.textContent=s.sub||""; stepSub.hidden=!s.sub; }
    if(ageNote){
      if(s.key==="email" && (mode==="host" || mode==="join")){
        ageNote.textContent=mode==="join" ? "You must be 13 or older to join." : "You must be 13 or older to host.";
        show(ageNote);
      } else {
        hide(ageNote);
      }
    }
    if(s.wall && ENABLE_VOTE_WALL) show(wallOpt); else hide(wallOpt);
    goOn.textContent = step===steps().length-1 ? "Send" : "Continue";
    renderWritten();
  }

  var warnedEmail="";
  // "Did you mean name@gmail.com?" with one tap to accept. Tapping Continue again keeps what was typed.
  function showSuggestion(fix){
    err.textContent="Did you mean ";
    var b=document.createElement("button");
    b.type="button"; b.className="suggest"; b.textContent=fix;
    b.addEventListener("click", function(){ input.value=fix; err.textContent=""; warnedEmail=""; input.focus(); });
    err.appendChild(b);
    err.appendChild(document.createTextNode("? Tap Continue to keep it as typed."));
  }

  function validStep(){
    var s=steps()[step];
    if(s.key==="chapter"){
      if(CHAPTER_IDS.indexOf(answers.chapter)===-1) return "Please pick a chapter.";
      return "";
    }
    var v=(input.value||"").trim();
    if(s.key==="name"){
      if(!v || !hasWord(v)) return mode==="join" ? "Please enter your first name." : "Please enter your name.";
      if(/[@<>]|https?:|www\./i.test(v)) return "Please enter just your name.";
    } else if(s.key==="city"){
      if(!v && !s.optional) return "Please enter your city.";
      if(v && /[@<>]|https?:|www\./i.test(v)) return "Please enter just your city.";
    } else if(s.key==="email"){
      if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) return "Please enter a valid email address.";
      var fix=suggestEmail(v);
      if(fix && warnedEmail!==v){
        warnedEmail=v;
        showSuggestion(fix);
        return "SUGGEST";
      }
    }
    answers[s.key]=v;
    return "";
  }

  function spamFields(){
    // Only sent once the rooms migration is live; the current RPC doesn't take them.
    if(!roomsLive) return {};
    var hp=form.elements.company ? form.elements.company.value : "";
    return {p_hp:hp||null, p_elapsed_ms:Math.min(2147483647, Date.now()-pageStart)};
  }

  function useRoom(room){
    if(!room) return;
    roomNumber=Number(room.room_n)||roomNumber;
    if(CODE_RE.test(room.code||"")) roomCode=room.code;
    roomHost=firstNameOf(room.host)||roomHost;
    roomFull=(Number(room.count)||0)>=(Number(room.capacity)||ROOM_CAP);
    roomCount=Number(room.count)||0;
    roomMoved=room.moved===true;
    roomNoteText=typeof room.note==="string" ? room.note : "";
    renderDays();
  }

  function rememberMe(role){
    saveMe({v:1, role:role, name:answers.name, city:answers.city||"", email:answers.email,
      room_n:roomNumber||null, code:roomCode||"", host:roomHost||"", src:sourceCode||""});
  }

  function submitAll(){
    if((form.elements.company&&form.elements.company.value)||false){
      finish(true);
      return Promise.resolve();
    }
    goOn.disabled=true;
    if(mode==="join") return submitJoin();
    var payload=joinPayload(), extra=spamFields(), k;
    for(k in extra) payload[k]=extra[k];
    return rpc("join_christmas_eve",payload).then(function(data){
      roomNumber=data&&data.room_n?Number(data.room_n):null;
      if(mode==="host"){
        roomHost=firstNameOf(answers.name);
        if(roomsLive && CODE_RE.test(data&&data.code||"")) roomCode=data.code;
        rememberMe("host");
      }
      if(validChapter(data&&data.next_chapter)) lockPick(data.next_chapter);
      return loadCount();
    }).then(function(){
      playFinish();
    }).catch(function(e){
      goOn.disabled=false;
      err.textContent=e&&e.message?e.message:"Something went wrong. Please try again.";
    });
  }

  function submitJoin(){
    var payload={p_code:arrivalCode, p_first_name:firstNameOf(answers.name), p_email:answers.email,
      p_city:answers.city||null, p_next_chapter:lockedPick||null};
    var extra=spamFields(), k;
    for(k in extra) payload[k]=extra[k];
    return rpc("join_christmas_room", payload).then(function(data){
      var status=data&&data.status;
      if(status==="full"){
        goOn.disabled=false;
        renderJoinHero(data.room||{host:arrivalRoom&&arrivalRoom.host, count:ROOM_CAP, capacity:ROOM_CAP});
        document.body.classList.remove("is-writing");
        show(hero); hide(letter); hide(done);
        if(startHost) startHost.focus();
        return;
      }
      if(status==="not_found") throw new Error("That room link isn\u2019t working. You can host your own room.");
      if(!data || !data.room){ finish(true); return; }
      joinStatus=status;
      useRoom(data.room);
      if(status==="host") mode="host";
      rememberMe(status==="host" ? "host" : "guest");
      return loadCount().then(playFinish);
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

  var SEAT_ANGLES=[-90, -18, 54, 126, 198];

  function renderCircle(room){
    if(!circle || !room) return;
    var members=Array.isArray(room.members)?room.members:[];
    var cap=Number(room.capacity)||ROOM_CAP;
    var count=Math.min(cap, Number(room.count)||members.length||1);
    var host=disp(firstNameOf(room.host)||firstNameOf(members[0])||"");
    circleRoom.textContent=(room.room_n?"Room No. "+room.room_n+" \u00B7 ":"")+(host?host+"\u2019s room":"");
    circleSeats.innerHTML="";
    var i, li, disc, nm, a, name;
    for(i=0;i<cap;i++){
      name=disp(firstNameOf(members[i]));
      li=document.createElement("li");
      li.className="seat"+(name?" is-filled":" is-open")+(i===0?" is-host":"");
      a=SEAT_ANGLES[i]*Math.PI/180;
      li.style.left=(50+40*Math.cos(a))+"%";
      li.style.top=(50+40*Math.sin(a))+"%";
      if(name){
        disc=document.createElement("span");
        disc.setAttribute("aria-hidden","true");
        disc.textContent=name.charAt(0);
      } else {
        disc=document.createElement("button");
        disc.type="button";
        disc.setAttribute("aria-label","Invite a friend to this seat");
        disc.textContent="+";
        disc.addEventListener("click", openSheet);
      }
      disc.className="disc";
      nm=document.createElement("span");
      nm.className="nm";
      nm.textContent=name || "Invite";
      li.appendChild(disc);
      li.appendChild(nm);
      circleSeats.appendChild(li);
    }
    circleCount.textContent="";
    var big=document.createElement("span");
    big.className="n";
    big.textContent=count+" of "+cap;
    var sm=document.createElement("span");
    sm.className="l";
    sm.textContent=count>=cap ? "Room is full" : "In the room";
    circleCount.appendChild(big);
    circleCount.appendChild(sm);
    show(circle);
    setTimeout(updateHint, 60);
  }

  function refreshCircle(){
    if(!roomsLive || !roomCode) return Promise.resolve();
    return loadRoom(roomCode).then(function(room){
      if(!room) return;
      var wasFull=roomFull;
      useRoom(room);
      renderCircle(room);
      renderNoteBox();
      renderSoloBox();
      if(roomMoved && thanks && mode==="host") thanks.textContent="You\u2019re in a room now.";
      if(wasFull!==roomFull) showShareCard(firstNameOf(answers.name)||roomHost, answers.city);
    });
  }

  function finish(silent){
    document.body.classList.remove("is-writing");
    document.body.classList.add("is-done");
    hide(letter); hide(hero); show(done);
    goOn.disabled=false;
    hide(inviteBlock); hide(invitePrompt); hide(nameAsk); hide(confirmVote); hide(circle);
    if(done) done.classList.remove("has-card");
    if(notYou) notYou.hidden=!remembered;
    if(mode==="host"){
      thanks.textContent=joinStatus==="host" ? "This is your room." : "Your room is ready.";
      detail.textContent="";
      hide(detail);
      showShareCard(answers.name, answers.city);
      refreshCircle();
    } else if(mode==="join"){
      thanks.textContent="You\u2019re in.";
      detail.textContent="";
      hide(detail);
      showShareCard(answers.name, answers.city);
      refreshCircle();
    } else {
      thanks.textContent="We'll write you before December\u00A023.";
      detail.textContent="";
      hide(detail);
      show(invitePrompt);
    }
    if(ENABLE_VOTE_WALL && !silent && !(remembered && lockedPick)){
      fillPickCard(confirmPicks, true);
      show(confirmVote);
    }
    if(silent){thanks.textContent="You're in."; detail.textContent=""; hide(detail); hide(invitePrompt); hide(inviteBlock); hide(nameAsk); hide(confirmVote); hide(circle)}
    if(roomView) hide(roomView);
    renderDays();
    renderNoteBox();
    renderSoloBox();
    if(howSec) show(howSec);
    if(!remembered){ try{thanks.focus({preventScroll:true})}catch(e){thanks.focus()} }
  }

  // ---- The day block: what to do now, by date ------------------------------------------------
  function el(tag, cls, text){ var e=document.createElement(tag); if(cls) e.className=cls; if(text!=null) e.textContent=text; return e; }
  function fillDay(box, hostFirst, note){
    if(!box) return;
    var ms=nowMs(), st=dayStage(ms), ch=chapterToday(ms);
    box.innerHTML="";
    box.setAttribute("data-stage", st);
    if(st==="before"){
      box.appendChild(el("p","rd-main","Get NARR0W on Dec\u00A021."));
      box.appendChild(el("p","rd-sub","We\u2019ll send you the link that morning. NARR0W is for iPhone."));
    } else if(st==="get"){
      box.appendChild(el("p","rd-main","Get NARR0W today."));
      box.appendChild(el("p","rd-sub","NARR0W is for iPhone. Your free week covers all three days."));
    } else if(st==="reading" && ch){
      box.appendChild(el("p","rd-eyebrow","Today"));
      box.appendChild(el("p","rd-main","Today: "+ch+"."));
      box.appendChild(el("p","rd-sub","Open NARR0W and read it any time today."));
      box.appendChild(el("p","rd-count",todayCountLine(Number(lastCount.people)||0, Number(lastCount.rooms)||0, ch)));
    } else {
      box.appendChild(el("p","rd-main","Merry Christmas."));
      box.appendChild(el("p","rd-sub","Thank you for reading with us."));
    }
    if(note && st!=="after"){
      box.appendChild(el("p","rd-note",(hostFirst?hostFirst+"\u2019s note: ":"Note: ")+"\u201C"+note+"\u201D"));
    }
    if(st==="get" || st==="reading"){
      var a=el("a","rd-app","Get NARR0W");
      a.href=APP_URL; a.rel="noopener";
      box.appendChild(a);
    }
    box.hidden=false;
  }
  // The hero follows the date too, so nothing on it goes stale after Dec 21.
  var whenEl=document.getElementById("when");
  function renderHeroDay(){
    var ms=nowMs(), st=dayStage(ms), ch=chapterToday(ms);
    if(iphoneLine) iphoneLine.textContent=st==="before" ? "NARR0W is an iPhone app. We\u2019ll email you on Dec\u00A021." : "NARR0W is an iPhone app.";
    if(st==="reading" || st==="after"){ if(startRemind) hide(startRemind); }
    if(whenEl && st==="reading" && ch) whenEl.textContent="Today: "+ch+". Read any time today.";
  }
  function renderDays(){
    renderHeroDay();
    if(roomDay){
      if(done && !done.hidden && (mode==="host" || mode==="join" || mode==="remind")) fillDay(roomDay, disp(roomHost), roomCode ? roomNoteText : "");
      else hide(roomDay);
    }
    if(viewRoom && rvDay) fillDay(rvDay, disp(firstNameOf(viewRoom.host)), typeof viewRoom.note==="string" ? viewRoom.note : "");
    if(noteBox && !noteBox.hidden && nowMs()>=DAY_T.end) hide(noteBox);
    renderQuietLine();
  }
  // The one quiet line under the three days on the room screen. It follows the date, like the day block does.
  var roomQuiet=document.getElementById("room-quiet");
  function renderQuietLine(){
    if(!roomQuiet) return;
    var ms=nowMs(), st=dayStage(ms), ch=chapterToday(ms);
    roomQuiet.textContent=
      st==="before" ? "We\u2019ll email you the app on Dec\u00A021." :
      st==="get" ? "Get NARR0W today. It\u2019s for iPhone." :
      (st==="reading" && ch) ? "Today: "+ch+". Open NARR0W and read it any time today." :
      "Merry Christmas. Thank you for reading with us.";
  }
  setInterval(renderDays, 60000);

  // A room seen from its link, read-only: who is in it and what today is. Works in any browser.
  function renderRoomView(room){
    if(!roomView || !room) return;
    viewRoom=room;
    var members=Array.isArray(room.members)?room.members:[];
    var cap=Number(room.capacity)||ROOM_CAP;
    var count=Math.min(cap, Number(room.count)||members.length||1);
    var host=disp(firstNameOf(room.host)||firstNameOf(members[0])||"");
    rvRoom.textContent=(room.room_n?"Room No. "+room.room_n+" \u00B7 ":"")+(host?host+"\u2019s room":"");
    rvMembers.innerHTML="";
    members.slice(0,cap).forEach(function(m, i){
      var n=disp(firstNameOf(m));
      if(!n) return;
      rvMembers.appendChild(el("li", i===0?"is-host":"", n+(i===0?" (host)":"")));
    });
    rvCount.textContent=count+" of "+cap+" in the room";
    fillDay(rvDay, host, typeof room.note==="string" ? room.note : "");
    show(roomView);
    if(howSec) show(howSec);
  }

  function badRoomLink(){
    if(roomNote){
      roomNote.textContent="That room link isn\u2019t working. You can host your own room.";
      show(roomNote);
    }
    if(startHost){ startHost.className="primary"; startHost.textContent="Host your own room"; }
    hide(startJoin);
  }

  // ---- The host's note: "We're reading at 8 PM." ----------------------------------------------
  function renderNoteBox(){
    if(!noteBox) return;
    var ok=mode==="host" && !roomMoved && roomsLive && CODE_RE.test(roomCode) && !!answers.email && nowMs()<DAY_T.end;
    noteBox.hidden=!ok;
    if(ok && noteInput && document.activeElement!==noteInput) noteInput.value=roomNoteText||"";
  }
  function saveNote(e){
    if(e) e.preventDefault();
    if(!noteInput || !noteSave || noteSave.disabled) return;
    var v=cleanText(noteInput.value, 60);
    if(/https?:|www\.|@/i.test(v)){ noteStatus.textContent="Just a short note, no links."; return; }
    noteSave.disabled=true;
    noteStatus.textContent="";
    rpcSend("set_christmas_room_note",{p_code:roomCode, p_email:answers.email, p_note:v}).then(function(r){
      if(r && r.ok){
        roomNoteText=r.note||"";
        noteInput.value=roomNoteText;
        noteStatus.textContent=roomNoteText ? "Saved. Your room will see it." : "Note removed.";
        renderDays();
      } else {
        noteStatus.textContent=r && r.status==="invalid" ? "Just a short note, no links." : "That didn\u2019t save. Try again in a minute.";
      }
    }).catch(function(){
      noteStatus.textContent="That didn\u2019t save. Try again in a minute.";
    }).then(function(){ noteSave.disabled=false; });
  }
  if(noteBox) noteBox.addEventListener("submit", saveNote);

  // ---- "Just me, that's fine": a host with fewer than 3 in the room can stay solo instead of being merged ----
  function renderSoloBox(){
    if(!soloBox) return;
    var ok=mode==="host" && !roomMoved && roomsLive && CODE_RE.test(roomCode) && !!answers.email && roomCount>0 && roomCount<3 && nowMs()<MERGE_T;
    if(!ok){ soloBox.hidden=true; return; }
    if(soloLoadedFor===roomCode){ soloBox.hidden=false; return; }
    soloLoadedFor=roomCode;
    // Read the current setting first; if the database can't answer, the box stays hidden.
    rpcSend("set_christmas_room_solo",{p_code:roomCode, p_email:answers.email, p_solo:null}).then(function(r){
      if(r && r.ok){ soloCheck.checked=r.solo===true; soloBox.hidden=false; }
      else { soloBox.hidden=true; soloLoadedFor=""; }
    }).catch(function(){ soloBox.hidden=true; soloLoadedFor=""; });
  }
  function saveSolo(){
    if(!soloCheck) return;
    var want=soloCheck.checked;
    soloCheck.disabled=true;
    soloStatus.textContent="";
    rpcSend("set_christmas_room_solo",{p_code:roomCode, p_email:answers.email, p_solo:want}).then(function(r){
      if(r && r.ok){ soloStatus.textContent=r.solo ? "Got it. We\u2019ll leave your room as it is." : ""; }
      else { soloCheck.checked=!want; soloStatus.textContent="That didn\u2019t save. Try again in a minute."; }
    }).catch(function(){
      soloCheck.checked=!want;
      soloStatus.textContent="That didn\u2019t save. Try again in a minute.";
    }).then(function(){ soloCheck.disabled=false; });
  }
  if(soloCheck) soloCheck.addEventListener("change", saveSolo);

  // Quiet fallback only: used when the share sheet isn't available. Returns a promise for "copied".
  function copyText(text){
    if(navigator.clipboard&&navigator.clipboard.writeText){
      return navigator.clipboard.writeText(text).catch(function(){ fallbackCopy(text); });
    }
    fallbackCopy(text);
    return Promise.resolve();
  }

  function fallbackCopy(text){
    var ta=document.createElement("textarea");
    ta.value=text;
    ta.setAttribute("readonly","");
    ta.style.position="fixed";
    ta.style.left="-9999px";
    document.body.appendChild(ta);
    ta.select();
    try{document.execCommand("copy")}catch(e){}
    document.body.removeChild(ta);
  }

  // ---- Invite sheet: pick what to say, then the share sheet opens with the message and the link ----
  var msgIndex=0, writingOwn=false, lastFocus=null;

  function currentMessage(){
    var t=writingOwn ? (ownMsg.value||"").trim() : PROMPTS[msgIndex];
    if(!t) t=PROMPTS[0];
    return t+"\n"+inviteLink;
  }
  function paintMessage(){
    var i, kids=promptList.querySelectorAll(".prompt");
    for(i=0;i<kids.length;i++){
      var on=writingOwn ? kids[i].getAttribute("data-own")==="1" : String(i)===String(msgIndex) && kids[i].getAttribute("data-own")!=="1";
      kids[i].setAttribute("aria-checked", on?"true":"false");
      kids[i].classList.toggle("is-on", on);
    }
    ownMsg.hidden=!writingOwn;
    msgPreview.textContent=writingOwn ? "" : PROMPTS[msgIndex];
    msgPreview.hidden=writingOwn;
  }
  function buildPrompts(){
    if(promptList.childNodes.length) return;
    PROMPTS.forEach(function(t, i){
      var b=document.createElement("button");
      b.type="button"; b.className="prompt"; b.setAttribute("role","radio"); b.textContent=t;
      b.addEventListener("click", function(){ writingOwn=false; msgIndex=i; paintMessage(); });
      promptList.appendChild(b);
    });
    var own=document.createElement("button");
    own.type="button"; own.className="prompt own"; own.setAttribute("role","radio"); own.setAttribute("data-own","1");
    own.textContent="Write my own";
    own.addEventListener("click", function(){
      writingOwn=true; paintMessage();
      if(!ownMsg.value) ownMsg.value="";
      setTimeout(function(){ try{ ownMsg.focus(); }catch(e){} }, 30);
    });
    promptList.appendChild(own);
  }
  function openSheet(){
    if(!sheet || !inviteLink) return;
    buildPrompts();
    lastFocus=document.activeElement;
    sheetSend.textContent="Send";
    paintMessage();
    sheet.hidden=false;
    document.body.classList.add("is-sheet");
    requestAnimationFrame(function(){ sheet.classList.add("is-open"); });
    try{ sheetPanel.focus({preventScroll:true}); }catch(e){}
  }
  function closeSheet(){
    if(!sheet || sheet.hidden) return;
    sheet.classList.remove("is-open");
    document.body.classList.remove("is-sheet");
    setTimeout(function(){ sheet.hidden=true; }, reduced?0:220);
    if(lastFocus && lastFocus.focus){ try{ lastFocus.focus({preventScroll:true}); }catch(e){} }
  }
  // The message and the link go in one piece of text, so Messages sends one bubble with the link preview.
  function sendMessage(){
    var text=currentMessage();
    if(navigator.share){
      navigator.share({text:text}).then(closeSheet).catch(function(e){
        if(e && e.name==="AbortError") return;
        copyText(text).then(function(){ flash(sheetSend, "Send", "Copied"); });
      });
    } else {
      copyText(text).then(function(){ flash(sheetSend, "Send", "Copied. Paste it in a message."); });
    }
  }

  var IOS=/iP(hone|ad|od)/.test(navigator.userAgent||"") || (navigator.platform==="MacIntel" && navigator.maxTouchPoints>1);
  var MOBILE=IOS || /Android/i.test(navigator.userAgent||"");

  function flash(btn, label, doneLabel){
    if(!label){ btn.classList.add("is-done"); clearTimeout(btn._t); btn._t=setTimeout(function(){btn.classList.remove("is-done")}, 1400); return; }
    btn.textContent=doneLabel;
    clearTimeout(btn._t);
    btn._t=setTimeout(function(){btn.textContent=label}, 1800);
  }

  function downloadUrl(url, name){
    var a=document.createElement("a");
    a.href=url; a.download=name; a.rel="noopener";
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
  }

  // Share just the PNG (on iPhone the sheet offers Save Image), or open the PNG by itself.
  // Never the page. On a computer, download it.
  function shareImage(getFile, getUrl, promise, name, btn, label){
    var file=getFile();
    var canFiles=false;
    try{ canFiles=!!(file && MOBILE && navigator.share && navigator.canShare && navigator.canShare({files:[file]})); }catch(e){}
    if(canFiles){
      navigator.share({files:[file]}).catch(function(e){
        if(e && e.name==="AbortError") return;
        var u=getUrl(); if(u) window.open(u, "_blank");
      });
      return;
    }
    if(file){
      if(MOBILE){ window.open(getUrl(), "_blank"); }
      else { downloadUrl(getUrl(), name); flash(btn, label, "Saved"); }
      return;
    }
    // Not drawn yet: open the tab now (so the popup isn't blocked), fill it when ready.
    var w=MOBILE ? window.open("", "_blank") : null;
    (promise||Promise.resolve()).then(function(){
      var u=getUrl();
      if(!u){ if(w) w.close(); return; }
      if(w) w.location.href=u;
      else { downloadUrl(u, name); flash(btn, label, "Saved"); }
    });
  }

  function shareCardImage(){
    shareImage(function(){return cardFile}, function(){return cardUrl}, cardPromise, CARD_FILE, cardShareBtn, "");
  }
  function shareStory(){
    shareImage(function(){return storyFile}, function(){return storyUrl}, storyPromise, STORY_FILE, storyBtn, "Share to your story");
  }

  // A small down arrow after the circle. It scrolls to the three days and what follows.
  var circlePlan=document.querySelector("#circle .circle-plan");
  function scrollToRest(){
    if(!circlePlan || circlePlan.closest("[hidden]")) return;
    var li=circlePlan.querySelector("li")||circlePlan, r=li.getBoundingClientRect();
    // Put the three days about a third of the way down the screen, clear of any browser bars.
    var y=Math.min(window.scrollY + r.top - Math.round(window.innerHeight*0.3), document.documentElement.scrollHeight - window.innerHeight);
    if(cardHint && !cardHint.hidden){ var hb=window.scrollY + cardHint.getBoundingClientRect().bottom; if(y < hb + 24) y=Math.min(hb + 24, document.documentElement.scrollHeight - window.innerHeight); }
    try{ window.scrollTo({top:y, behavior:reduced?"auto":"smooth"}); }catch(e){ window.scrollTo(0,y); }
  }
  function updateHint(){
    if(!cardHint || !cardFrame) return;
    var visible=inviteBlock && !inviteBlock.hidden && done && !done.hidden;
    if(!visible){ cardHint.hidden=true; return; }
    cardHint.hidden=false;
    // Fade the cue out once the user scrolls on from its screen toward the three days; bring it back if they scroll up.
    var gone=hintGoneAt!==null && window.scrollY > hintGoneAt;
    cardHint.classList.toggle("is-gone", gone);
    if(gone) cardHint.setAttribute("aria-hidden","true"); else cardHint.removeAttribute("aria-hidden");
  }
  // The scroll position where the cue starts to leave: a little past the top of the screen the cue sits on.
  var hintGoneAt=null;
  function measureHint(){
    if(!cardHint || cardHint.hidden) return;
    var wasGone=cardHint.classList.contains("is-gone");
    if(wasGone) cardHint.classList.remove("is-gone");
    var top=window.scrollY + cardHint.getBoundingClientRect().top;
    if(wasGone) cardHint.classList.add("is-gone");
    // Its screen starts where the room heading sits (one viewport below the card).
    var th=document.getElementById("thanks");
    var screenTop=th ? window.scrollY + th.getBoundingClientRect().top : top - window.innerHeight*0.6;
    hintGoneAt=screenTop + 48;
    updateHint();
  }
  window.addEventListener("scroll", updateHint, {passive:true});
  window.addEventListener("resize", measureHint);
  window.addEventListener("load", measureHint);
  setTimeout(measureHint, 600); setTimeout(measureHint, 2500);
  if(cardHint) cardHint.addEventListener("click", function(){
    if(circlePlan && !circlePlan.closest("[hidden]")) scrollToRest();
    else cardFrame.scrollIntoView({behavior:reduced?"auto":"smooth", block:"start"});
  });

  // Hosts can have their card link emailed again. It goes only to the address on file.
  function mailCardLink(){
    if(!cardMailBtn || cardMailBtn.disabled) return;
    cardMailBtn.disabled=true;
    cardMailNote.textContent="";
    fetch(URL+"/functions/v1/resend-card-link",{method:"POST",headers:headers,body:JSON.stringify({code:roomCode,email:answers.email})})
      .then(function(res){ if(!res.ok) throw new Error("x"); return res.json(); })
      .then(function(d){
        var st=d&&d.status;
        cardMailNote.textContent=st==="already" ? "We have your address. Your card is coming."
          : st==="full" ? "The cards are spoken for. Thank you for hosting."
          : "Sent. Check your email for the link.";
        if(st==="sent") setTimeout(function(){ cardMailBtn.disabled=false; }, 60000); else cardMailBtn.disabled=true;
      })
      .catch(function(){
        cardMailNote.textContent="That didn\u2019t go through. Try again in a minute, or email support@narr0wapp.com.";
        cardMailBtn.disabled=false;
      });
  }
  if(cardMailBtn) cardMailBtn.addEventListener("click", mailCardLink);

  // Someone who already hosted or joined in this browser sees their room, not the sign-up.
  function showMine(me){
    remembered=true;
    if(!sourceCode && cleanSource(me.src)) sourceCode=cleanSource(me.src);
    mode=me.role==="guest" ? "join" : "host";
    answers={name:me.name||"", city:me.city||"", email:me.email||"", chapter:lockedPick||""};
    roomNumber=Number(me.room_n)||null;
    roomCode=CODE_RE.test(me.code||"") ? me.code : "";
    roomHost=firstNameOf(me.host)||(mode==="host" ? firstNameOf(me.name) : "");
    finish(false);
  }

  var me=readMe();
  if(me) showMine(me);
  roomsProbe.then(function(live){
    if(!live) return;
    if(me){
      // Hosts who signed up before rooms existed: a repeat signup returns their room code.
      if(me.role==="host" && !roomCode && me.email && me.name && me.city){
        rpc("join_christmas_eve",{p_kind:"host", p_name:me.name, p_city:me.city, p_email:me.email, p_expected_people:1, p_consent_updates:true}).then(function(d){
          if(d && CODE_RE.test(d.code||"")){ roomCode=d.code; me.code=d.code; saveMe(me); showShareCard(me.name, me.city); refreshCircle(); }
        }).catch(function(){});
      } else {
        showShareCard(answers.name, answers.city);
        refreshCircle();
      }
      return;
    }
    if(arrivalCode){
      loadRoom(arrivalCode).then(function(room){
        if(readMe()) return;
        // An old link from a room that was merged: keep the address current so it can be shared as it is.
        if(room && room.moved===true && CODE_RE.test(room.code||"") && room.code!==arrivalCode){
          try{ var u=new window.URL(window.location.href); u.searchParams.set("r", room.code); window.history.replaceState(null,"",u.toString()); }catch(e){}
        }
        if(room){ renderJoinHero(room); renderRoomView(room); }
        else badRoomLink();
      });
    } else if(arrivalRaw){
      badRoomLink();
    }
  });
  if(notYou) notYou.addEventListener("click", function(){
    forgetMe();
    window.location.href="/christmas/";
  });
  if(startJoin) startJoin.addEventListener("click", function(){openLetter("join")});
  if(storyBtn) storyBtn.addEventListener("click", shareStory);

  document.getElementById("start-host").addEventListener("click", function(){openLetter("host")});
  document.getElementById("start-remind").addEventListener("click", function(){openLetter("remind")});
  back.addEventListener("click", closeLetter);

  form.addEventListener("submit", function(e){
    e.preventDefault();
    var msg=validStep();
    if(msg==="SUGGEST") return;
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

  // ---- Share sheet (Dec 10): Share opens three choices. Send to a friend keeps the invite sheet; the other two use the 9:16 story image. ----
  var shareOpts=document.getElementById("share-opts");
  var shareOptsPanel=shareOpts && shareOpts.querySelector(".sheet-panel");
  var shareOptsBack=document.getElementById("share-opts-back");
  var shareOptsClose=document.getElementById("share-opts-close");
  var shareOptSend=document.getElementById("share-opt-send");
  var shareOptIg=document.getElementById("share-opt-ig");
  var shareOptTt=document.getElementById("share-opt-tt");
  var shareOptSave=document.getElementById("share-opt-save");
  var shareOptsNote=document.getElementById("share-opts-note");
  var shareOptsFocus=null;

  function openShareOpts(){
    if(!shareOpts || !inviteLink) { openSheet(); return; }
    shareOptsFocus=document.activeElement;
    if(shareOptsNote) shareOptsNote.textContent="";
    shareOpts.hidden=false;
    document.body.classList.add("is-sheet");
    requestAnimationFrame(function(){ shareOpts.classList.add("is-open"); });
    try{ shareOptsPanel.focus({preventScroll:true}); }catch(e){}
  }
  function closeShareOpts(keepFocus){
    if(!shareOpts || shareOpts.hidden) return;
    shareOpts.classList.remove("is-open");
    if(!sheet || sheet.hidden) document.body.classList.remove("is-sheet");
    setTimeout(function(){ shareOpts.hidden=true; }, reduced?0:220);
    if(!keepFocus && shareOptsFocus && shareOptsFocus.focus){ try{ shareOptsFocus.focus({preventScroll:true}); }catch(e){} }
  }
  // Save the 9:16 story image. Computers download it. On phones the image opens by itself in a new tab,
  // where it can be pressed and held to save (Save to Photos on iPhone, Download image on Android).
  function saveStoryImage(){
    var note=function(t){ if(shareOptsNote) shareOptsNote.textContent=t; };
    var hold="Press and hold the image to save it.";
    if(storyUrl){
      if(MOBILE){ window.open(storyUrl, "_blank"); note(hold); }
      else { downloadUrl(storyUrl, STORY_FILE); note("Saved to your downloads."); }
      return;
    }
    var w=MOBILE ? window.open("", "_blank") : null;
    (storyPromise||Promise.resolve()).then(function(){
      if(!storyUrl){ if(w) w.close(); note("The image didn\u2019t load. Try again in a moment."); return; }
      if(w) w.location.href=storyUrl;
      else if(MOBILE){ window.open(storyUrl, "_blank"); note(hold); }
      else { downloadUrl(storyUrl, STORY_FILE); note("Saved to your downloads."); }
    });
  }
  // Instagram Story / TikTok: the same navigator.share({files:[story png]}) flow as "Share to your story".
  // Where the phone can't share files (or on a computer), fall back to Save image, with its note.
  function shareStoryToApp(){
    var file=storyFile;
    var canFiles=false;
    try{ canFiles=!!(file && MOBILE && navigator.share && navigator.canShare && navigator.canShare({files:[file]})); }catch(e){}
    if(canFiles){
      navigator.share({files:[file]}).catch(function(e){
        if(e && e.name==="AbortError") return;
        saveStoryImage();
      });
      return;
    }
    saveStoryImage();
  }
  if(shareOpts){
    if(shareOptSend) shareOptSend.addEventListener("click", function(){ closeShareOpts(true); openSheet(); });
    if(shareOptIg) shareOptIg.addEventListener("click", shareStoryToApp);
    if(shareOptTt) shareOptTt.addEventListener("click", shareStoryToApp);
    if(shareOptSave) shareOptSave.addEventListener("click", saveStoryImage);
    if(shareOptsClose) shareOptsClose.addEventListener("click", function(){ closeShareOpts(); });
    if(shareOptsBack) shareOptsBack.addEventListener("click", function(){ closeShareOpts(); });
  }

  shareBtn.addEventListener("click", openShareOpts);
  // The share icon on the invite card opens the same three-choice sheet as the Share button.
  if(cardShareBtn) cardShareBtn.addEventListener("click", openShareOpts);
  if(sheetSend) sheetSend.addEventListener("click", sendMessage);
  if(sheetClose) sheetClose.addEventListener("click", closeSheet);
  if(sheetBack) sheetBack.addEventListener("click", closeSheet);
  if(ownMsg) ownMsg.addEventListener("input", function(){ msgPreview.hidden=true; });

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
    if(e.key==="Escape"){ closeReader(); closeSheet(); closeShareOpts(); }
  });
})();
