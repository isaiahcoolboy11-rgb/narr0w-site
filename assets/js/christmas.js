(function(){
  var URL="https://yqjjyzrpgegadykbhfnz.supabase.co";
  var KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlxamp5enJwZ2VnYWR5a2JoZm56Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzMzMjk3MzcsImV4cCI6MjA4ODkwNTczN30.dNIWi4UVudTXLKhWwBkz95xNSQwQHETN9HLDiuYwzV4";
  var headers={"apikey":KEY,"Authorization":"Bearer "+KEY,"Content-Type":"application/json"};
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

  var PRIVACY='We only use your email for Christmas Eve and NARR0W updates. You can ask us to delete it at <a href="mailto:support@narr0wapp.com">support@narr0wapp.com</a>.';
  var REMIND_NOTE='This is an email reminder. Nothing is sent until we write you. '+PRIVACY;

  var mode="host";
  var step=0;
  var answers={name:"",city:"",people:"",email:""};
  var hostSteps=[
    {key:"name", ask:"Your name.", type:"text", auto:"name", max:80},
    {key:"city", ask:"Where you are.", type:"text", auto:"address-level2", max:80},
    {key:"people", ask:"How many of you.", type:"number", auto:"off", max:2, inputmode:"numeric"},
    {key:"email", ask:"Your email.", type:"email", auto:"email", max:254, inputmode:"email", note:PRIVACY}
  ];
  var remindSteps=[
    {key:"email", ask:"Your email.", type:"email", auto:"email", max:254, inputmode:"email", note:REMIND_NOTE}
  ];

  function steps(){return mode==="host"?hostSteps:remindSteps}

  function show(el){if(el) el.hidden=false}
  function hide(el){if(el) el.hidden=true}

  function openLetter(nextMode){
    mode=nextMode;
    step=0;
    answers={name:"",city:"",people:"",email:""};
    document.body.classList.add("is-writing");
    document.body.classList.remove("is-done");
    hide(hero); show(letter); hide(done);
    scene.classList.remove("is-folding","is-sealed");
    show(form);
    written.innerHTML="";
    written.hidden=true;
    renderStep();
    if(back) back.focus();
    setTimeout(function(){input.focus()}, 80);
  }

  function closeLetter(){
    if(step>0){step--; renderStep(); input.focus(); return}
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
    if(answers.people) lines.push(answers.people+" of you.");
    if(!lines.length){written.hidden=true; return}
    lines.forEach(function(t){var p=document.createElement("p"); p.textContent=t; written.appendChild(p)});
    written.hidden=false;
  }

  function renderStep(){
    var s=steps()[step];
    err.textContent="";
    ask.textContent=s.ask;
    input.type=s.type==="number"?"text":s.type;
    input.autocomplete=s.auto||"off";
    input.inputMode=s.inputmode||(s.type==="email"?"email":"text");
    input.maxLength=s.max||80;
    input.value=answers[s.key]||"";
    input.setAttribute("aria-label", s.ask);
    if(s.note){note.innerHTML=s.note; note.hidden=false} else {note.innerHTML=""; note.hidden=true}
    goOn.textContent = step===steps().length-1 ? "Send" : "Continue";
    renderWritten();
  }

  function validStep(){
    var s=steps()[step];
    var v=(input.value||"").trim();
    if(s.key==="name"){
      if(!v) return "Please enter your name.";
    } else if(s.key==="city"){
      if(!v) return "Please enter your city.";
    } else if(s.key==="people"){
      var n=parseInt(v,10);
      if(!n||n<1||n>30) return "How many of you? Enter a number from 1 to 30.";
      v=String(n);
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
        p_expected_people:parseInt(answers.people,10),
        p_email:answers.email,
        p_consent_updates:true
      };
    } else {
      payload={p_kind:"waitlist", p_email:answers.email, p_consent_updates:true};
    }
    goOn.disabled=true;
    return rpc("join_christmas_eve",payload).then(function(){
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
    if(mode==="host"){
      thanks.textContent="We've got your circle down.";
      detail.textContent=answers.city+". "+answers.people+" of you.";
    } else {
      thanks.textContent="We'll remind you before Christmas Eve.";
      detail.textContent="An email reminder, when it's time.";
    }
    if(silent){thanks.textContent="You're in."; detail.textContent=""}
    thanks.focus();
  }

  document.getElementById("start-host").addEventListener("click", function(){openLetter("host")});
  document.getElementById("start-remind").addEventListener("click", function(){openLetter("remind")});
  back.addEventListener("click", closeLetter);

  form.addEventListener("submit", function(e){
    e.preventDefault();
    var msg=validStep();
    if(msg){err.textContent=msg; return}
    if(step<steps().length-1){step++; renderStep(); input.focus(); return}
    submitAll();
  });
})();
