/* Ajuda do portal: janela de boas-vindas, passeio pela pagina, passo a passo do convite e perguntas.
 * index.html chama HWHelp.mount(ganchos) uma vez e HWHelp.page(projeto | null) sempre que desenha a tela. */
const HWHelp=(()=>{
const $=i=>document.getElementById(i),E=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
let H,P=null,first=true,T=null;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,seen=k=>{try{return localStorage.getItem(k)}catch(e){return'1'}},mark=k=>{try{localStorage.setItem(k,'1')}catch(e){}};
document.head.append(E('style',{textContent:`
#hb{border:1px solid #ffffff66}.top button{white-space:nowrap}.top .in>div{display:flex;gap:8px;align-items:center}
#hw,#hh{background:#fff;color:var(--ink);border-radius:10px;padding:0}#hw{width:min(520px,94vw);padding:30px 28px;margin:auto}#hw h2{font-size:36px}#hw p{margin:10px 0 0}#hw .row,#hh .row{margin-top:20px}#hw button,#hh button{margin:0;background:var(--green);color:#fff}#hw button.alt,#hh button.alt{background:#fff;color:var(--green)}
#hh{width:min(480px,100vw);height:100dvh;max-width:100vw;max-height:100dvh;margin:0 0 0 auto;border-radius:0}#hh[open]{display:flex;flex-direction:column}
#hh .hd{display:flex;align-items:center;justify-content:space-between;gap:12px;background:var(--green);color:var(--cream);padding:14px 20px}#hh .hd h2{font-size:30px}#hh .hd button{background:none;border-color:#ffffff66}
#hh .bd{overflow:auto;flex:1;padding:20px}#hh .bd>p{margin:0 0 14px;color:var(--mut)}#hh .go{display:grid;gap:10px;margin-bottom:24px}#hh .go button{justify-content:flex-start;text-align:left;padding:12px 16px;line-height:1.3}
#hh details{border-top:1px solid var(--line)}#hh details:last-of-type{border-bottom:1px solid var(--line)}#hh summary{cursor:pointer;font-weight:600;padding:14px 30px 14px 0;list-style:none;position:relative}#hh summary::-webkit-details-marker{display:none}#hh summary::after{content:"";position:absolute;right:6px;top:20px;width:9px;height:9px;border:solid var(--green);border-width:0 2px 2px 0;transform:rotate(45deg)}#hh details[open] summary::after{transform:rotate(225deg);top:25px}
#hh details div{padding:0 0 16px;color:#33403a}#hh details p{margin:0 0 8px}#hh h3{font-size:25px;margin:26px 0 8px}#hh .find{margin:0 0 14px;max-width:none}
#tv{position:fixed;inset:0;z-index:20}#th{position:fixed;border-radius:8px;box-shadow:0 0 0 200vmax #0c130fb8;outline:3px solid var(--gold);pointer-events:none}
#tc{position:fixed;left:50%;transform:translateX(-50%);bottom:18px;width:min(540px,calc(100vw - 24px));background:#fff;color:var(--ink);border-radius:10px;padding:18px 22px 20px;box-shadow:0 8px 40px #0007}#tc small{color:var(--mut);font-size:15px}#tc h2{font-size:28px;margin-top:2px}#tc p{margin:6px 0 0}#tc .row{margin-top:16px}#tc .row span{flex:1}
@media(max-width:600px){#tc{padding:14px 16px 16px}#tc h2{font-size:25px}#tc button{padding:0 14px}}
#login details{color:var(--mut)}#login summary{cursor:pointer;color:var(--green);font-weight:600;min-height:44px;display:flex;align-items:center;text-decoration:underline;text-underline-offset:3px}#login details ul{margin:4px 0 0;padding-left:20px;display:grid;gap:8px}`}));

/* ---------- passeio ---------- */
const sec=s=>document.querySelector('#app '+s);
function steps(p){
 const g=p.role==='guest',c=p.role==='company',L=[];const add=(el,h,t)=>{if(el)L.push({el,h,t})};
 add(sec('.now'),'Where your project is','The gold dot is the phase we are in now. When we set a date, it shows here too.');
 add(sec('.three'),'See it in 3D','Open the realistic picture, look around in 360, or turn the 3D model and tap a door to open it.');
 add(sec('.appr'),'Your approval','When we need a yes, it shows here. You can approve, or ask for changes and tell us what to fix.'+(g?' '+p.company+' gives the final approval.':''));
 add([...document.querySelectorAll('#app .cli')].find(x=>x.id!=='client'),'Your documents','Download the drawings here. '+(p.released?'Your complete set is open.':'You start with a preliminary copy. The complete drawings open after approval and deposit.'));
 if(c)add($('client'),'Share with your client','Give your client their own access to this project only. They never see your messages or your other projects.');
 add($('msgs'),'Talk to us','Ask a question or send photos. Our office gets it and answers here.'+(c?' Your client cannot read this.':''));
 add(sec('.ups'),'Updates','News and photos from our shop, newest first.');
 L.push({el:$('hb'),h:'Help is always here',t:'Open it any time to take this tour again or to find an answer.'});
 return L}
const invSteps=()=>[
 {el:$('client'),h:'Invite your client',t:'This area is on every project page. Each invitation opens this one project only.'},
 {el:()=>$('inv').querySelector('[name=nm]').parentNode,h:'Their name',t:'Write your client’s name. It shows next to their answers.'},
 {el:()=>$('inv').querySelector('[name=em]').parentNode,h:'Their email',t:'We send the invitation to this address, and they sign in with it.'},
 {el:()=>$('inv').querySelector('[name=ap]').parentNode,h:'Can they approve?',t:'Leave it checked if you want their answer too. You still give the final approval.'},
 {el:()=>$('inv').querySelector('[name=up]').parentNode,h:'Shop photos and updates',t:'Check this only if you want them to follow the work in our shop.'},
 {el:()=>$('inv').querySelector('.row button'),h:'Send it',t:'Your client gets an email with their own Client ID. After that you can change what they see, send it again, or remove their access.',end:'Fill it in now'}];
function place(){if(!T)return;const e=T.box,r=e.getBoundingClientRect(),cT=T.card.getBoundingClientRect().top-14,t=Math.max(6,r.top-6),b=Math.max(t+44,Math.min(cT,r.bottom+6)),l=Math.max(6,r.left-6),w=Math.min(innerWidth-6,r.right+6)-l;Object.assign(T.hole.style,{top:t+'px',left:l+'px',width:w+'px',height:b-t+'px'})}
function show(i){
 const s=T.L[i],e=typeof s.el==='function'?s.el():s.el;if(!e||!e.isConnected){stop();return}T.i=i;T.box=e;
 const last=i===T.L.length-1,nx=E('button',{textContent:last?(s.end||'Done'):'Next',onclick(){last?stop(true):show(i+1)}});
 T.card.replaceChildren(E('small',{textContent:(i+1)+' of '+T.L.length}),E('h2',{textContent:s.h}),E('p',{textContent:s.t}),E('div',{className:'row'},E('button',{className:'alt',textContent:last?'Close':'Skip',hidden:last&&!s.end,onclick(){stop()}}),E('span'),...(i?[E('button',{className:'alt',textContent:'Back',onclick(){show(i-1)}})]:[]),nx));
 T.card.setAttribute('aria-label',s.h);const r=e.getBoundingClientRect(),room=innerHeight-T.card.offsetHeight-40;
 if(!e.closest('.top'))scrollTo({top:scrollY+r.top-(r.height<room?Math.max(24,(room-r.height)/2):24),behavior:calm?'auto':'smooth'});else scrollTo({top:0,behavior:calm?'auto':'smooth'});nx.focus({preventScroll:true});place()}
function start(L,done){
 stop();const hole=E('div',{id:'th'}),card=E('div',{id:'tc',role:'dialog'}),v=E('div',{id:'tv'},hole,card);card.setAttribute('aria-modal','true');card.setAttribute('aria-live','polite');T={L,hole,card,v,done,loop:0};document.body.append(v);
 v.addEventListener('keydown',e=>{if(e.key==='Escape')stop();if(e.key==='Tab'){const b=[...card.querySelectorAll('button:not([hidden])')],i=b.indexOf(document.activeElement);e.preventDefault();b[(i+(e.shiftKey?b.length-1:1))%b.length].focus()}});
 const tick=()=>{if(!T||T.v!==v)return;place();requestAnimationFrame(tick)};show(0);tick()}
function stop(ok){if(!T)return;const d=T.done;T.v.remove();T=null;if(d)d(ok);else if($('hb'))$('hb').focus({preventScroll:true})}
function tour(){
 if(P)return start(steps(P));
 const c=sec('.cards .pc');if(!c)return;
 start([{el:sec('.cards'),h:'Your projects',t:'Each card is one project, with its phase and anything that needs you. Next, we open the first one.',end:'Open it'}],ok=>{if(ok){H.open(c);setTimeout(()=>P&&start(steps(P)),60)}})}
function inviteTour(){
 if(!P||P.role!=='company'){const q=H.projects().find(x=>x.role==='company');if(!q)return;location.hash=q.id;return setTimeout(()=>P&&inviteTour(),80)}
 H.form();start(invSteps(),ok=>{if(ok)$('inv').querySelector('[name=nm]').focus()})}

/* ---------- perguntas ---------- */
function faq(role,co){
 const g=role==='guest',c=role==='company',Q=[];const q=(h,...a)=>Q.push({h,a});
 if(c){
  q('How do I invite my client?','Open the project, go to "Share with your client" and choose "Invite my client". Write their name and email and send. They get their own Client ID by email.');
  q('What does my client see?','Only the project you shared: the 3D view, the drawings and the current phase. Shop photos and updates show only if you turn them on.','They never see your messages with Heartwood, your other projects or your account.');
  q('Who gives the final approval, my client or us?','You do. If you let your client answer, their answer shows next to yours, but the job moves ahead only with your approval.');
  q('Can I change or remove my client’s access?','Yes, any time, in "Share with your client". You can make them view only, hide shop updates, send the invitation again or remove the access.');
  q('My client has more than one project with us. What do I do?','Open each project and invite them there. Each invitation opens only that project.');
  q('How do I add someone from our team?','Send us their name and email in Messages. Each person signs in with their own email, and everyone on your team sees all of your projects and messages.')}
 q('How do I know there is something new?','When we email you about your project, the email has a button that opens this page.'+(g?'':' New messages and approvals also show at the top of the project.'));
 q('How do I approve or ask for changes?','Open the project and go to "Approvals". Choose "Approve", or "Ask for changes" and tell us what to fix.'+(g?' '+co+' gives the final approval.':''),'If the design changes later, we ask you again.');
 q('How do I use the 3D view?','Choose "Open the 3D view". "Picture" is the realistic image, "Look around" lets you turn in every direction, and "3D model" lets you walk around the cabinets.','In the 3D model, drag to turn, pinch or scroll to zoom, and tap a door or drawer to open it.');
 q('Are the pictures exactly what I will get?','They are very close, but colors, wood grain, decor and appliances are approximate. Your signed shop drawings are what we build from.');
 q('Why do my drawings have a watermark?','Before approval and deposit, you get preliminary copies, with cabinet sizes left out. After that, the complete drawings open in the same place.');
 if(!g)q('How do I send photos?','Go to "Messages", choose "Add photos" and pick up to 4 at a time. Then choose "Send message".');
 if(!g)q('Who reads my messages?',c?'Our office and everyone on your team. Your client cannot read them.':'Only our office. For anything urgent, please call 781-588-2034.');
 q('How do I sign in again, or on my phone?','Use the link in your invitation, with the same email and Client ID. This device keeps you signed in for up to 30 days. On a shared computer, choose "Sign out" when you finish.');
 q('I lost my Client ID.',g?'Ask '+co+' to send your invitation again.':'Look for the invitation email from Heartwood Millwork, also in spam. You can also call us at 781-588-2034.');
 return Q}
function open(){
 const d=$('hh'),any=P||H.projects()[0]||{role:'client'},role=any.role,c=role==='company',Q=faq(role,any.company),list=E('div'),f=E('input',{type:'search',className:'find',placeholder:'Search, for example: approve',ariaLabel:'Search the questions'});
 const draw=()=>{const w=f.value.trim().toLowerCase().split(/\s+/).filter(Boolean),R=Q.filter(x=>w.every(k=>(x.h+' '+x.a.join(' ')).toLowerCase().includes(k)));list.replaceChildren(...(R.length?R.map(x=>E('details',{open:!!w.length&&R.length<3},E('summary',{textContent:x.h}),E('div',{},...x.a.map(t=>E('p',{textContent:t}))))):[E('p',{textContent:'We did not find that here. Please ask us below.'})]))};f.oninput=draw;draw();
 const run=fn=>()=>{d.close();fn()},ms=P&&P.role!=='guest';
 d.replaceChildren(E('div',{className:'hd'},E('h2',{textContent:'Help',id:'hht'}),E('button',{textContent:'Close',onclick:()=>d.close()})),E('div',{className:'bd'},E('div',{className:'go'},E('button',{textContent:'Show me around this page',onclick:run(tour)}),...(c?[E('button',{className:'alt',textContent:'Show me how to invite my client',onclick:run(inviteTour)})]:[])),E('h3',{textContent:'Questions',style:'margin-top:0'}),f,list,E('h3',{textContent:'Still need help?'}),E('p',{textContent:role==='guest'?'Ask '+any.company+', or call Heartwood Millwork at 781-588-2034.':'We are happy to help you.'}),E('div',{className:'row',style:'margin-top:0'},...(ms?[E('button',{textContent:'Write a message',onclick:run(()=>{const m=$('msgs');m.scrollIntoView({behavior:calm?'auto':'smooth'});$('mt').focus({preventScroll:true})})})]:[]),E('a',{className:'btn',href:'tel:+17815882034',textContent:'Call 781-588-2034',style:ms?'background:#fff;color:var(--green)':''}))));
 d.showModal()}
function welcome(role){
 const d=$('hw'),c=role==='company',n=(H.name()||'').split(/[\s(]/)[0];
 d.replaceChildren(E('h2',{id:'hwt',textContent:c||!n?'Welcome to your portal':'Welcome, '+n}),E('p',{textContent:c?'Follow each project, approve designs, and give your own clients access to the project you choose.':role==='guest'?'Here you can see the design, the drawings and the progress of your project.':'Follow your project, see it in 3D, approve the design and talk to us, all in one place.'}),E('p',{textContent:'Want a quick look at how it works? It takes about a minute.'}),E('div',{className:'row'},E('button',{textContent:'Show me around',onclick(){d.close();tour()}}),E('button',{className:'alt',textContent:'Not now',onclick(){d.close();H.note('You can find Help at the top of the page any time.')}})));
 d.showModal()}
return{
 mount(h){H=h;const o=$('out'),b=E('button',{className:'q',id:'hb',type:'button',textContent:'Help',hidden:true,onclick:open});const w=E('div');o.before(w);w.append(b,o);
  for(const[i,l]of[['hw','hwt'],['hh','hht']]){const d=E('dialog',{id:i});d.setAttribute('aria-labelledby',l);d.addEventListener('click',e=>{if(e.target===d&&i==='hh')d.close()});document.body.append(d)}
  addEventListener('hashchange',()=>{if(T&&!T.done)stop()});
  if(!h.owner)$('f').append(E('details',{},E('summary',{textContent:'I need help signing in'}),E('ul',{},...['Use the same email address where you got the invitation.','Your Client ID is in that email. It starts with HM and has 8 numbers.','No email? Look in spam for Heartwood Millwork.','After several wrong tries, wait 15 minutes and try again.'].map(t=>E('li',{textContent:t})))))},
 view(on){$('hb').hidden=!on},
 page(p){P=p;if(T&&!T.L[0].el.isConnected)stop();if(!first||H.owner)return;first=false;const r=(p||H.projects()[0]||{}).role;if(!r||seen('hwHelp:'+r))return;mark('hwHelp:'+r);welcome(r)}}
})();
