let tab="dashboard",products=[],categories=[],isAuthenticated=false,idleTimer,lastActivityPing=0,currentUser=null,storeName="Loja",storeLocale="pt-BR",storeCurrency="BRL",storeTimeZone="UTC";
const idleTimeoutMs=15*60*1000;
const tabRoutes={dashboard:"/admin/dashboard",orders:"/admin/orders",history:"/admin/history",products:"/admin/products",categories:"/admin/categories",reports:"/admin/reports",settings:"/admin/settings",account:"/admin/account",backup:"/admin/backup"};
const tabTitles={dashboard:"Dashboard",orders:"Pedidos",history:"Histórico de pedidos",reports:"Relatórios",account:"Minha Conta",products:"Produtos",categories:"Categorias",settings:"Loja e contato",backup:"Backup de dados"};
function tabFromPath(){return Object.keys(tabRoutes).find(key=>tabRoutes[key]===location.pathname)||"dashboard"}
function setActiveTab(nextTab,updateUrl=false){
 tab=tabRoutes[nextTab]?nextTab:"dashboard";
 document.querySelectorAll("[data-tab]").forEach(button=>button.classList.toggle("active",button.dataset.tab===tab));
 document.querySelector("#adminTitle").textContent=tabTitles[tab];
 document.title=`${tabTitles[tab]} — ${storeName}`;
 if(updateUrl&&location.pathname!==tabRoutes[tab])history.pushState({tab},"",tabRoutes[tab]);
 document.body.classList.remove("menu-open");
 document.querySelector("#menuToggle").setAttribute("aria-expanded","false");
 if(isAuthenticated)loadTab();
}
async function api(url,options={}){
 let response;
 try{response=await fetch(url,{...options,headers:{...(options.body?{"Content-Type":"application/json"}:{}),...(options.headers||{})}})}
 catch(error){if(error instanceof TypeError)throw new Error("Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.");throw error}
 if(response.status===401&&!["/api/auth/login","/api/auth/me","/api/auth/logout"].includes(url)){expireSession();throw new Error("Sua sessão expirou. Entre novamente.")}
 if(!response.ok){const data=await response.json().catch(()=>({}));throw new Error(data.error||"Erro na operação")}
 return response.status===204?null:response.json();
}
const storeProfileReady=api("/api/catalog").then(data=>{
 const store=window.applyStoreProfile(data.storeProfile);
 storeName=store.name;storeLocale=store.locale;storeCurrency=store.currency;storeTimeZone=store.timeZone;
 document.title=`${tabTitles[tab]} — ${storeName}`;
}).catch(error=>console.error("Não foi possível carregar a identidade da loja.",error));

async function checkAuth(){
 try{
  currentUser=await api("/api/auth/me");
  setActiveTab(tabFromPath());
  if(location.pathname==="/admin"||location.pathname==="/admin/login")history.replaceState({tab},"",tabRoutes[tab]);
  showAdmin();
 }catch(error){
  showLogin();
  if(error instanceof TypeError||error.message!=="Não autenticado")document.querySelector("#loginError").textContent=error.message||"Não foi possível validar sua sessão.";
 }
}
function setUserIdentity(){
 const name=currentUser?.name||"Administrador",username=currentUser?.username||"admin",initial=(name.trim()[0]||"A").toUpperCase();
 document.querySelector("#sidebarUserName").textContent=name;
 document.querySelector("#sidebarUsername").textContent=`@${username}`;
 document.querySelector("#sidebarAvatar").textContent=initial;
 document.querySelector("#topbarUserName").textContent=name;
 document.querySelector("#topbarAvatar").textContent=initial;
}
function showLogin(){isAuthenticated=false;clearTimeout(idleTimer);document.body.classList.remove("menu-open");document.querySelector("#loginView").style.removeProperty("display");document.querySelector("#adminView").classList.remove("open");if(location.pathname!=="/admin/login")history.replaceState(null,"","/admin/login"+(new URLSearchParams(location.search).has("expired")?"?expired=1":""));if(new URLSearchParams(location.search).has("expired"))document.querySelector("#loginError").textContent="Sessão encerrada após 15 minutos sem atividade. Entre novamente."}
function showAdmin(){isAuthenticated=true;document.querySelector("#loginView").style.display="none";document.querySelector("#adminView").classList.add("open");setUserIdentity();resetIdleTimer();loadTab()}
function expireSession(){if(!isAuthenticated)return;isAuthenticated=false;clearTimeout(idleTimer);fetch("/api/auth/logout",{method:"POST",keepalive:true}).finally(()=>location.replace("/admin/login?expired=1"))}
function resetIdleTimer(){clearTimeout(idleTimer);idleTimer=setTimeout(expireSession,idleTimeoutMs)}
async function recordActivity(){if(!isAuthenticated)return;resetIdleTimer();if(Date.now()-lastActivityPing<60_000)return;lastActivityPing=Date.now();try{const response=await fetch("/api/auth/activity",{method:"POST"});if(response.status===401)expireSession()}catch(error){console.error("Não foi possível renovar a sessão:",error)}}
["pointerdown","keydown","touchstart","scroll"].forEach(eventName=>document.addEventListener(eventName,recordActivity,{passive:true}));
document.querySelector("#loginForm").addEventListener("submit",async e=>{
 e.preventDefault();document.querySelector("#loginError").textContent="";
 try{currentUser=await api("/api/auth/login",{method:"POST",body:JSON.stringify({username:document.querySelector("#username").value,password:document.querySelector("#password").value})});location.replace("/admin/dashboard")}
 catch(err){document.querySelector("#loginError").textContent=err.message}
});
document.querySelector("#logout").onclick=async()=>{try{await api("/api/auth/logout",{method:"POST"});isAuthenticated=false;clearTimeout(idleTimer);history.replaceState(null,"","/admin/login");showLogin()}catch(err){showAdminNotice(err.message,"error")}};
document.querySelectorAll("[data-tab]").forEach(button=>button.addEventListener("click",()=>setActiveTab(button.dataset.tab,true)));
document.querySelector("#menuToggle").addEventListener("click",()=>{const open=!document.body.classList.contains("menu-open");document.body.classList.toggle("menu-open",open);document.querySelector("#menuToggle").setAttribute("aria-expanded",String(open))});
document.querySelector("#sidebarOverlay").addEventListener("click",()=>{document.body.classList.remove("menu-open");document.querySelector("#menuToggle").setAttribute("aria-expanded","false")});
document.querySelector("#cancelProductModal").addEventListener("click",()=>document.querySelector("#productModal").classList.remove("open"));
document.querySelector("#productModal").addEventListener("click",event=>{if(event.target.id==="productModal")document.querySelector("#productModal").classList.remove("open")});
window.addEventListener("popstate",()=>{if(!isAuthenticated)return;setActiveTab(tabFromPath())});

const money=cents=>new Intl.NumberFormat(storeLocale,{style:"currency",currency:storeCurrency}).format(cents/100);
const escapeHtml=value=>String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
let adminNoticeTimer;
function showAdminNotice(message,type="success"){
 const notice=document.querySelector("#adminNotice");
 if(!notice)return;
 clearTimeout(adminNoticeTimer);
 notice.textContent=message;
 notice.dataset.type=type;
 notice.hidden=false;
 adminNoticeTimer=setTimeout(()=>{notice.hidden=true},5000);
}
const statusNames={aguardando_pagamento:"Aguardando pagamento",pago:"Pago",concluido:"Concluído",cancelado:"Cancelado",nao_concretizado:"Não concretizado",aguardando_retirada:"Aguardando retirada",entregue:"Entregue",outro:"Outro"};
function storeDate(value){const parts=new Intl.DateTimeFormat("en-CA",{timeZone:storeTimeZone,year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(value);const date=Object.fromEntries(parts.map(part=>[part.type,part.value]));return `${date.year}-${date.month}-${date.day}`}
function shiftDate(date,days){const [year,month,day]=date.split("-").map(Number);return new Date(Date.UTC(year,month-1,day+days)).toISOString().slice(0,10)}

async function loadTab(){
 const content=document.querySelector("#adminContent");
 content.innerHTML='<div class="loading-state"><span class="loading-spinner" aria-hidden="true"></span>Carregando informações...</div>';
 try{
 if(tab==="dashboard"){
  const report=await api("/api/admin/reports");
  const pending=report.statusCounts.aguardando_pagamento||0;
  document.querySelector("#pendingBadge").textContent=pending>99?"99+":String(pending);
  document.querySelector("#pendingBadge").hidden=!pending;
  content.innerHTML=`<div class="page-intro"><div><h2>Resumo da loja</h2><p>Indicadores atualizados com os dados reais dos seus pedidos.</p></div><button class="button button-quiet" type="button" data-open-orders>Ver pedidos <span aria-hidden="true">→</span></button></div><div class="metrics">${metric("Pedidos recebidos",report.totalOrders)}${metric("Aguardando pagamento",pending)}${metric("Pedidos pagos",report.paidOrdersCount)}${metric("Concluídos",report.statusCounts.concluido||0)}${metric("Cancelados",report.statusCounts.cancelado||0)}${metric("Vendas pagas",money(report.paidRevenueCents))}</div><div class="dashboard-grid"><section class="panel"><div class="panel-title"><div><h2>Vendas por dia</h2><p>Somente pedidos com pagamento confirmado</p></div></div>${renderSales(report.salesByDay)}</section><section class="panel"><div class="panel-title"><div><h2>Pedidos por status</h2><p>Distribuição dos pedidos registrados</p></div></div>${renderStatusCounts(report.statusCounts,report.totalOrders)}</section></div>`;
  content.querySelector("[data-open-orders]").onclick=()=>setActiveTab("orders",true);
 }
 if(tab==="orders") await renderOrders(content);
 if(tab==="history") await renderOrders(content,true);
 if(tab==="reports") await renderReports(content);
 if(tab==="account") await renderAccount(content);
 if(tab==="products"){
  [products,categories]=await Promise.all([api("/api/admin/products"),api("/api/admin/categories")]);
   content.innerHTML=`<div class="toolbar"><button id="newProduct">+ Novo produto</button></div><div class="table-wrap"><table><thead><tr><th>Produto</th><th>Categoria</th><th>Preço</th><th>Status</th><th>Ações</th></tr></thead><tbody>${products.length?products.map(p=>`<tr><td>${escapeHtml(p.name)}</td><td>${escapeHtml(p.category.name)}</td><td>${money(Math.round(p.price*100))}</td><td>${p.active?"Ativo":"Inativo"}</td><td><button data-edit="${p.id}">Editar</button> <button class="danger" data-delete-product="${p.id}">Excluir</button></td></tr>`).join(""):'<tr><td colspan="5">Nenhum produto cadastrado.</td></tr>'}</tbody></table></div>`;
  fillCategorySelect();
  document.querySelector("#newProduct").onclick=openNewProduct;
  content.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>openEditProduct(products.find(p=>p.id===Number(b.dataset.edit))));
  content.querySelectorAll("[data-delete-product]").forEach(b=>b.onclick=async()=>{if(confirm("Excluir este produto?")){try{await api(`/api/admin/products/${b.dataset.deleteProduct}`,{method:"DELETE"});showAdminNotice("Produto excluído.");loadTab()}catch(error){showAdminNotice(error.message,"error")}}});
 }
 if(tab==="categories"){
  categories=await api("/api/admin/categories");
   content.innerHTML=`<div class="toolbar"><button id="newCategory">+ Nova categoria</button></div><div class="table-wrap"><table><thead><tr><th>Nome</th><th>Slug</th><th>Produtos</th><th>Ações</th></tr></thead><tbody>${categories.length?categories.map(c=>`<tr><td>${escapeHtml(c.name)}</td><td>${escapeHtml(c.slug)}</td><td>${c._count.products}</td><td><button data-delete-category="${c.id}" class="danger">Excluir</button></td></tr>`).join(""):'<tr><td colspan="4">Nenhuma categoria cadastrada.</td></tr>'}</tbody></table></div>`;
  document.querySelector("#newCategory").onclick=async()=>{const name=prompt("Nome da categoria");if(!name)return;const slug=prompt("Slug da categoria",name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/\s+/g,"-"));if(!slug)return;try{await api("/api/admin/categories",{method:"POST",body:JSON.stringify({name,slug,active:true})});showAdminNotice("Categoria criada.");loadTab()}catch(error){showAdminNotice(error.message,"error")}};
  content.querySelectorAll("[data-delete-category]").forEach(b=>b.onclick=async()=>{if(confirm("Excluir categoria?")){try{await api(`/api/admin/categories/${b.dataset.deleteCategory}`,{method:"DELETE"});showAdminNotice("Categoria excluída.");loadTab()}catch(error){showAdminNotice(error.message,"error")}}});
 }
 if(tab==="settings"){
  const settings=await api("/api/admin/settings"),whatsapp=settings.find(s=>s.key==="whatsappNumber")?.value||"",defaultMenuView=settings.find(s=>s.key==="defaultMenuView")?.value==="list"?"list":"cards";
   content.innerHTML=`<div class="form-modal" style="margin-top:20px"><form id="settingsForm"><label for="whatsappNumber">Número do WhatsApp</label><input id="whatsappNumber" value="${escapeHtml(whatsapp)}" placeholder="País + DDD + número (somente dígitos)"><label for="defaultMenuView">Modo padrão do catálogo</label><select id="defaultMenuView"><option value="list" ${defaultMenuView==="list"?"selected":""}>Lista</option><option value="cards" ${defaultMenuView==="cards"?"selected":""}>Cards</option></select><small>Define a exibição inicial para clientes sem preferência salva. Cada cliente pode alternar quando quiser.</small><div class="form-actions"><button class="save" type="submit">Salvar</button></div></form></div>`;
  document.querySelector("#settingsForm").onsubmit=async e=>{e.preventDefault();try{await api("/api/admin/settings",{method:"PUT",body:JSON.stringify({whatsappNumber:document.querySelector("#whatsappNumber").value,defaultMenuView:document.querySelector("#defaultMenuView").value})});showAdminNotice("Configurações salvas.")}catch(error){showAdminNotice(error.message,"error")}};
 }
 if(tab==="backup"){
  content.innerHTML=`<div class="toolbar"><button id="exportData">Exportar dados JSON</button><input id="importFile" type="file" accept=".json"><button id="importData">Importar JSON</button></div>`;
  document.querySelector("#exportData").onclick=async()=>{const data=await api("/api/admin/export");const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="store-backup.json";a.click();URL.revokeObjectURL(a.href)};
  document.querySelector("#importData").onclick=async()=>{const file=document.querySelector("#importFile").files[0];if(!file){showAdminNotice("Selecione um arquivo JSON antes de importar.","error");return}try{const data=JSON.parse(await file.text());await api("/api/admin/import",{method:"POST",body:JSON.stringify(data)});showAdminNotice("Importação concluída.");loadTab()}catch(error){showAdminNotice(error instanceof SyntaxError?"O arquivo selecionado não contém um JSON válido.":error.message,"error")}};
 }
 }catch(error){
  content.innerHTML=`<div class="error-panel"><span>${escapeHtml(error.message||"Não foi possível carregar esta área.")}</span><button type="button" id="retryTab">Tentar novamente</button></div>`;
  document.querySelector("#retryTab").onclick=loadTab;
 }
}
function metric(label,value){return `<article class="metric-card"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></article>`}
function renderStatusCounts(counts,total){const entries=Object.entries(statusNames).map(([key,label])=>({label,count:counts[key]||0})).filter(item=>item.count>0);return entries.length?`<div class="status-list">${entries.map(item=>`<div class="status-line"><span>${escapeHtml(item.label)}</span><div class="status-track"><i style="width:${Math.max(3,item.count/Math.max(1,total)*100)}%"></i></div><strong>${item.count}</strong></div>`).join("")}</div>`:'<p class="empty-state">Ainda não há pedidos registrados.</p>'}
function renderSales(days){const max=Math.max(1,...days.map(day=>day.totalCents));const bars=days.length?`<div class="sales-chart">${days.map(day=>`<div class="sales-row"><span>${escapeHtml(day.date)}</span><div class="sales-track"><i style="width:${Math.max(2,day.totalCents/max*100)}%"></i></div><strong>${money(day.totalCents)}</strong></div>`).join("")}</div>`:"<p>Sem vendas pagas no período.</p>";return `${bars}<div class="table-wrap"><table><thead><tr><th>Data do pagamento</th><th>Total pago</th></tr></thead><tbody>${days.map(d=>`<tr><td>${escapeHtml(d.date)}</td><td>${money(d.totalCents)}</td></tr>`).join("")||"<tr><td colspan='2'>Sem vendas pagas no período.</td></tr>"}</tbody></table></div>`}
function datesForPeriod(period){const today=storeDate(new Date());let from=today,to=today;if(period==="7")from=shiftDate(today,-6);else if(period==="30")from=shiftDate(today,-29);else if(period==="this-month")from=`${today.slice(0,7)}-01`;else if(period==="last-month"){to=shiftDate(`${today.slice(0,7)}-01`,-1);from=`${to.slice(0,7)}-01`}return {from,to}}
async function renderReports(content){
 const initial=datesForPeriod("30");
 content.innerHTML=`<div class="toolbar report-filters"><select id="reportPeriod"><option value="today">Hoje</option><option value="7">Últimos 7 dias</option><option value="30" selected>Últimos 30 dias</option><option value="this-month">Este mês</option><option value="last-month">Mês anterior</option><option value="custom">Personalizado</option></select><input id="reportFrom" type="date" value="${initial.from}"><input id="reportTo" type="date" value="${initial.to}"><button id="loadReport">Aplicar</button><button id="exportReport">Exportar CSV</button></div><div id="reportResults"></div>`;
 document.querySelector("#reportPeriod").onchange=e=>{if(e.target.value!=="custom"){const dates=datesForPeriod(e.target.value);document.querySelector("#reportFrom").value=dates.from;document.querySelector("#reportTo").value=dates.to}};
 const refresh=async()=>{const from=document.querySelector("#reportFrom").value,to=document.querySelector("#reportTo").value;const report=await api(`/api/admin/reports?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`);document.querySelector("#reportResults").innerHTML=`<div class="metrics">${metric("Pedidos recebidos",report.totalOrders)}${metric("Aguardando pagamento",report.statusCounts.aguardando_pagamento||0)}${metric("Pedidos pagos",report.paidOrdersCount)}${metric("Concluídos",report.statusCounts.concluido||0)}${metric("Cancelados",report.statusCounts.cancelado||0)}${metric("Não concretizados",report.statusCounts.nao_concretizado||0)}${metric("Vendas pagas",money(report.paidRevenueCents))}${metric("Média por pedido pago",money(report.averagePaidOrderCents))}</div><h2>Vendas por dia</h2>${renderSales(report.salesByDay)}<h2>Motivos de encerramento</h2><ul>${report.cancelReasons.map(r=>`<li>${escapeHtml(r.reason)}: ${r.count}</li>`).join("")||"<li>Sem encerramentos.</li>"}</ul><h2>Produtos mais vendidos (pedidos pagos)</h2><ol>${report.bestSellers.map(p=>`<li>${escapeHtml(p.productName)}: ${p.quantity}</li>`).join("")||"<li>Sem itens pagos.</li>"}</ol>`;document.querySelector("#exportReport").onclick=()=>downloadCsv(report)};
 document.querySelector("#loadReport").onclick=refresh;await refresh();
}
function downloadCsv(report){const rows=[["Indicador","Valor"],["Pedidos recebidos",report.totalOrders],["Vendas pagas (centavos)",report.paidRevenueCents],["Média paga (centavos)",report.averagePaidOrderCents],...Object.entries(report.statusCounts).map(([status,count])=>[status,count])];const csv=rows.map(row=>row.map(cell=>`"${String(cell).replace(/"/g,'""')}"`).join(",")).join("\r\n");const link=document.createElement("a");link.href=URL.createObjectURL(new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8"}));link.download="report.csv";link.click();URL.revokeObjectURL(link.href)}
async function renderAccount(content){
 currentUser=await api("/api/auth/me");
 content.innerHTML=`<div class="form-modal account-form"><p>Usuário administrativo: <strong>${escapeHtml(currentUser.username)}</strong></p><p>Esta conta é gerenciada pelas configurações administrativas do ambiente.</p><p>Para alterar o acesso, atualize as configurações e reinicie o servidor.</p></div>`;
}
async function renderOrders(content,closedOnly=false){
 content.innerHTML=`<div class="toolbar report-filters"><input id="orderSearch" placeholder="Código, cliente ou telefone"><select id="orderStatus"><option value="">Todos os status</option>${Object.entries(statusNames).map(([key,label])=>`<option value="${key}">${label}</option>`).join("")}</select><input id="ordersFrom" type="date"><input id="ordersTo" type="date"><button id="searchOrders">Buscar</button></div><div id="ordersResults"></div>`;
 const refresh=async()=>{const params=new URLSearchParams();for(const [id,key] of [["orderSearch","search"],["orderStatus","status"],["ordersFrom","from"],["ordersTo","to"]]){const value=document.querySelector(`#${id}`).value;if(value)params.set(key,value)}if(closedOnly){params.set("closed","true");document.querySelector("#orderStatus").disabled=true}const orders=await api(`/api/admin/orders?${params}`);document.querySelector("#ordersResults").innerHTML=orders.length?`<div class="table-wrap"><table><thead><tr><th>Código / Data</th><th>Cliente</th><th>Itens</th><th>Total</th><th>Status</th><th>Ações / Histórico</th></tr></thead><tbody>${orders.map(order=>`<tr><td>${escapeHtml(order.orderCode)}<br>${new Date(order.createdAt).toLocaleString(storeLocale,{timeZone:storeTimeZone})}</td><td>${escapeHtml(order.customerName)}<br>${escapeHtml(order.customerPhone)}<br>${escapeHtml(order.note)}</td><td>${order.items.map(item=>`${item.quantity}x ${escapeHtml(item.productName)} ${escapeHtml(item.optionLabel)} (${money(item.lineTotalCents)})`).join("<br>")}</td><td>${money(order.totalCents)}</td><td>${escapeHtml(statusNames[order.status]||order.status)}</td><td>${orderActions(order)}<details><summary>Histórico</summary><ul>${order.history.map(h=>`<li>${new Date(h.createdAt).toLocaleString(storeLocale,{timeZone:storeTimeZone})} — ${escapeHtml(h.description)} ${h.reason?`(${escapeHtml(h.reason)})`:""}</li>`).join("")}</ul></details></td></tr>`).join("")}</tbody></table></div>`:"<p>Nenhum pedido encontrado.</p>";
  document.querySelectorAll("[data-order-action]").forEach(button=>button.onclick=async()=>{const status=button.dataset.orderAction;const reason=["cancelado","nao_concretizado","outro"].includes(status)?prompt("Informe o motivo do encerramento:"): "";if(["cancelado","nao_concretizado","outro"].includes(status)&&!reason)return;try{await api(`/api/admin/orders/${button.dataset.orderId}/status`,{method:"PATCH",body:JSON.stringify({status,reason})});showAdminNotice("Status do pedido atualizado.");await refresh()}catch(err){showAdminNotice(err.message,"error")}});
 };
 document.querySelector("#searchOrders").onclick=refresh;await refresh();
}
function orderActions(order){if(["concluido","entregue","cancelado","nao_concretizado","outro"].includes(order.status))return "";if(order.status==="aguardando_pagamento")return `<button data-order-action="pago" data-order-id="${order.id}">Confirmar pagamento</button> <button data-order-action="cancelado" data-order-id="${order.id}">Cancelar</button> <button data-order-action="nao_concretizado" data-order-id="${order.id}">Não concretizado</button>`;if(order.status==="pago")return `<button data-order-action="aguardando_retirada" data-order-id="${order.id}">Aguardar retirada</button> <button data-order-action="concluido" data-order-id="${order.id}">Concluir</button>`;if(order.status==="aguardando_retirada")return `<button data-order-action="entregue" data-order-id="${order.id}">Marcar entregue</button> <button data-order-action="concluido" data-order-id="${order.id}">Concluir</button>`;return `<button data-order-action="outro" data-order-id="${order.id}">Encerrar com motivo</button>`}
function fillCategorySelect(){const s=document.querySelector("#productCategory");if(s)s.innerHTML=categories.map(c=>`<option value="${c.id}">${escapeHtml(c.name)}</option>`).join("")}
function openNewProduct(){
 if(!categories.length){showAdminNotice("Cadastre uma categoria antes de criar produtos.","error");return}
 document.querySelector("#productModalTitle").textContent="Novo produto";document.querySelector("#productForm").reset();document.querySelector("#productId").value="";document.querySelector("#productActive").checked=true;fillCategorySelect();document.querySelector("#productModal").classList.add("open")
}
function openEditProduct(p){document.querySelector("#productModalTitle").textContent="Editar produto";document.querySelector("#productId").value=p.id;document.querySelector("#productExternalId").value=p.externalId;document.querySelector("#productName").value=p.name;document.querySelector("#productDescription").value=p.description||"";document.querySelector("#productPrice").value=p.price;document.querySelector("#productActive").checked=p.active!==false;fillCategorySelect();document.querySelector("#productCategory").value=p.categoryId;document.querySelector("#productModal").classList.add("open")}
document.querySelector("#closeProductModal").onclick=()=>document.querySelector("#productModal").classList.remove("open");
document.querySelector("#productForm").addEventListener("submit",async e=>{
 e.preventDefault();const id=document.querySelector("#productId").value;const data={externalId:document.querySelector("#productExternalId").value.trim(),name:document.querySelector("#productName").value.trim(),description:document.querySelector("#productDescription").value.trim(),price:Number(document.querySelector("#productPrice").value),categoryId:Number(document.querySelector("#productCategory").value),active:document.querySelector("#productActive").checked};
 try{
  const saved=id?await api(`/api/admin/products/${id}`,{method:"PUT",body:JSON.stringify(data)}):await api("/api/admin/products",{method:"POST",body:JSON.stringify(data)});
  const file=document.querySelector("#productImage").files[0];if(file){const fd=new FormData();fd.append("image",file);await fetch(`/api/admin/products/${saved.id}/images`,{method:"POST",body:fd}).then(async r=>{if(!r.ok)throw new Error((await r.json()).error||"Erro no upload")})}
  document.querySelector("#productModal").classList.remove("open");showAdminNotice(id?"Produto atualizado.":"Produto criado.");loadTab();
 }catch(err){showAdminNotice(err.message,"error")}
});
storeProfileReady.then(checkAuth);
