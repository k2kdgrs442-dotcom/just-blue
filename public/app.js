const categories = [
  {id:"photo",name:"Фото",icon:"🖼️",sub:["Обои","Аватарки","Баннеры","Другое"]},
  {id:"video",name:"Видео",icon:"🎞️",sub:["Эдиты","4K 120fps"]},
  {id:"gif",name:"GIF",icon:"✨",sub:["Анимации"]},
  {id:"music",name:"Музыка",icon:"🎧",sub:["Обычная","Фонк","Саундтреки","Спокойная"]},
  {id:"text",name:"Текст",icon:"📝",sub:["Ссылки","Оформление"]},
  {id:"themes",name:"Темы Telegram",icon:"🎨",sub:["Светлые","Голубые","Минимализм"]},
  {id:"languages",name:"Языки Telegram",icon:"🌐",sub:["Языки"]}
];
const key="justBlueMaterialsV2", favKey="justBlueFavoritesV2";
let selected="all", favoritesOnly=false;
const $=s=>document.querySelector(s);
const safeRead=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))||f}catch{return f}};
let materials=safeRead(key,[]);
let favorites=safeRead(favKey,[]);
const categoryName=id=>categories.find(c=>c.id===id)?.name||id;
function save(){localStorage.setItem(key,JSON.stringify(materials));localStorage.setItem(favKey,JSON.stringify(favorites))}
function renderCategories(){
  $("#categories").innerHTML=categories.map(c=>`<button class="category-card ${selected===c.id?"selected":""}" data-category="${c.id}"><span class="cat-icon">${c.icon}</span><span class="cat-name">${c.name}<small class="cat-count">${materials.filter(m=>m.category===c.id).length} материалов</small></span></button>`).join("");
  $("#adminCategory").innerHTML=categories.map(c=>`<option value="${c.id}">${c.name}</option>`).join("");
}
function renderChips(){
  const c=categories.find(x=>x.id===selected);
  const items=c?["Все",...c.sub]:["Все категории"];
  $("#chips").innerHTML=items.map((x,i)=>`<button class="chip ${i===0?"active":""}" data-sub="${i===0?"all":x}">${x}</button>`).join("");
}
function render(){
  renderCategories();renderChips();
  const q=$("#searchInput").value.trim().toLowerCase();
  const list=materials.filter(m=>(selected==="all"||m.category===selected)&&(!favoritesOnly||favorites.includes(m.id))&&(!q||[m.title,m.description,...(m.tags||[])].join(" ").toLowerCase().includes(q)));
  $("#listTitle").textContent=favoritesOnly?"Избранное":selected==="all"?"Новое и интересное":categoryName(selected);
  $("#materials").innerHTML=list.map(m=>`<article class="material-card"><div class="material-image" ${m.image?`style="background-image:url('${escapeAttr(m.image)}')"`:""}>${m.image?"":"✦"}</div><div class="material-info"><h3>${escapeHtml(m.title)}</h3><p>${escapeHtml(m.description||categoryName(m.category))}</p><div class="material-actions"><button class="favorite-button" data-fav="${m.id}" aria-label="Избранное">${favorites.includes(m.id)?"♥":"♡"}</button>${m.url?`<a class="open-link" href="${escapeAttr(m.url)}" target="_blank" rel="noopener">Открыть ↗</a>`:"<span class='open-link'>JUST BLUE</span>"}</div></div></article>`).join("");
  $("#emptyNote").hidden=list.length>0;
  $("#emptyNote").textContent=favoritesOnly?"В избранном пока ничего нет. Нажми ♡ на карточке материала.":"Здесь пока нет материалов. Их можно добавить через управление библиотекой.";
}
function escapeHtml(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function escapeAttr(s=""){return escapeHtml(s)}
$("#categories").addEventListener("click",e=>{const b=e.target.closest("[data-category]");if(!b)return;selected=b.dataset.category;favoritesOnly=false;render()});
$("#materials").addEventListener("click",e=>{const b=e.target.closest("[data-fav]");if(!b)return;const id=b.dataset.fav;favorites=favorites.includes(id)?favorites.filter(x=>x!==id):[...favorites,id];save();render()});
$("#searchInput").addEventListener("input",render);
$("#clearSearch").addEventListener("click",()=>{$("#searchInput").value="";render()});
$("#clearFilter").addEventListener("click",()=>{selected="all";favoritesOnly=false;render()});
$(".bottom-nav").addEventListener("click",e=>{const b=e.target.closest("[data-tab]");if(!b)return;document.querySelectorAll(".nav-item").forEach(x=>x.classList.toggle("active",x===b));if(b.dataset.tab==="home"){selected="all";favoritesOnly=false;render()}if(b.dataset.tab==="favorites"){selected="all";favoritesOnly=true;render()}if(b.dataset.tab==="search"){favoritesOnly=false;$("#searchInput").scrollIntoView({behavior:"smooth",block:"center"})}});
$("#openAdmin").addEventListener("click",()=>$("#adminModal").hidden=false);
$("#closeAdmin").addEventListener("click",()=>$("#adminModal").hidden=true);
$("#adminModal").addEventListener("click",e=>{if(e.target.id==="adminModal")$("#adminModal").hidden=true});
$("#materialForm").addEventListener("submit",e=>{e.preventDefault();const f=new FormData(e.currentTarget);const m={id:"JB-"+Date.now(),title:f.get("title").trim(),category:f.get("category"),description:f.get("description").trim(),url:f.get("url").trim(),image:f.get("image").trim(),tags:f.get("tags").split(",").map(x=>x.trim()).filter(Boolean),createdAt:new Date().toISOString()};materials.unshift(m);save();e.currentTarget.reset();render();$("#adminMessage").textContent="Материал добавлен в этом браузере.";});
$("#exportData").addEventListener("click",()=>{const blob=new Blob([JSON.stringify({materials,favorites},null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="just-blue-catalog.json";a.click();URL.revokeObjectURL(a.href)});
$("#resetData").addEventListener("click",()=>{if(!confirm("Удалить все материалы, добавленные в этом браузере?"))return;materials=[];favorites=[];save();render();$("#adminMessage").textContent="Локальные материалы очищены."});
$("#profileButton").addEventListener("click",()=>alert("Профиль пользователя подключим на следующем этапе."));
render();
if(window.Telegram?.WebApp){Telegram.WebApp.ready();Telegram.WebApp.expand();}