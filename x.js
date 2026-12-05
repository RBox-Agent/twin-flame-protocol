
(function(){
"use strict";

var R={
safe:{n:"YOUR SAFEHOUSE",d:"A rented studio above a noodle shop, all peeling paint and rain on the window. Your cover story is a freelance translator. A cracked table holds your handler's NOTES and a battered burner PHONE. Beside them sits a GHOST KEY, a thumb drive that looks like a lipstick tube. The door leads out to the street.",e:{out:"street",s:"street",d:"street"},i:["notes","phone","key"]},
street:{n:"MERIDIAN STREET",d:"Neon rain. Trams hiss past. The city of Meridian never sleeps and never forgets a face. Your safehouse is up the stairs to the south. The Lantern Cafe glows to the east, a narrow apartment block rises to the north, and the glass tower of the HALCYON INSTITUTE stands to the west.",e:{n:"flat",e:"cafe",w:"lobby",s:"safe",u:"safe"},i:[]},
cafe:{n:"THE LANTERN CAFE",d:"Paper lanterns, steam, a barista humming off key. At the corner table sits REN, a researcher at Halcyon, scribbling equations on a napkin. Ren looks up and smiles like you were expected. The street is west.",e:{w:"street"},i:[]},
flat:{n:"REN'S APARTMENT",d:"Books on every surface, a half-dead plant, a window full of city lights. It smells like coffee and solder. Ren's jacket hangs by the door, a KEYCARD sticking out of the pocket. The street is south.",e:{s:"street"},i:[]},
lobby:{n:"HALCYON LOBBY",d:"A cold glass atrium. A guard drowses behind a desk, and a steel door marked LAB 4 has a card reader. A service stair climbs to the roof. The street is east.",e:{e:"street",n:"lab",u:"roof"},i:[]},
lab:{n:"REN'S LAB",d:"Racks of humming machines. Ren's research terminal glows blue on the desk. On the screen: PROJECT AURORA, a clean-energy breakthrough your country has wanted for years. The lobby is south.",e:{s:"lobby"},i:[]},
roof:{n:"HALCYON ROOF",d:"Wind, rain, and a skyline stitched with neon. A rusted dead-drop relay box sits under a vent, its antenna aimed at the sea. This is where you send things nobody should see. The service stair leads down.",e:{d:"lobby"},i:[]}
};
var IT={notes:{n:"handler's notes",d:"Your handler's handwriting: CODENAME LANTERN. ASSET: REN. OBJECTIVE: AURORA. If Ren ever sees this, you are done."},phone:{n:"burner phone",d:"A cheap burner phone. One contact: CARDINAL."},key:{n:"ghost key",d:"A thumb drive disguised as a lipstick tube. Programs on it can copy files and scrub traces. All fictional tech, loaded with your handler's tools."},keycard:{n:"Ren's keycard",d:"A white access card with a photo of Ren looking caught mid-laugh."}};
var DIRS={n:"n",north:"n",s:"s",south:"s",e:"e",east:"e",w:"w",west:"w",u:"u",up:"u",d:"d",down:"d",out:"out",outside:"out"};
var S,hist=[],hi=-1,scr=document.getElementById("screen"),inp=document.getElementById("in"),stat=document.getElementById("stat");
var SEEN={};try{SEEN=JSON.parse(localStorage.getItem("tfp-ends")||"{}")}catch(e){}
function nseen(){return Object.keys(SEEN).length}
var AU={ctx:null,muted:false,hum:null,master:null};
try{AU.muted=localStorage.getItem("tfp-muted")==="1"}catch(e){}
function auStart(){if(AU.ctx||AU.muted&&!AU.ctx&&false)return;try{var C=window.AudioContext||window.webkitAudioContext;if(!C)return;AU.ctx=new C();AU.master=AU.ctx.createGain();AU.master.gain.value=AU.muted?0:0.5;AU.master.connect(AU.ctx.destination);
var o1=AU.ctx.createOscillator(),o2=AU.ctx.createOscillator(),g=AU.ctx.createGain(),f=AU.ctx.createBiquadFilter();o1.type="sawtooth";o1.frequency.value=55;o2.type="sine";o2.frequency.value=110.6;f.type="lowpass";f.frequency.value=220;g.gain.value=0.012;o1.connect(f);o2.connect(f);f.connect(g);g.connect(AU.master);o1.start();o2.start();AU.hum=g}catch(e){AU.ctx=null}}
function auOn(){return AU.ctx&&!AU.muted}
function click(big){if(!auOn())return;var c=AU.ctx,t=c.currentTime,n=c.createBufferSource(),len=Math.floor(c.sampleRate*0.04),b=c.createBuffer(1,len,c.sampleRate),d=b.getChannelData(0);for(var i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3);n.buffer=b;var f=c.createBiquadFilter();f.type="bandpass";f.frequency.value=big?1400:1900+Math.random()*500;f.Q.value=1.4;var g=c.createGain();g.gain.setValueAtTime(big?0.5:0.32,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.05);n.connect(f);f.connect(g);g.connect(AU.master);n.start(t);
var o=c.createOscillator(),og=c.createGain();o.type="square";o.frequency.setValueAtTime(big?150:210,t);o.frequency.exponentialRampToValueAtTime(70,t+0.04);og.gain.setValueAtTime(0.07,t);og.gain.exponentialRampToValueAtTime(0.001,t+0.05);o.connect(og);og.connect(AU.master);o.start(t);o.stop(t+0.06)}
function beep(fr,dur,vol,type,at){if(!auOn())return;var c=AU.ctx,t=c.currentTime+(at||0),o=c.createOscillator(),g=c.createGain();o.type=type||"square";o.frequency.value=fr;g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol||0.05,t+0.008);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);o.connect(g);g.connect(AU.master);o.start(t);o.stop(t+dur+0.02)}
function sfx(c){if(!auOn())return;if(c==="bad")beep(120,0.16,0.07,"sawtooth");else if(c==="good"){beep(660,0.09,0.05);beep(880,0.12,0.05,"square",0.09)}else if(c==="room"){beep(440,0.05,0.035)}}
function setMute(m){AU.muted=m;try{localStorage.setItem("tfp-muted",m?"1":"0")}catch(e){}var b=document.getElementById("mute");b.textContent="sound: "+(m?"off":"on");b.setAttribute("aria-pressed",m?"true":"false");if(AU.master)AU.master.gain.value=m?0:0.5;if(AU.ctx&&AU.ctx.state==="suspended"&&!m)AU.ctx.resume()}
function out(t,c){sfx(c);var p=document.createElement("p");if(c)p.className=c;p.textContent=t;scr.appendChild(p);scr.scrollTop=scr.scrollHeight}
function upd(){stat.textContent="moves "+S.m+" | score "+S.sc+"/7 | endings "+nseen()+"/3"}
function pts(n,msg){S.sc+=n;out(msg,"good");upd()}
function init(){S={r:"safe",inv:[],items:{},m:0,sc:0,f:{},done:false,talk:0};for(var k in R)S.items[k]=R[k].i.slice();scr.textContent="";
out("Codename LANTERN. Your country sent you to Meridian with one job: get close to Ren, a researcher at the Halcyon Institute, and bring home Project AURORA. Close was supposed to mean useful. It was not supposed to mean this.","dim");
out("You were trained to lie. Nobody trained you for someone who tells you the truth. Type HELP if you are new here.","dim");look()}
function look(){var r=R[S.r];out(r.n,"room");out(r.d);var it=S.items[S.r];if(it.length)out("You see: "+it.map(function(x){return IT[x].n}).join(", ")+".","dim")}
function has(x){return S.inv.indexOf(x)>-1}
function here(x){return S.items[S.r].indexOf(x)>-1}
function find(w){w=(w||"").replace(/^(the|a|an|my|ren's)\s+/,"");var m={notes:"notes",note:"notes","handler's notes":"notes",papers:"notes",phone:"phone",burner:"phone","burner phone":"phone",key:"key",ghost:"key","ghost key":"key",drive:"key",lipstick:"key",usb:"key",keycard:"keycard",card:"keycard"};return m[w]||w}
function go(d){var r=R[S.r],t=r.e[d];if(!t){out("You can't go that way.","bad");return}
if(S.r==="street"&&d==="n"&&S.talk<2){out("You don't have a reason to knock on Ren's door yet. Maybe talk to Ren first.","bad");return}
if(S.r==="lobby"&&d==="n"&&!S.f.door){out(S.f.card?"The reader is waiting. Try using the keycard.":"The reader blinks red. You need a keycard.","bad");return}
if(S.r==="lobby"&&d==="u"&&S.f.card===undefined&&false){}
S.r=t;look()}
function take(w){w=find(w);if(!IT[w]){out("You don't see that here.","bad");return}
if(has(w)){out("You already have it.","bad");return}
if(!here(w)){out("You don't see that here.","bad");return}
if(w==="keycard"&&!S.f.night){out("Ren is awake and right there. You can't take it without being seen.","bad");return}
if(w==="notes"&&false){}
S.items[S.r]=S.items[S.r].filter(function(x){return x!==w});S.inv.push(w);out("Taken: "+IT[w].n+".");
if(w==="keycard"){S.f.card=1;pts(1,"+1 point: you slip Ren's keycard into your pocket. It weighs more than it should.")}
if(w==="key")pts(1,"+1 point: the ghost key is yours.")}
function talk(w){if(S.r!=="cafe"){out(w==="guard"&&S.r==="lobby"?"The guard grunts without opening his eyes.":"There is nobody to talk to here.","dim");return}
if(w&&w!=="ren"){out("Ren is the one worth talking to.","dim");return}
if(S.talk===0){S.talk=1;out("Ren pushes a cup toward you. \"Chamomile. You looked like you needed it.\" You trade small lies and small truths. Ren laughs at your worst joke. \"You are not who you say you are,\" Ren teases, \"nobody who is that good at tea is just a translator.\" You laugh too. It lands too close.","good");S.love=(S.love||0)+1;upd()}
else if(S.talk===1){S.talk=2;out("\"Do you ever feel like we met before this life?\" Ren asks. \"Twin flames, my grandmother called it. Two halves, one light.\" Ren hesitates. \"Come over tonight. I will cook badly, we can watch the rain.\"","good");pts(1,"+1 point: Ren trusts you. The apartment north of the street is open to you.");S.love=(S.love||0)+1}
else out("Ren smiles. \"Tonight, then.\" You hold that smile a second too long.","dim")}
function stay(){if(S.r!=="flat"){out("There is nobody here to stay with.","dim");return}
if(S.f.night){out("Dawn is coming. You should go.","dim");return}
S.f.night=1;out("Ren cooks. The pasta is bad and the wine is good. The conversation goes quiet in the right way. Ren reaches for your hand, and the city lights blur at the window.","good");out("...","dim");out("Later, the rain softens. Ren falls asleep against your shoulder, and you lie awake with a mission on one side and a heartbeat on the other.","good");out("Ren's jacket still hangs by the door. The KEYCARD is still in the pocket. Take it now, or don't.","dim");S.love=(S.love||0)+2;upd()}
function use(a){a=find(a);if(!a){out("Use what?","bad");return}
if(!has(a)&&!(a==="keycard")){out("You don't have that.","bad");return}
if(a==="keycard"){if(!has("keycard")){out("You don't have that.","bad");return}if(S.r==="lobby"){if(!S.f.door){S.f.door=1;out("The reader chirps green. The guard shifts in his sleep. LAB 4 clicks open.","good")}else out("The door is already open.");return}out("There is nothing to swipe it on here.","bad");return}
if(a==="key"){if(S.r==="lab"){out("The ghost key slots into the terminal's port. A menu from your handler blinks up: COPY, SCRUB, LOGOFF. Type COPY to copy Project Aurora, SCRUB to remove traces.","good");S.f.keyIn=1;return}out("There is nothing to plug it into here. Maybe Ren's lab terminal.","bad");return}
if(a==="phone"){if(S.r==="roof"){send();return}out("There is no signal worth the risk here. The roof, maybe.","bad");return}
out("Nothing happens.","bad")}
function copy(){if(S.r!=="lab"||!S.f.keyIn){out("Nothing to copy here.","bad");return}
if(S.f.copied){out("Already copied.","dim");return}
S.f.copied=1;out("Progress bars crawl. FILES COPIED: PROJECT AURORA. A soft chime. Your heart is louder than the machines.","good");pts(1,"+1 point: Project Aurora copied to the ghost key.")}
function scrub(){if(S.r!=="lab"||!S.f.keyIn){out("Nothing to scrub here.","bad");return}
if(!S.f.copied){out("Nothing to hide yet. Copy first.","bad");return}
if(S.f.scrubbed){out("Already scrubbed.","dim");return}
S.f.scrubbed=1;out("Your handler's program wipes access logs and camera loops behind you. The terminal looks untouched.","good");pts(1,"+1 point: traces scrubbed. The government should never know.")}
function hide(w){w=find(w);if(w!=="notes"){out("There is nothing here worth hiding.","bad");return}
if(!(S.r==="safe"&&here("notes")||has("notes"))){out("You can't hide what isn't here.","bad");return}
if(S.f.hidden){out("The notes are already hidden.","dim");return}
S.f.hidden=1;S.items.safe=S.items.safe.filter(function(x){return x!=="notes"});S.inv=S.inv.filter(function(x){return x!=="notes"});out("You burn the notes in the sink and rinse the ash down the drain. Whatever happens next, Ren will never read your handler's words.","good");pts(1,"+1 point: the notes are gone.")}
function burn(w){hide(w)}
function send(){if(S.r!=="roof"){out("You need to be at the dead drop.","bad");return}
if(!has("phone")){out("You need the burner phone.","bad");return}
if(!has("key")||!S.f.copied){out("You have nothing to send. Copy Project Aurora at Ren's lab first.","bad");return}
if(S.done)return;S.done=true;S.f.sent=1;S.sc+=1;upd();
out("You tether the burner to the dead-drop relay and send the files. A single word comes back: RECEIVED. CARDINAL.","good");
var ren=!S.f.hidden,gov=!S.f.scrubbed;
if(!ren&&!gov){end("THE QUIET LIE","good","Weeks pass. Nobody comes. Cardinal pays you a bonus. Ren brings pasta to your door and says the research is going better than ever. You smile, and you lie, and it is the best lie you ever told. You start a second life under the first one, with two salaries and one love. Some nights you wonder if the guilt will come due. Most nights it doesn't.","Ending 1 of 3: you got everything and nobody knows. You live happily ever after, lying to everyone.","q")}
else if(!ren&&gov){end("SAFE HARBOR","good","The next morning Halcyon's logs flag an intrusion, and a counterintelligence team called the Meridian Authority starts pulling cameras. They don't have your face yet. You run to Ren's door with a bag. \"I got an offer, a research post abroad, and I want you to come.\" Ren stares at you, then laughs and says yes. You cross the border on the same train, hands intertwined. Ren never learns the truth, and the Authority can't touch you where you are going.","Ending 2 of 3: the government suspects, but you slip away with your love, and Ren never finds out.","h")}
else{end("A WIN YOU CAN'T SPEND","bad","Ren is waiting at your door with the burned corner of a page in one hand and your burner's last message in the other. \"Lantern.\" Ren says it like a curse. \"It was all a script.\" You try to explain, but there is no explanation that is not another lie. By noon Ren has called the Authority. You leave out the back window with the files still in your pocket and a train ticket you bought months ago. You reach home a hero. The medals are cold. In quiet moments you can still taste chamomile tea.","Ending 3 of 3: the mission worked and the mission failed. You miss Ren every day.","b")}}
function end(title,c,text,summ,key){SEEN[key]=1;try{localStorage.setItem("tfp-ends",JSON.stringify(SEEN))}catch(e){}upd();out("--- "+title+" ---","room");out(text,c);out(summ+"\nEndings found: "+nseen()+"/3. Moves: "+S.m+", score "+S.sc+"/7. Type RESTART to find another ending.","good")}
function exam(w){w=find(w);if(!w){look();return}
if(IT[w]&&(has(w)||here(w))){out(IT[w].d);return}
var m={
ren:S.r==="cafe"?"Ren Adeyemi-Cole: tired eyes, quick hands, a laugh that arrives before the joke. The most honest person you have met in a life of fakes.":S.r==="flat"?(S.f.night?"Ren is asleep. Peaceful. Trusting.":"Ren moves around the kitchen, humming."):"",
terminal:S.r==="lab"?"Ren's research terminal. PROJECT AURORA waits behind a login. If you have the right tool, it will copy.":"",
screen:S.r==="lab"?"A progress graph rising toward a cleaner world. It is beautiful. It is also the thing you are here to take.":"",
jacket:S.r==="flat"?"A worn jacket with a keycard sticking out of the pocket.":"",
guard:S.r==="lobby"?"A sleepy guard in a rumpled uniform. He is paid to look at cameras, not at people.":"",
door:S.r==="lobby"?"Steel door, LAB 4, card reader.":"",
reader:S.r==="lobby"?"A small card reader, red light.":"",
relay:S.r==="roof"?"A dead-drop relay box. It forwards anything you send to Cardinal, no questions.":"",
table:S.r==="safe"?"A cracked table with your handler's notes, a burner phone and a ghost key.":"",
window:S.r==="safe"?"Rain on the glass. Somewhere below a tram bell rings.":"",
lanterns:S.r==="cafe"?"Paper lanterns in gold and red, swaying slightly in the warm air.":""};
if(m[w]){out(m[w]);return}out("You see nothing special.","bad")}
function inv(){out(S.inv.length?"You carry: "+S.inv.map(function(x){return IT[x].n}).join(", ")+".":"You carry nothing.")}
function hint(){if(S.done){out("The story is over. Type RESTART to find another ending.");return}
if(!has("key")||!has("phone"))out("Hint: in the safehouse take the ghost key and the burner phone. The notes are dangerous, so HIDE NOTES.","dim");
else if(S.talk<2)out("Hint: go east to the cafe and TALK REN, twice.","dim");
else if(!S.f.night)out("Hint: go north to Ren's apartment and STAY.","dim");
else if(!S.f.card)out("Hint: TAKE KEYCARD while Ren sleeps.","dim");
else if(!S.f.door)out("Hint: the Halcyon lobby is west of the street. USE KEYCARD at the reader.","dim");
else if(!S.f.copied)out("Hint: in the lab, USE KEY at the terminal, then type COPY.","dim");
else if(!S.f.scrubbed)out("Hint: type SCRUB to remove your traces.","dim");
else out("Hint: go up to the roof and SEND DATA with the burner. Did you HIDE NOTES? That choice changes the ending.","dim")}
function run(line){line=line.trim().toLowerCase();if(!line)return;out("> "+line,"cmd");hist.unshift(line);hi=-1;
var w=line.split(/\s+/),v=w[0],rest=w.slice(1).join(" ").replace(/^(the|a|an)\s+/,"");
if(v==="restart"){init();return}
if(S.done&&["help","hint","look","i","inventory"].indexOf(v)<0){out("The story is over. Type RESTART to play again.","dim");return}
S.m++;upd();
if(DIRS[v]&&!rest){go(DIRS[v]);return}
switch(v){
case"look":case"l":if(rest&&rest!=="around")exam(rest);else look();break;
case"go":case"walk":case"climb":if(DIRS[rest])go(DIRS[rest]);else if(rest==="stairs"||rest==="stair")go(S.r==="lobby"?"u":"d");else out("Go where? (north, south, east, west, up, down, out)","bad");break;
case"take":case"get":case"grab":take(rest.replace(/^up\s+/,""));break;
case"use":case"insert":case"swipe":case"plug":use(rest.split(/\s+(on|in|into|with|at)\s+/)[0]);break;
case"talk":case"speak":case"chat":talk(rest.replace(/^to\s+/,""));break;
case"stay":case"kiss":case"sleep":stay();break;
case"hide":case"burn":hide(rest);break;
case"copy":copy();break;
case"scrub":case"wipe":scrub();break;
case"send":case"upload":send();break;
case"examine":case"x":case"read":case"inspect":exam(rest);break;
case"inventory":case"i":case"inv":inv();break;
case"hint":hint();break;
case"help":case"?":out("Commands:\n  look, examine <thing>\n  go <north|south|east|west|up|down|out> (or n, s, e, w, u, d)\n  take <item>, use <item>, talk <person>, stay, hide <item>\n  at the terminal: copy, scrub. on the roof: send data\n  inventory, hint, restart\nThree endings. Your choices decide which one you get.","dim");S.m--;upd();break;
default:out("Unknown command. Type HELP.","bad");S.m--;upd()}}
document.getElementById("mute");b.textContent="sound: "+(m?"off":"on");b.setAttribute("aria-pressed",m?"true":"false");if(AU.master)AU.master.gain.value=m?0:0.5;if(AU.ctx&&AU.ctx.state==="suspended"&&!m)AU.ctx.resume()}
function out(t,c){sfx(c);var p=document.createElement("p");if(c)p.className=c;p.textContent=t;scr.appendChild(p);scr.scrollTop=scr.scrollHeight}
function upd(){stat.textContent="moves "+S.m+" | score "+S.sc+"/5"}
function pts(n,msg){S.sc+=n;out(msg,"good");upd()}
function init(){S={r:"alley",inv:[],items:{},m:0,sc:0,flags:{},done:false};for(var k in R)S.items[k]=R[k].i.slice();scr.textContent="";
out("The city died the night the signal dropped. You are a scavenger, and somebody left you a message: THE LAST POST IS STILL OUT THERE. FIND IT. UPLINK IT.","dim");
out("Type HELP if you are new here.","dim");look()}
function look(){var r=R[S.r];out(r.n,"room");out(r.d);var it=S.items[S.r];if(S.r==="market"&&!S.flags.crate)it=it.filter(function(x){return x!=="badge"});
if(it.length)out("You see: "+it.map(function(x){return IT[x].n}).join(", ")+".","dim")}
function has(x){return S.inv.indexOf(x)>-1}
function here(x){return S.items[S.r].indexOf(x)>-1}
function find(w){w=w.replace(/^(the|a|an)\s+/,"");var m={badge:"badge",cracked:"badge",floppy:"floppy",disk:"floppy",key:"floppy","floppy disk":"floppy",cell:"cell","power cell":"cell",power:"cell",battery:"cell",datacore:"datacore",core:"datacore"};return m[w]||w}
function go(d){var r=R[S.r],t=r.e[d];if(!t){out("You can't go that way.","bad");return}
if(S.r==="forum"&&d==="n"&&!S.flags.badge){out("The badge reader blinks red. You need a badge.","bad");return}
if(S.r==="morgue"&&d==="e"&&!S.flags.vault){out("The vault door is sealed. A keypad glows: ENTER PASSWORD.","bad");return}
if(S.r==="morgue"&&d==="d"){}
S.r=t;look()}
function take(w){w=find(w);if(!w){out("Take what?","bad");return}
if(w==="all"){out("One thing at a time.","bad");return}
if(!IT[w]){out("You don't see that here.","bad");return}
if(has(w)){out("You already have it.","bad");return}
if(!here(w)||(S.r==="market"&&w==="badge"&&!S.flags.crate)){out("You don't see that here.","bad");return}
if(w==="datacore"&&!S.flags.power){out("The glass case is sealed tight. Its lock is dead. It needs power.","bad");return}
S.items[S.r]=S.items[S.r].filter(function(x){return x!==w});S.inv.push(w);out("Taken: "+IT[w].n+".");
if(w==="datacore"){pts(1,"You lift the datacore. It hums against your chest. Now get it to the roof.")}
if(w==="floppy")pts(1,"+1 point: you pocket the UPLINK KEY floppy.")}
function use(a,b){a=find(a);if(!a){out("Use what?","bad");return}
if(!has(a)){out("You don't have that.","bad");return}
if(a==="badge"){if(S.r==="forum"){if(!S.flags.badge){S.flags.badge=1;out("The badge reader chirps green. The steel door grinds open to the north.","good");pts(1,"+1 point: Server Morgue unlocked.")}else out("The door is already open.");return}out("There is nothing to swipe it on here.","bad");return}
if(a==="cell"){if(S.r==="vault"){if(!S.flags.power){S.flags.power=1;S.inv=S.inv.filter(function(x){return x!=="cell"});out("You slot the power cell into the case's dock. The lock whirs and the glass slides open.","good")}else out("The case already has power.");return}out("It needs something to power. Maybe the vault.","bad");return}
if(a==="floppy"){if(S.r==="roof"){if(!has("datacore")){out("The uplink port accepts the disk, then asks for a datacore. You have nothing to send.","bad");return}S.flags.floppy=1;out("The uplink port swallows the floppy and blinks. KEY ACCEPTED. Waiting for the datacore.","good");if(has("datacore"))win();return}out("You can't use that here.","bad");return}
if(a==="datacore"){if(S.r==="roof"){if(!has("floppy")){out("The port wants an uplink key first. The datacore alone isn't enough.","bad");return}win();return}out("You can't use that here.","bad");return}
out("Nothing happens.","bad")}
function win(){if(S.done)return;S.done=true;S.sc+=1;upd();out("You plug the datacore into the uplink port. The antenna groans, then sings. For the first time in years the sky lights up with a single message, repeated to every dead screen on Earth:","good");out("THE LAST POST IS STILL HERE. THE WEB REMEMBERS.","room");out("Far below, the neon in the alley flickers back on, just for a moment.","good");out("YOU WIN. Moves: "+S.m+", score "+S.sc+"/5. Type RESTART to play again.","good")}
function openx(w){w=find(w);if(S.r==="market"&&(w==="crate"||w==="the crate")){if(!S.flags.crate){S.flags.crate=1;out("You pry the crate open. Inside, under foam, sits a cracked security badge.","good");S.items.market.push("badge")}else out("The crate is empty now.");return}
if(S.r==="forum"&&w==="door"){out(S.flags.badge?"It's already open.":"It won't budge. It needs a badge.","bad");return}
out("You can't open that.","bad")}
function exam(w){w=find(w);if(!w){look();return}
if(IT[w]&&(has(w)||here(w))){out(IT[w].d);return}
var m={crate:S.r==="market"?"A dented crate, taped shut. Something rattles inside.":"",terminal:{forum:"Every screen shows the same thread. The last reply, from a user called GHOST, reads: 'If they ever wipe the archive, the vault password is the name that I signed with.' The reply is signed: GHOST.",morgue:"A single wall terminal. A sticky note on it reads: THE VAULT DOOR LISTENS. SAY THE PASSWORD."}[S.r]||"",terminals:S.r==="forum"?"Every screen shows the same thread: WHO TOOK THE LAST POST? The last reply, from a user called GHOST, says the vault password is the name he signed with.":"",screens:S.r==="forum"?"Every screen shows the same thread: WHO TOOK THE LAST POST? The last reply is signed GHOST.":"",thread:S.r==="forum"?"The last reply is signed GHOST. 'If they wipe the archive, the vault password is the name I signed with.'":"",drone:S.r==="market"?"A rusted vendor drone. Its lens follows you. It doesn't talk, but it doesn't stop you either.":"",door:S.r==="forum"?"A steel door with a badge reader.":S.r==="morgue"?"A heavy vault door with a keypad. It seems to be listening.":"",keypad:S.r==="morgue"?"A keypad with a tiny speaker. It says: PASSWORD, SPOKEN.":"",case:S.r==="vault"?"A glass case. The datacore is inside, behind a dead lock with a power dock.":"",antenna:S.r==="roof"?"A tall antenna. It points at the satellites. It only needs something to send.":"",port:S.r==="roof"?"A rusted uplink port with a disk slot and a data socket.":"",generator:S.r==="power"?"An old generator. Muttering, but still alive.":"",sign:S.r==="alley"?"WELCOME TO THE WEB, in dead neon.":""};
if(m[w]){out(m[w]);return}out("You see nothing special.","bad")}
function inv(){out(S.inv.length?"You carry: "+S.inv.map(function(x){return IT[x].n}).join(", ")+".":"You carry nothing.")}
function say(w){if(S.r==="morgue"){if(/ghost/i.test(w)){if(!S.flags.vault){S.flags.vault=1;out("The keypad hums. A tiny voice says: 'Welcome back, GHOST.' The vault door unseals with a long hiss.","good");pts(1,"+1 point: Archive Vault open.")}else out("The door is already open.")}else out("The keypad stays quiet. Wrong word.","bad");return}
out("Your voice disappears into the rain.","dim")}
function hint(){if(S.done){out("You won. Type RESTART.");return}
if(!S.flags.crate&&!has("badge")&&!S.flags.badge)out("Hint: the market crate hides something useful. Try OPEN CRATE, then TAKE BADGE.","dim");
else if(!S.flags.badge)out("Hint: the badge reader is in the Forum Ruins.","dim");
else if(!S.flags.vault)out("Hint: read the forum screens (EXAMINE TERMINAL), then SAY the password at the vault door in the Server Morgue.","dim");
else if(!S.flags.power)out("Hint: the hatch below the morgue leads to power. Take the cell and use it in the vault.","dim");
else if(!has("datacore"))out("Hint: TAKE DATACORE in the vault.","dim");
else out("Hint: carry the floppy and datacore to the roof and USE them at the uplink port.","dim")}
function run(line){line=line.trim().toLowerCase();if(!line)return;out("> "+line,"cmd");hist.unshift(line);hi=-1;
var w=line.split(/\s+/),v=w[0],rest=w.slice(1).join(" ").replace(/^(the|a|an)\s+/,"");
if(v==="restart"){init();return}
if(S.done&&v!=="help"&&v!=="hint"&&v!=="look"&&v!=="i"&&v!=="inventory"){out("The game is over. Type RESTART to play again.","dim");return}
S.m++;upd();
if(DIRS[v]&&!rest){go(DIRS[v]);return}
switch(v){
case"look":case"l":if(rest&&rest!=="around")exam(rest);else look();break;
case"go":case"walk":case"move":case"climb":if(DIRS[rest])go(DIRS[rest]);else if(rest==="hatch"&&S.r==="morgue")go("d");else if(rest==="ladder"&&S.r==="power")go("u");else if(rest==="stair"||rest==="stairs")go(S.r==="vault"?"u":"d");else out("Go where? (north, south, east, west, up, down)","bad");break;
case"take":case"get":case"grab":case"pick":take(find(rest.replace(/^up\s+/,"")));break;
case"drop":out("Better hold on to what you find.","dim");break;
case"use":case"insert":case"swipe":case"plug":use(find(rest.split(/\s+(on|in|into|with)\s+/)[0]));break;
case"open":case"pry":openx(rest);break;
case"examine":case"x":case"read":case"inspect":exam(rest);break;
case"say":case"speak":case"type":say(rest);break;
case"inventory":case"i":case"inv":inv();break;
case"hint":hint();break;
case"help":case"?":out("Commands:\n  look, examine <thing>\n  go <north|south|east|west|up|down> (or just n, s, e, w, u, d)\n  take <item>, open <thing>, use <item>, say <word>\n  inventory, hint, restart\nGoal: find the last post and uplink it to the world.","dim");S.m--;upd();break;
default:out("Unknown command. Type HELP.","bad");S.m--;upd()}}
document.getElementById("f").addEventListener("submit",function(e){e.preventDefault();var v=inp.value;inp.value="";run(v)});
inp.addEventListener("keydown",function(e){if(e.key==="ArrowUp"){if(hi<hist.length-1){hi++;inp.value=hist[hi]}e.preventDefault()}else if(e.key==="ArrowDown"){if(hi>0){hi--;inp.value=hist[hi]}else{hi=-1;inp.value=""}e.preventDefault()}});
var ch=document.getElementById("chips");["look","inventory","hint","help","n","s","e","w","u","d"].forEach(function(c){var b=document.createElement("button");b.type="button";b.textContent=c;b.addEventListener("click",function(){run(c);inp.focus()});ch.appendChild(b)});
document.getElementById("screen").addEventListener("click",function(){inp.focus()});
window.__run=run;window.__state=function(){return S};
document.getElementById("mute").addEventListener("click",function(){auStart();setMute(!AU.muted);inp.focus()});
setMute(AU.muted);
function first(){auStart();if(AU.ctx&&AU.ctx.state==="suspended")AU.ctx.resume()}
document.addEventListener("keydown",function(e){first();if(e.key==="Enter")click(true);else if(e.key.length===1||e.key==="Backspace"||e.key===" ")click(false)});
document.addEventListener("pointerdown",first);
window.__au=AU;
init();
})();
