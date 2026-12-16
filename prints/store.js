'use strict';
const grid=document.querySelector('.grid'), cards=[...grid.querySelectorAll('.card')];
const cart=document.querySelector('#cart'), lightbox=document.querySelector('#lightbox');
const opener=document.querySelector('#open-cart'), count=document.querySelector('#item-count'), status=document.querySelector('#status');
const list=document.querySelector('.cart-list'), empty=document.querySelector('#empty'), request=document.querySelector('#request');
const key='abba-print-selection-v1';
const subtotal=document.querySelector('#subtotal');
const money=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0,minimumFractionDigits:0});
const catalog=new Map(cards.map(c=>[c.dataset.id,c]));
function priceFor(id,size){return Number([...catalog.get(id).querySelector('select').options].find(o=>o.value===size).dataset.price);}
let selected=[];
try{
 const restored=JSON.parse(localStorage.getItem(key)||'[]');
 if(Array.isArray(restored)) selected=restored.filter(x=>x&&catalog.has(x.id)&&Array.from(catalog.get(x.id).querySelector('select').options).some(o=>o.value===x.size)).slice(0,32);
}catch{}
function cleanSave(){try{localStorage.setItem(key,JSON.stringify(selected));}catch{}}
function render(){
 count.textContent=String(selected.length);list.replaceChildren();
 const total=selected.reduce((sum,{id,size})=>sum+priceFor(id,size),0);
 subtotal.hidden=!selected.length;
 subtotal.textContent='Print subtotal: '+money.format(total)+' (before shipping and tax)';
 selected.forEach(({id,size},i)=>{
  const title=catalog.get(id).querySelector('h2').textContent;
  const li=document.createElement('li');li.className='cart-line';
  const name=document.createElement('span');name.textContent=title+' · '+size+' · '+money.format(priceFor(id,size));
  const b=document.createElement('button');b.type='button';b.textContent='Remove';b.setAttribute('aria-label','Remove '+title+' '+size);
  b.addEventListener('click',()=>{selected.splice(i,1);cleanSave();render();const next=list.querySelectorAll('button')[i];(next||list.querySelector('button')||cart.querySelector('.close')).focus();});
  li.append(name,b);list.append(li);
 });
 request.hidden=!selected.length;empty.hidden=!!selected.length;
 const order=selected.map(({id,size})=>'- '+catalog.get(id).querySelector('h2').textContent+' ('+size+') · '+money.format(priceFor(id,size))).join('\n');
 const body='Hi Noah,\n\nCould you confirm availability and the total for the following unframed prints?\n'+order+'\n\nPrint subtotal: '+money.format(total)+' (before shipping and tax)\n\nShip to ZIP/postcode:\n\nThank you!';
 request.href='mailto:noah@abba-photo.com?subject='+encodeURIComponent('Abba Photo print request')+'&body='+encodeURIComponent(body);
}
document.querySelector('.filters').addEventListener('click',e=>{
 const b=e.target.closest('button[data-filter]');if(!b)return;
 document.querySelectorAll('.filters button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 cards.forEach(c=>c.hidden=b.dataset.filter!=='All'&&c.dataset.group!==b.dataset.filter);
 status.textContent=cards.filter(c=>!c.hidden).length+' photographs shown.';
});
grid.addEventListener('click',e=>{
 const view=e.target.closest('.picture');const c=e.target.closest('.card');if(!c)return;
 if(view){
  const original=view.querySelector('img'), img=lightbox.querySelector('img');img.src=original.currentSrc||original.src;img.alt=original.alt;
  lightbox.querySelector('h2').textContent=c.querySelector('h2').textContent;lightbox.showModal();return;
 }
 if(!e.target.closest('.add'))return;
 const size=c.querySelector('select').value,id=c.dataset.id;
 if(!selected.some(x=>x.id===id&&x.size===size)&&selected.length<32){selected.push({id,size});cleanSave();render();}
 status.textContent=c.querySelector('h2').textContent+' is in your selection.';cart.showModal();
});
opener.addEventListener('click',()=>cart.showModal());
document.querySelectorAll('dialog .close').forEach(b=>b.addEventListener('click',()=>b.closest('dialog').close()));
render();
