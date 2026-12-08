/* /christmas/card. Sends the form to submit_card_address and shows what came back.
   The link carries a private token: ?t=... (64 hex) or a short code from /c/... Nothing else is stored. */
(function(){
  var URL="https://yqjjyzrpgegadykbhfnz.supabase.co";
  var KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlxamp5enJwZ2VnYWR5a2JoZm56Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzMzMjk3MzcsImV4cCI6MjA4ODkwNTczN30.dNIWi4UVudTXLKhWwBkz95xNSQwQHETN9HLDiuYwzV4";
  var headers={"apikey":KEY,"Authorization":"Bearer "+KEY,"Content-Type":"application/json"};

  var MSG={
    ok:["Got it.","Your card is on its way soon. We use your address only to mail it, then we delete it."],
    already:["We have your address.","Your card is coming. Nothing more to do."],
    full:["The cards are spoken for.","Thank you for hosting. We're grateful you're one of the rooms."],
    // Shown straight away when the link can't be matched to a room, before anyone types an address.
    invalid:["This card link is out of date.","Open the newest email from NARR0W and tap the link in it. Or open your room and we'll email you a fresh one."],
    missing:["This link is missing a piece.","Open the link from your email again, or open your room and we'll email you a fresh one."],
    broken:["Something went wrong.","Please try again in a little while. Or email support@narr0wapp.com."]
  };

  var form=document.getElementById("card-form");
  if(!form) return;
  var err=document.getElementById("err");
  var btn=document.getElementById("send");
  var result=document.getElementById("result");
  var head=document.getElementById("r-head");
  var detail=document.getElementById("r-detail");
  var again=document.getElementById("r-again");

  // Two link shapes: the long one, /christmas/card/?t=<64 hex>, and the short one,
  // narr0wapp.com/c/<10 letters and numbers>, which arrives here as #c=<code> (see 404.html).
  // The code stays in the address (after the #, so it never goes to a server or a referrer). Taking it out
  // broke "Open in Safari", sharing the page and a tab that reloads from its address.
  var LONG=/^[0-9a-f]{64}$/i, SHORT=/^[A-Za-z0-9]{10}$/;
  function clean(t){
    t=String(t||"").trim();
    var m=/^[0-9a-f]{64}/i.exec(t); if(m) return m[0];
    m=/^[A-Za-z0-9]{10}(?![A-Za-z0-9])/.exec(t); if(m) return m[0];
    return t;
  }
  function okToken(t){ return LONG.test(t)||SHORT.test(t); }
  var token="";
  try{ token=clean(new URLSearchParams(location.search).get("t")); }catch(e){}
  if(!token){
    try{ var hp0=new URLSearchParams((location.hash||"").replace(/^#/,"")); token=clean(hp0.get("c")||hp0.get("t")); }catch(e){}
  }
  if(!token){
    var m=/^\/c\/([A-Za-z0-9]{10})\/?$/.exec(location.pathname||"");
    if(m) token=m[1];
  }
  var tokenOk=okToken(token);
  var SKEY="narr0w.card.t";
  if(tokenOk){
    try{ sessionStorage.setItem(SKEY, token); }catch(e){}
    // Long links keep the secret out of the query string; the hash form is never sent anywhere.
    try{
      var want=SHORT.test(token) ? "#c="+token : "#t="+token;
      history.replaceState(null,"","/christmas/card/"+want);
    }catch(e){}
  } else {
    try{
      var saved=clean(sessionStorage.getItem(SKEY)||"");
      if(okToken(saved)){ token=saved; tokenOk=true; }
    }catch(e){}
  }

  function show(key){
    var m=MSG[key]||MSG.broken;
    head.textContent=m[0];
    detail.textContent=m[1];
    if(again) again.hidden=!(key==="invalid"||key==="missing");
    result.hidden=false;
    document.body.classList.add("is-result");
    try{ head.focus({preventScroll:true}); }catch(e){}
  }

  function call(body){
    return fetch(URL+"/rest/v1/rpc/submit_card_address",{method:"POST",headers:headers,body:JSON.stringify(body)})
      .then(function(res){
        // 404 / PGRST202 = the function isn't live yet. Anything not OK is a friendly error.
        if(!res.ok) throw new Error("rpc "+res.status);
        return res.json();
      });
  }

  if(!tokenOk){ show(token ? "invalid" : "missing"); return; }

  // Check the link before anyone types an address. Empty fields are never saved: the server answers
  // "fields" when the link is good, "token" when no room matches, "already" when an address is on file.
  call({p_token:token,p_name:"",p_line1:"",p_city:"",p_country:""}).then(function(d){
    var s=d&&d.status;
    if(s==="invalid"&&d.reason==="token") return show("invalid");
    if(s==="already"||s==="full") return show(s);
  }).catch(function(){ /* offline or slow: leave the form up; the send will say if it fails */ });

  function val(id){ return (document.getElementById(id).value||"").trim(); }
  function mark(id,bad){ document.getElementById(id).setAttribute("aria-invalid",bad?"true":"false"); }

  form.addEventListener("submit",function(ev){
    ev.preventDefault();
    if(btn.disabled) return;
    err.textContent="";
    var hp=form.elements["company"];
    if(hp&&hp.value){ show("ok"); return; } // bots: say thanks, send nothing

    var body={
      p_token:token,
      p_name:val("f-name"),
      p_line1:val("f-line1"),
      p_line2:val("f-line2")||null,
      p_city:val("f-city"),
      p_region:val("f-region")||null,
      p_postal:val("f-postal")||null,
      p_country:val("f-country"),
      p_favorite_verse:(val("f-verse").replace(/[<>]/g,"").slice(0,60)||null)
    };
    var bad=false;
    [["f-name",body.p_name],["f-line1",body.p_line1],["f-city",body.p_city],["f-country",body.p_country.length<2?"":body.p_country]].forEach(function(p){
      var empty=!p[1]; mark(p[0],empty); if(empty&&!bad){ bad=true; document.getElementById(p[0]).focus(); }
    });
    if(bad){ err.textContent="Please fill in the name, street, city and country."; return; }

    btn.disabled=true;
    var label=btn.textContent; btn.textContent="Sending";
    call(body)
      .then(function(data){
        var s=data&&data.status;
        if(s==="ok"||s==="already"||s==="full") return show(s);
        if(s==="invalid"){
          if(data.reason==="fields"){
            err.textContent="Something in the address looks off. Please check it.";
            btn.disabled=false; btn.textContent=label; return;
          }
          return show("invalid");
        }
        throw new Error("unexpected");
      })
      .catch(function(){
        err.textContent="That didn't go through. Please try again in a little while, or email support@narr0wapp.com.";
        btn.disabled=false; btn.textContent=label;
      });
  });
})();
