
"use strict";
var KEY="tousi068docs";
var STOP=new Set("a an the and or but if then else of at by for with about into through after over between out against during without before under around among is are was were be been being have has had do does did i you he she it we they this that these those am as to in on from not no so very can will just".split(" "));
var POS=new Set("good great excellent amazing love loved happy joy wonderful fantastic brilliant best beautiful fast easy helpful success win bright glad enjoy enjoyed perfect awesome superb pleasant".split(" "));
var NEG=new Set("bad terrible awful hate hated sad angry worst horrible poor slow difficult fail failed broken ugly boring disappointing pain wrong hard problem problems".split(" "));
var docs=[];
try{docs=JSON.parse(localStorage.getItem(KEY)||"[]");if(!Array.isArray(docs))docs=[];}catch(e){docs=[];}
function $(id){return document.getElementById(id);}
function esc(s){return s.replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function save(){try{localStorage.setItem(KEY,JSON.stringify(docs));}catch(e){}}
function tokenize(text){return (text.toLowerCase().match(/[a-z0-9']+/g)||[]).map(function(w){return w.replace(/^'+|'+$/g,"");}).filter(Boolean);}
function renderDocs(){
  if(!docs.length){$("docList").innerHTML='<p class="empty">No documents yet. Add one above or load the samples.</p>';return;}
  $("docList").innerHTML=docs.map(function(d,i){return '<div class="doc"><strong>Document '+(i+1)+'</strong> ('+tokenize(d).length+' tokens)<br>'+esc(d.slice(0,180))+(d.length>180?"…":"")+'<br><button data-del="'+i+'">Remove</button></div>';}).join("");
  Array.prototype.forEach.call(document.querySelectorAll("[data-del]"),function(b){b.onclick=function(){docs.splice(+b.getAttribute("data-del"),1);save();renderDocs();};});
}
$("addDoc").onclick=function(){
  var v=$("docInput").value.trim();
  if(v.length<3){$("error").textContent="Please enter at least a few characters of text.";return;}
  if(docs.length>=20){$("error").textContent="Limit reached: 20 documents maximum in this lab.";return;}
  $("error").textContent="";docs.push(v);$("docInput").value="";save();renderDocs();
};
$("sampleBtn").onclick=function(){
  docs=["The cat sat on the warm mat. The cat was happy and the sun was bright. A good day for a cat.",
        "Dogs are loyal and happy animals. A good dog loves a long walk and a bright morning.",
        "The broken machine was slow and terrible. Workers hate the hard problem and the poor result."];
  $("error").textContent="";save();renderDocs();
};
$("clearBtn").onclick=function(){docs=[];save();renderDocs();$("results").innerHTML='<p class="empty">Cleared. Add a document to begin again.</p>';};
function sentiment(tokens){
  var score=0,pos=[],neg=[];
  tokens.forEach(function(w,i){
    var flip=i>0&&["not","no","never"].indexOf(tokens[i-1])>=0;
    if(POS.has(w)){if(flip){score--;neg.push("not "+w);}else{score++;pos.push(w);}}
    if(NEG.has(w)){if(flip){score++;pos.push("not "+w);}else{score--;neg.push(w);}}
  });
  return{score:score,pos:pos,neg:neg,label:score>0?"Positive":score<0?"Negative":"Neutral"};
}
$("analyzeBtn").onclick=function(){
  if(!docs.length){$("error").textContent="Add at least one document before analyzing.";$("results").innerHTML='<p class="empty">No documents to analyze.</p>';return;}
  $("error").textContent="";
  var useStop=$("useStop").checked;
  var perDoc=docs.map(function(d){var t=tokenize(d);return useStop?t.filter(function(w){return !STOP.has(w);}):t;});
  var all=[].concat.apply([],perDoc);
  if(!all.length){$("results").innerHTML='<p class="empty">No usable tokens after stopword removal. Try longer text or untick stopwords.</p>';return;}
  var freq={};all.forEach(function(w){freq[w]=(freq[w]||0)+1;});
  var sorted=Object.keys(freq).sort(function(a,b){return freq[b]-freq[a]||a.localeCompare(b);});
  var max=freq[sorted[0]];
  var sentences=docs.join(" ").split(/[.!?]+/).filter(function(s){return s.trim();}).length||1;
  var avgLen=all.reduce(function(s,w){return s+w.length;},0)/all.length;
  var sent=sentiment(tokenize(docs.join(" ")));
  // TF-IDF
  var df={};perDoc.forEach(function(t){Array.from(new Set(t)).forEach(function(w){df[w]=(df[w]||0)+1;});});
  var tfidfHtml=perDoc.map(function(t,di){
    var counts={};t.forEach(function(w){counts[w]=(counts[w]||0)+1;});
    var scored=Object.keys(counts).map(function(w){
      var tf=counts[w]/Math.max(t.length,1);
      var idf=Math.log((1+docs.length)/(1+df[w]))+1;
      return{w:w,v:tf*idf};
    }).sort(function(a,b){return b.v-a.v;}).slice(0,5);
    return "<tr><td>Doc "+(di+1)+"</td><td>"+(scored.map(function(s){return esc(s.w)+" ("+s.v.toFixed(3)+")";}).join(", ")||"—")+"</td></tr>";
  }).join("");
  $("results").innerHTML=
    '<div class="stats"><div class="stat"><b>'+all.length+'</b>tokens</div><div class="stat"><b>'+sorted.length+'</b>unique</div><div class="stat"><b>'+sentences+'</b>sentences</div><div class="stat"><b>'+avgLen.toFixed(1)+'</b>avg word length</div></div>'+
    "<h3>Sentiment (lexicon, rule-based)</h3><p>Label: <strong>"+sent.label+"</strong> · score "+sent.score+
    '<br><span class="pos">Positive hits: '+(sent.pos.map(esc).join(", ")||"none")+'</span><br><span class="neg">Negative hits: '+(sent.neg.map(esc).join(", ")||"none")+"</span></p>"+
    "<h3>Word frequency (top 12)</h3><table><tr><th>Word</th><th>Count</th><th></th></tr>"+
    sorted.slice(0,12).map(function(w){return "<tr><td>"+esc(w)+"</td><td>"+freq[w]+'</td><td style="width:45%"><div class="bar" style="width:'+Math.round(freq[w]/max*100)+'%"></div></td></tr>';}).join("")+"</table>"+
    "<h3>TF-IDF top terms per document</h3><table><tr><th>Doc</th><th>Terms (score)</th></tr>"+tfidfHtml+"</table>"+
    "<p><small>TF = count ÷ doc length. IDF = ln((1+N)/(1+df)) + 1. Higher = more distinctive to that document.</small></p>";
};
renderDocs();
