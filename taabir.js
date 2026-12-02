const $=id=>document.getElementById(id), KEY='taabir-book-20261117';
const bank=TAABIR_LESSONS.flatMap(l=>l.questions.map((q,i)=>({...q,id:l.id+'-'+i,lesson:l.id,title:l.title})));
const importantQuestions = TAABIR_IMPORTANT.map((question, index) => ({
  ...question,
  id: 'important-' + (index + 1),
  title: TAABIR_LESSONS.find(lesson => lesson.id === question.lesson).title,
}));
const questionsById = new Map([...bank, ...importantQuestions].map(q => [q.id, q]));
const startImportant = () => start(importantQuestions.map(q => q.id));
let state=null;
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){}}
function saved(){try{return JSON.parse(localStorage.getItem(KEY))}catch(e){return null}}
function screen(id){['home','quiz','result'].forEach(x=>$(x).hidden=x!==id);window.scrollTo(0,0)}
function home(){screen('home');const old=saved();$('resume').hidden=!(old&&old.ids&&old.index<old.ids.length)}
function start(ids){state={ids,index:0,answers:{},orders:{}};save();render()}
function render(){if(state.index>=state.ids.length){finish();return}screen('quiz');const q=questionsById.get(state.ids[state.index]);const answer=state.answers[q.id];$('count').textContent=`السؤال ${state.index+1} من ${state.ids.length}`;$('progress').max=state.ids.length;$('progress').value=state.index;$('lesson').textContent=`الدرس ${q.lesson}: ${q.title}`;$('question').textContent=q.q;if(!state.orders[q.id])state.orders[q.id]=shuffle(q.o);$('options').replaceChildren();state.orders[q.id].forEach((option,i)=>{const b=document.createElement('button');b.className='option';b.textContent=['أ','ب','ج','د'][i]+' — '+option;b.disabled=answer!==undefined;if(answer!==undefined){if(option===q.a)b.classList.add('correct');else if(option===answer)b.classList.add('wrong')}b.onclick=()=>{if(state.answers[q.id]!==undefined)return;state.answers[q.id]=option;save();render()};$('options').append(b)});$('feedback').hidden=answer===undefined;$('next').hidden=answer===undefined;if(answer!==undefined){$('feedback').replaceChildren();const p=document.createElement('p');p.textContent=(answer===q.a?'إجابة صحيحة. ':'إجابة غير صحيحة. ')+'الصواب: '+q.e;const small=document.createElement('p');small.className='muted';small.textContent=q.source;$('feedback').append(p,small)}$('next').textContent=state.index===state.ids.length-1?'عرض النتيجة':'السؤال التالي';save()}
function finish(){screen('result');const wrong=state.ids.filter(id=>state.answers[id]!==questionsById.get(id).a);$('result').replaceChildren();const h=document.createElement('h2');h.textContent=`النتيجة: ${state.ids.length-wrong.length} / ${state.ids.length}`;$('result').append(h);const actions=document.createElement('div');actions.className='actions';[['إعادة المراجعة',()=>start([...state.ids])],['قائمة الدروس',home],...(wrong.length?[['إعادة الأخطاء فقط',()=>start(wrong)]]:[])].forEach(([text,fn])=>{const b=document.createElement('button');b.textContent=text;b.onclick=fn;actions.append(b)});$('result').append(actions);wrong.forEach(id=>{const q=questionsById.get(id),div=document.createElement('div');div.className='review';for(const text of [q.q,'إجابتك: '+state.answers[id],'الصواب: '+q.a]){const p=document.createElement('p');p.textContent=text;div.append(p)}$('result').append(div)});save()}
TAABIR_LESSONS.forEach(l=>{const b=document.createElement('button');b.className='lesson card';const title=document.createElement('b');title.textContent=`الدرس ${l.id} — ${l.title}`;const span=document.createElement('span');span.textContent='١٠ أسئلة · ص '+l.pages;b.append(title,span);b.onclick=()=>start(bank.filter(q=>q.lesson===l.id).map(q=>q.id));$('lessons').append(b)});
$('all').onclick=()=>start(bank.map(q=>q.id));$('resume').onclick=()=>{state=saved();render()};$('back').onclick=home;$('next').onclick=()=>{state.index++;save();render()};$('important').onclick = startImportant;
home();
const params = new URLSearchParams(location.search);
const requestedLesson = Number(params.get('lesson'));
if (params.get('quiz') === 'important') {
  startImportant();
} else if (TAABIR_LESSONS.some(lesson => lesson.id === requestedLesson)) {
  start(bank.filter(q => q.lesson === requestedLesson).map(q => q.id));
}
