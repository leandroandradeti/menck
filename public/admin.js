let tab="dashboard",products=[],categories=[],isAuthenticated=false,idleTimer,lastActivityPing=0,currentUser=null;
const idleTimeoutMs=15*60*1000;
const tabRoutes={dashboard:"/admin/dashboard",orders:"/admin/orders",history:"/admin/history",products:"/admin/products",categories:"/admin/categories",reports:"/admin/reports",settings:"/admin/settings",account:"/admin/account",backup:"/admin/backup"};
const tabTitles={dashboard:"Dashboard",orders:"Pedidos",history:"Histórico de pedidos",reports:"Relatórios",account:"Minha Conta",products:"Produtos",categories:"Categorias",settings:"Loja e WhatsApp",backup:"Backup de dados"};
function tabFromPath(){return Object.keys(tabRoutes).find(key=>tabRoutes[key]===location.pathname)||"dashboard"}
function setActiveTab(nextTab,updateUrl=false){
 tab=tabRoutes[nextTab]?nextTab:"dashboard";
 document.querySelectorAll("[data-tab]").forEach(button=>button.classList.toggle("active",button.dataset.tab===tab));
 document.querySelector("#adminTitle").textContent=tabTitles[tab];
 document.title=`${tabTitles[tab]} — MENCK`;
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

async function checkAuth(){
 try{
  currentUser=await api("/api/auth/me");
  if(currentUser.firstAccess){showFirstAccess();return}
  setActiveTab(tabFromPath());
  if(location.pathname==="/admin"||location.pathname==="/admin/login")history.replaceState({tab},"",tabRoutes[tab]);
  showAdmin();
 }catch(error){
  showLogin();
  if(error instanceof TypeError||error.message!=="Não autenticado")document.querySelector("#loginError").textContent=error.message||"Não foi possível validar sua sessão.";
 }
}
function setUserIdentity(){
 const name=currentUser?.name||"Administradora",username=currentUser?.username||"admin",initial=(name.trim()[0]||"M").toUpperCase();
 document.querySelector("#sidebarUserName").textContent=name;
 document.querySelector("#sidebarUsername").textContent=`@${username}`;
 document.querySelector("#sidebarAvatar").textContent=initial;
 document.querySelector("#topbarUserName").textContent=name;
 document.querySelector("#topbarAvatar").textContent=initial;
}
function showLogin(){isAuthenticated=false;clearTimeout(idleTimer);document.body.classList.remove("menu-open");document.querySelector("#loginView").style.removeProperty("display");document.querySelector("#firstAccessView").hidden=true;document.querySelector("#adminView").classList.remove("open");if(location.pathname!=="/admin/login")history.replaceState(null,"","/admin/login"+(new URLSearchParams(location.search).has("expired")?"?expired=1":""));if(new URLSearchParams(location.search).has("expired"))document.querySelector("#loginError").textContent="Sessão encerrada após 15 minutos sem atividade. Entre novamente."}
function showFirstAccess(){isAuthenticated=true;resetIdleTimer();document.querySelector("#loginView").style.display="none";document.querySelector("#adminView").classList.remove("open");document.querySelector("#firstAccessView").hidden=false}
function showAdmin(){isAuthenticated=true;document.querySelector("#loginView").style.display="none";document.querySelector("#firstAccessView").hidden=true;document.querySelector("#adminView").classList.add("open");setUserIdentity();resetIdleTimer();loadTab()}
function expireSession(){if(!isAuthenticated)return;isAuthenticated=false;clearTimeout(idleTimer);fetch("/api/auth/logout",{method:"POST",keepalive:true}).finally(()=>location.replace("/admin/login?expired=1"))}
function resetIdleTimer(){clearTimeout(idleTimer);idleTimer=setTimeout(expireSession,idleTimeoutMs)}
async function recordActivity(){if(!isAuthenticated)return;resetIdleTimer();if(Date.now()-lastActivityPing<60_000)return;lastActivityPing=Date.now();try{const response=await fetch("/api/auth/activity",{method:"POST"});if(response.status===401)expireSession()}catch(error){console.error("Não foi possível renovar a sessão:",error)}}
["pointerdown","keydown","touchstart","scroll"].forEach(eventName=>document.addEventListener(eventName,recordActivity,{passive:true}));
document.querySelector("#firstAccessForm").addEventListener("submit",async e=>{
 e.preventDefault();const error=document.querySelector("#firstAccessError");error.textContent="";
 try{await api("/api/auth/first-access",{method:"POST",body:JSON.stringify({name:document.querySelector("#initialName").value,username:document.querySelector("#initialUsername").value,password:document.querySelector("#initialPassword").value,confirmation:document.querySelector("#initialConfirmation").value})});location.replace("/admin/dashboard")}
 catch(err){error.textContent=err.message}
});
document.querySelector("#loginForm").addEventListener("submit",async e=>{
 e.preventDefault();document.querySelector("#loginError").textContent="";
 try{const user=await api("/api/auth/login",{method:"POST",body:JSON.stringify({username:document.querySelector("#username").value,password:document.querySelector("#password").value})});currentUser=user;location.replace(user.firstAccess?"/admin":"/admin/dashboard")}
 catch(err){document.querySelector("#loginError").textContent=err.message}
});
document.querySelector("#logout").onclick=async()=>{try{await api("/api/auth/logout",{method:"POST"});isAuthenticated=false;clearTimeout(idleTimer);history.replaceState(null,"","/admin/login");showLogin()}catch(err){alert(err.message)}};
document.querySelectorAll("[data-tab]").forEach(button=>button.addEventListener("click",()=>setActiveTab(button.dataset.tab,true)));
document.querySelector("#menuToggle").addEventListener("click",()=>{const open=!document.body.classList.contains("menu-open");document.body.classList.toggle("menu-open",open);document.querySelector("#menuToggle").setAttribute("aria-expanded",String(open))});
document.querySelector("#sidebarOverlay").addEventListener("click",()=>{document.body.classList.remove("menu-open");document.querySelector("#menuToggle").setAttribute("aria-expanded","false")});
document.querySelector("#cancelProductModal").addEventListener("click",()=>document.querySelector("#productModal").classList.remove("open"));
document.querySelector("#productModal").addEventListener("click",event=>{if(event.target.id==="productModal")document.querySelector("#productModal").classList.remove("open")});
window.addEventListener("popstate",()=>{if(!isAuthenticated)return;setActiveTab(tabFromPath())});

const money=cents=>new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(cents/100);
const escapeHtml=value=>String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
const statusNames={aguardando_pagamento:"Aguardando pagamento",pago:"Pago",concluido:"Concluído",cancelado:"Cancelado",nao_concretizado:"Não concretizado",aguardando_retirada:"Aguardando retirada",entregue:"Entregue",outro:"Outro"};
function dateInput(value){return value.toISOString().slice(0,10)}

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
  content.innerHTML=`<div class="toolbar"><button id="newProduct">+ Novo produto</button></div><div class="table-wrap"><table><thead><tr><th>Produto</th><th>Categoria</th><th>Preço</th><th>Status</th><th>Ações</th></tr></thead><tbody>${products.map(p=>`<tr><td>${p.name}</td><td>${p.category.name}</td><td>R$ ${p.price.toFixed(2).replace(".",",")}</td><td>${p.active?"Ativo":"Inativo"}</td><td><button data-edit="${p.id}">Editar</button> <button class="danger" data-delete-product="${p.id}">Excluir</button></td></tr>`).join("")}</tbody></table></div>`;
  fillCategorySelect();
  document.querySelector("#newProduct").onclick=openNewProduct;
  content.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>openEditProduct(products.find(p=>p.id===Number(b.dataset.edit))));
  content.querySelectorAll("[data-delete-product]").forEach(b=>b.onclick=async()=>{if(confirm("Excluir este produto?")){await api(`/api/admin/products/${b.dataset.deleteProduct}`,{method:"DELETE"});loadTab()}});
 }
 if(tab==="categories"){
  categories=await api("/api/admin/categories");
  content.innerHTML=`<div class="toolbar"><button id="newCategory">+ Nova categoria</button></div><div class="table-wrap"><table><thead><tr><th>Nome</th><th>Slug</th><th>Produtos</th><th>Ações</th></tr></thead><tbody>${categories.map(c=>`<tr><td>${c.name}</td><td>${c.slug}</td><td>${c._count.products}</td><td><button data-delete-category="${c.id}" class="danger">Excluir</button></td></tr>`).join("")}</tbody></table></div>`;
  document.querySelector("#newCategory").onclick=async()=>{const name=prompt("Nome da categoria");if(!name)return;const slug=prompt("Slug da categoria",name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/\s+/g,"-"));if(slug)await api("/api/admin/categories",{method:"POST",body:JSON.stringify({name,slug,active:true})});loadTab()};
  content.querySelectorAll("[data-delete-category]").forEach(b=>b.onclick=async()=>{if(confirm("Excluir categoria?")){await api(`/api/admin/categories/${b.dataset.deleteCategory}`,{method:"DELETE"}).catch(e=>alert(e.message));loadTab()}});
 }
 if(tab==="settings"){
  const settings=await api("/api/admin/settings"),whatsapp=settings.find(s=>s.key==="whatsappNumber")?.value||"",defaultMenuView=settings.find(s=>s.key==="defaultMenuView")?.value==="list"?"list":"cards";
  content.innerHTML=`<div class="form-modal" style="margin-top:20px"><form id="settingsForm"><label for="whatsappNumber">Número do WhatsApp</label><input id="whatsappNumber" value="${whatsapp}" placeholder="5511999999999"><label for="defaultMenuView">Modo padrão do cardápio</label><select id="defaultMenuView"><option value="list" ${defaultMenuView==="list"?"selected":""}>Tradicional (Lista)</option><option value="cards" ${defaultMenuView==="cards"?"selected":""}>Digital (Cards)</option></select><small>Define a exibição inicial para clientes sem preferência salva. Cada cliente pode alternar quando quiser.</small><div class="form-actions"><button class="save" type="submit">Salvar</button></div></form></div>`;
  document.querySelector("#settingsForm").onsubmit=async e=>{e.preventDefault();await api("/api/admin/settings",{method:"PUT",body:JSON.stringify({whatsappNumber:document.querySelector("#whatsappNumber").value,defaultMenuView:document.querySelector("#defaultMenuView").value})});alert("Configuração salva")};
 }
 if(tab==="backup"){
  content.innerHTML=`<div class="toolbar"><button id="exportData">Exportar dados JSON</button><input id="importFile" type="file" accept=".json"><button id="importData">Importar JSON</button></div>`;
  document.querySelector("#exportData").onclick=async()=>{const data=await api("/api/admin/export");const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="menck-backup.json";a.click();URL.revokeObjectURL(a.href)};
  document.querySelector("#importData").onclick=async()=>{const file=document.querySelector("#importFile").files[0];if(!file)return alert("Selecione um arquivo");const data=JSON.parse(await file.text());await api("/api/admin/import",{method:"POST",body:JSON.stringify(data)});alert("Importação concluída")};
 }
 }catch(error){
  content.innerHTML=`<div class="error-panel"><span>${escapeHtml(error.message||"Não foi possível carregar esta área.")}</span><button type="button" id="retryTab">Tentar novamente</button></div>`;
  document.querySelector("#retryTab").onclick=loadTab;
 }
}
function metric(label,value){return `<article class="metric-card"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></article>`}
function renderStatusCounts(counts,total){const entries=Object.entries(statusNames).map(([key,label])=>({label,count:counts[key]||0})).filter(item=>item.count>0);return entries.length?`<div class="status-list">${entries.map(item=>`<div class="status-line"><span>${escapeHtml(item.label)}</span><div class="status-track"><i style="width:${Math.max(3,item.count/Math.max(1,total)*100)}%"></i></div><strong>${item.count}</strong></div>`).join("")}</div>`:'<p class="empty-state">Ainda não há pedidos registrados.</p>'}
function renderSales(days){const max=Math.max(1,...days.map(day=>day.totalCents));const bars=days.length?`<div class="sales-chart">${days.map(day=>`<div class="sales-row"><span>${escapeHtml(day.date)}</span><div class="sales-track"><i style="width:${Math.max(2,day.totalCents/max*100)}%"></i></div><strong>${money(day.totalCents)}</strong></div>`).join("")}</div>`:"<p>Sem vendas pagas no período.</p>";return `${bars}<div class="table-wrap"><table><thead><tr><th>Data do pagamento</th><th>Total pago</th></tr></thead><tbody>${days.map(d=>`<tr><td>${escapeHtml(d.date)}</td><td>${money(d.totalCents)}</td></tr>`).join("")||"<tr><td colspan='2'>Sem vendas pagas no período.</td></tr>"}</tbody></table></div>`}
function datesForPeriod(period){const to=new Date(),from=new Date();if(period==="today"){from.setHours(0,0,0,0)}else if(period==="7"){from.setDate(from.getDate()-6)}else if(period==="30"){from.setDate(from.getDate()-29)}else if(period==="this-month"){from.setDate(1)}else if(period==="last-month"){from.setMonth(from.getMonth()-1,1);to.setDate(0)}return {from:dateInput(from),to:dateInput(to)}}
async function renderReports(content){
 const initial=datesForPeriod("30");
 content.innerHTML=`<div class="toolbar report-filters"><select id="reportPeriod"><option value="today">Hoje</option><option value="7">Últimos 7 dias</option><option value="30" selected>Últimos 30 dias</option><option value="this-month">Este mês</option><option value="last-month">Mês anterior</option><option value="custom">Personalizado</option></select><input id="reportFrom" type="date" value="${initial.from}"><input id="reportTo" type="date" value="${initial.to}"><button id="loadReport">Aplicar</button><button id="exportReport">Exportar CSV</button></div><div id="reportResults"></div>`;
 document.querySelector("#reportPeriod").onchange=e=>{if(e.target.value!=="custom"){const dates=datesForPeriod(e.target.value);document.querySelector("#reportFrom").value=dates.from;document.querySelector("#reportTo").value=dates.to}};
 const refresh=async()=>{const from=document.querySelector("#reportFrom").value,to=document.querySelector("#reportTo").value;const report=await api(`/api/admin/reports?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`);document.querySelector("#reportResults").innerHTML=`<div class="metrics">${metric("Pedidos recebidos",report.totalOrders)}${metric("Aguardando pagamento",report.statusCounts.aguardando_pagamento||0)}${metric("Pedidos pagos",report.paidOrdersCount)}${metric("Concluídos",report.statusCounts.concluido||0)}${metric("Cancelados",report.statusCounts.cancelado||0)}${metric("Não concretizados",report.statusCounts.nao_concretizado||0)}${metric("Vendas pagas",money(report.paidRevenueCents))}${metric("Média por pedido pago",money(report.averagePaidOrderCents))}</div><h2>Vendas por dia</h2>${renderSales(report.salesByDay)}<h2>Motivos de encerramento</h2><ul>${report.cancelReasons.map(r=>`<li>${escapeHtml(r.reason)}: ${r.count}</li>`).join("")||"<li>Sem encerramentos.</li>"}</ul><h2>Produtos mais vendidos (pedidos pagos)</h2><ol>${report.bestSellers.map(p=>`<li>${escapeHtml(p.productName)}: ${p.quantity}</li>`).join("")||"<li>Sem itens pagos.</li>"}</ol>`;document.querySelector("#exportReport").onclick=()=>downloadCsv(report)};
 document.querySelector("#loadReport").onclick=refresh;await refresh();
}
function downloadCsv(report){const rows=[["Indicador","Valor"],["Pedidos recebidos",report.totalOrders],["Vendas pagas (centavos)",report.paidRevenueCents],["Média paga (centavos)",report.averagePaidOrderCents],...Object.entries(report.statusCounts).map(([status,count])=>[status,count])];const csv=rows.map(row=>row.map(cell=>`"${String(cell).replace(/"/g,'""')}"`).join(",")).join("\r\n");const link=document.createElement("a");link.href=URL.createObjectURL(new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8"}));link.download="relatorio-menck.csv";link.click();URL.revokeObjectURL(link.href)}
async function renderAccount(content){
 currentUser=await api("/api/auth/me");
 content.innerHTML=`<div class="form-modal account-form"><p>Usuário atual: <strong>${escapeHtml(currentUser.username)}</strong></p><form id="accountForm"><label>Nome</label><input id="accountName" value="${escapeHtml(currentUser.name)}" required minlength="2"><label>Novo nome de usuário (opcional)</label><input id="accountUsername" value="${escapeHtml(currentUser.username)}" required minlength="3"><label>Senha atual</label><input id="currentPassword" type="password" autocomplete="current-password" required><label>Nova senha (opcional, mínimo 12 caracteres)</label><input id="newPassword" type="password" autocomplete="new-password" minlength="12"><label>Confirme a nova senha</label><input id="newConfirmation" type="password" autocomplete="new-password"><p id="accountMessage" class="form-message"></p><div class="form-actions"><button class="save" type="submit">Salvar alterações</button></div></form></div>`;
 document.querySelector("#accountForm").onsubmit=async e=>{e.preventDefault();const message=document.querySelector("#accountMessage");message.textContent="";try{const updated=await api("/api/auth/account",{method:"PUT",body:JSON.stringify({name:document.querySelector("#accountName").value,username:document.querySelector("#accountUsername").value,currentPassword:document.querySelector("#currentPassword").value,newPassword:document.querySelector("#newPassword").value||undefined,confirmation:document.querySelector("#newConfirmation").value||undefined})});currentUser=updated;message.style.color="#86efac";message.textContent="Dados da conta atualizados.";document.querySelector("#currentPassword").value="";document.querySelector("#newPassword").value="";document.querySelector("#newConfirmation").value=""}catch(err){message.style.color="#ff9c9c";message.textContent=err.message}};
}
async function renderOrders(content,closedOnly=false){
 content.innerHTML=`<div class="toolbar report-filters"><input id="orderSearch" placeholder="Código, cliente ou telefone"><select id="orderStatus"><option value="">Todos os status</option>${Object.entries(statusNames).map(([key,label])=>`<option value="${key}">${label}</option>`).join("")}</select><input id="ordersFrom" type="date"><input id="ordersTo" type="date"><button id="searchOrders">Buscar</button></div><div id="ordersResults"></div>`;
 const refresh=async()=>{const params=new URLSearchParams();for(const [id,key] of [["orderSearch","search"],["orderStatus","status"],["ordersFrom","from"],["ordersTo","to"]]){const value=document.querySelector(`#${id}`).value;if(value)params.set(key,value)}if(closedOnly){params.set("closed","true");document.querySelector("#orderStatus").disabled=true}const orders=await api(`/api/admin/orders?${params}`);document.querySelector("#ordersResults").innerHTML=orders.length?`<div class="table-wrap"><table><thead><tr><th>Código / Data</th><th>Cliente</th><th>Itens</th><th>Total</th><th>Status</th><th>Ações / Histórico</th></tr></thead><tbody>${orders.map(order=>`<tr><td>${escapeHtml(order.orderCode)}<br>${new Date(order.createdAt).toLocaleString("pt-BR")}</td><td>${escapeHtml(order.customerName)}<br>${escapeHtml(order.customerPhone)}<br>${escapeHtml(order.note)}</td><td>${order.items.map(item=>`${item.quantity}x ${escapeHtml(item.productName)} ${escapeHtml(item.optionLabel)} (${money(item.lineTotalCents)})`).join("<br>")}</td><td>${money(order.totalCents)}</td><td>${escapeHtml(statusNames[order.status]||order.status)}</td><td>${orderActions(order)}<details><summary>Histórico</summary><ul>${order.history.map(h=>`<li>${new Date(h.createdAt).toLocaleString("pt-BR")} — ${escapeHtml(h.description)} ${h.reason?`(${escapeHtml(h.reason)})`:""}</li>`).join("")}</ul></details></td></tr>`).join("")}</tbody></table></div>`:"<p>Nenhum pedido encontrado.</p>";
  document.querySelectorAll("[data-order-action]").forEach(button=>button.onclick=async()=>{const status=button.dataset.orderAction;const reason=["cancelado","nao_concretizado","outro"].includes(status)?prompt("Informe o motivo do encerramento:"): "";if(["cancelado","nao_concretizado","outro"].includes(status)&&!reason)return;try{await api(`/api/admin/orders/${button.dataset.orderId}/status`,{method:"PATCH",body:JSON.stringify({status,reason})});await refresh()}catch(err){alert(err.message)}});
 };
 document.querySelector("#searchOrders").onclick=refresh;await refresh();
}
function orderActions(order){if(["concluido","entregue","cancelado","nao_concretizado","outro"].includes(order.status))return "";if(order.status==="aguardando_pagamento")return `<button data-order-action="pago" data-order-id="${order.id}">Confirmar pagamento</button> <button data-order-action="cancelado" data-order-id="${order.id}">Cancelar</button> <button data-order-action="nao_concretizado" data-order-id="${order.id}">Não concretizado</button>`;if(order.status==="pago")return `<button data-order-action="aguardando_retirada" data-order-id="${order.id}">Aguardar retirada</button> <button data-order-action="concluido" data-order-id="${order.id}">Concluir</button>`;if(order.status==="aguardando_retirada")return `<button data-order-action="entregue" data-order-id="${order.id}">Marcar entregue</button> <button data-order-action="concluido" data-order-id="${order.id}">Concluir</button>`;return `<button data-order-action="outro" data-order-id="${order.id}">Encerrar com motivo</button>`}
function fillCategorySelect(){const s=document.querySelector("#productCategory");if(s)s.innerHTML=categories.map(c=>`<option value="${c.id}">${c.name}</option>`).join("")}
function openNewProduct(){document.querySelector("#productModalTitle").textContent="Novo produto";document.querySelector("#productForm").reset();document.querySelector("#productId").value="";fillCategorySelect();document.querySelector("#productModal").classList.add("open")}
function openEditProduct(p){document.querySelector("#productModalTitle").textContent="Editar produto";document.querySelector("#productId").value=p.id;document.querySelector("#productExternalId").value=p.externalId;document.querySelector("#productName").value=p.name;document.querySelector("#productDescription").value=p.description||"";document.querySelector("#productPrice").value=p.price;fillCategorySelect();document.querySelector("#productCategory").value=p.categoryId;document.querySelector("#productModal").classList.add("open")}
document.querySelector("#closeProductModal").onclick=()=>document.querySelector("#productModal").classList.remove("open");
document.querySelector("#productForm").addEventListener("submit",async e=>{
 e.preventDefault();const id=document.querySelector("#productId").value;const data={externalId:document.querySelector("#productExternalId").value,name:document.querySelector("#productName").value,description:document.querySelector("#productDescription").value,price:Number(document.querySelector("#productPrice").value),categoryId:Number(document.querySelector("#productCategory").value),active:true};
 try{
  const saved=id?await api(`/api/admin/products/${id}`,{method:"PUT",body:JSON.stringify(data)}):await api("/api/admin/products",{method:"POST",body:JSON.stringify(data)});
  const file=document.querySelector("#productImage").files[0];if(file){const fd=new FormData();fd.append("image",file);await fetch(`/api/admin/products/${saved.id}/images`,{method:"POST",body:fd}).then(async r=>{if(!r.ok)throw new Error((await r.json()).error||"Erro no upload")})}
  document.querySelector("#productModal").classList.remove("open");loadTab();
 }catch(err){alert(err.message)}
});
checkAuth();
