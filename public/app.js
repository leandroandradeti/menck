let storeLocale="pt-BR",storeCurrency="BRL";
const format = value => new Intl.NumberFormat(storeLocale,{style:"currency",currency:storeCurrency}).format(value);
const escapeHtml = value => String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
let state={categories:[],products:[],whatsappNumber:"",category:"todos",search:"",view:"cards",selectedOptions:{},cart:[],dialogProduct:null,dialogOption:null,qty:1};

async function loadCatalog(){
  const response=await fetch("/api/catalog");
  if(!response.ok)throw new Error("Não foi possível carregar o cardápio");
  const data=await response.json();
  state.categories=data.categories;state.products=data.products;state.whatsappNumber=data.whatsappNumber;
  const storeProfile=window.applyStoreProfile(data.storeProfile);
  storeLocale=storeProfile.locale;storeCurrency=storeProfile.currency;
  renderCart();
  const savedView=localStorage.getItem("storefront_menu_view");
  state.view=savedView==="list"||savedView==="cards"?savedView:data.defaultMenuView==="list"?"list":"cards";
  const featured=state.products.find(product=>mainImage(product));
  if(featured){
    const heroImage=document.querySelector("#heroImage");
    heroImage.src=mainImage(featured);heroImage.alt=featured.name;heroImage.hidden=false;
    document.querySelector(".hero-image-fallback").hidden=true;
    heroImage.onerror=()=>{heroImage.hidden=true;document.querySelector(".hero-image-fallback").hidden=false};
  }
  state.cart=state.cart.map(item=>{
    if(item.productId)return item;
    const matches=state.products.filter(product=>product.name===item.name);
    if(matches.length!==1)return item;
    const product=matches[0];
    const selectedOption=product.options.find(option=>(option.fullLabel||option.label)===item.option||option.label===item.option);
    if(product.options.length&&!selectedOption)return item;
    return {...item,productId:product.id,optionId:selectedOption?.id||null};
  });
  renderCategories();setMenuView(state.view,false);renderProducts();
}
function renderCategories(){
  const nav=document.querySelector("#categoryNav");
  nav.innerHTML=`<button class="${state.category==="todos"?"active":""}" data-category="todos">Todos</button>`+
    state.categories.map(c=>`<button class="${state.category===c.slug?"active":""}" data-category="${escapeHtml(c.slug)}">${escapeHtml(c.name)}</button>`).join("");
}
function mainImage(p){return p.images?.find(i=>i.isMain)?.path||p.images?.[0]?.path||""}
function setMenuView(view,persist=true){
  state.view=view==="list"?"list":"cards";
  document.querySelector("#productsGrid").dataset.view=state.view;
  document.querySelectorAll("[data-menu-view]").forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.menuView===state.view)));
  if(persist)localStorage.setItem("storefront_menu_view",state.view);
}
function renderProduct(p){
  const image=mainImage(p),unavailable=p.active===false,selectedOption=state.selectedOptions[p.id]??0,badge=p.featured?"Destaque":"";
  return `<article class="product-card${image?"":" without-image"}">
    <div class="product-image-wrap ${image?"has-image":"no-image"}">${image?`<img src="${escapeHtml(image)}" alt="${escapeHtml(p.name)}" width="1600" height="1000" loading="lazy" decoding="async" onerror="this.closest('.product-card').classList.add('without-image');this.parentElement.classList.remove('has-image');this.parentElement.classList.add('no-image');this.remove()"><span aria-hidden="true">${escapeHtml(p.name.charAt(0)||"P")}</span>`:`<span aria-hidden="true">${escapeHtml(p.name.charAt(0)||"P")}</span>`}</div>
    <div class="product-body">
      <div class="product-main">
        <div class="product-title"><h3>${escapeHtml(p.name)}</h3>${badge?`<span class="featured-badge">${badge}</span>`:""}${unavailable?'<span class="availability-badge">Indisponível</span>':""}</div>
        <p>${escapeHtml(p.description||"")}</p>
        ${p.options?.length?`<div class="option-row">${p.options.slice(0,4).map((o,i)=>`<button type="button" data-option="${i}" data-id="${escapeHtml(p.id)}" class="${i===selectedOption?"active":""}" ${unavailable?"disabled":""}>${escapeHtml(o.label)}</button>`).join("")}</div>`:""}
      </div>
      <div class="product-foot"><span class="price" id="price-${escapeHtml(p.id)}">${format(p.options?.[selectedOption]?.price??p.options?.[0]?.price??p.price)}</span>${unavailable?'<button type="button" disabled>Indisponível</button>':`<button type="button" data-add="${escapeHtml(p.id)}">Adicionar</button>`}</div>
    </div>
  </article>`;
}
function renderProducts(){
  const q=state.search.toLowerCase();
  const items=state.products.filter(p=>(state.category==="todos"||p.category.slug===state.category)&&(!q||`${p.name} ${p.description}`.toLowerCase().includes(q)));
  const availableCount=items.filter(product=>product.active!==false).length;
  document.querySelector("#categorySummary").textContent=`Exibindo ${items.length} ${items.length===1?"item":"itens"} · ${availableCount} disponíveis`;
  const grid=document.querySelector("#productsGrid");
  grid.setAttribute("aria-busy","false");
  const groups=state.category==="todos"
    ?state.categories.map(category=>({category,products:items.filter(product=>product.categoryId===category.id)})).filter(group=>group.products.length)
    :[{category:state.categories.find(category=>category.slug===state.category),products:items}];
  grid.innerHTML=items.length?groups.map(group=>`<section class="product-category" aria-labelledby="category-title-${escapeHtml(group.category?.id)}">
    <h3 id="category-title-${escapeHtml(group.category?.id)}">${escapeHtml(group.category?.name||"Catálogo")}</h3>
    <div class="product-list ${state.view==="list"?"menu-list":"card-grid"}">${group.products.map(renderProduct).join("")}</div>
  </section>`).join(""):`<p class="no-products">${state.products.length?"Não encontramos produtos para os filtros selecionados. Ajuste a busca ou escolha outra categoria.":"Nenhum produto está disponível no catálogo no momento."}</p>`;
}
document.querySelector("#menuViewToggle").addEventListener("click",e=>{
  const button=e.target.closest("[data-menu-view]");if(!button||button.dataset.menuView===state.view)return;
  setMenuView(button.dataset.menuView);renderProducts();
});
document.querySelector("#categoryNav").addEventListener("click",e=>{
  const b=e.target.closest("[data-category]");if(!b)return;state.category=b.dataset.category;renderCategories();renderProducts();
});
document.querySelector("#searchInput").addEventListener("input",e=>{state.search=e.target.value.toLowerCase();renderProducts()});

document.querySelector("#productsGrid").addEventListener("click",e=>{
  const option=e.target.closest("[data-option]");if(option){
    const card=option.closest(".product-card");card.querySelectorAll("[data-option]").forEach(x=>x.classList.remove("active"));option.classList.add("active");
    const p=state.products.find(x=>x.id===Number(option.dataset.id));if(!p)return;
    const selectedOption=Number(option.dataset.option);state.selectedOptions[p.id]=selectedOption;
    document.querySelector(`#price-${p.id}`).textContent=format(p.options[selectedOption].price);return;
  }
  const add=e.target.closest("[data-add]");if(!add)return;
  const product=state.products.find(p=>p.id===Number(add.dataset.add));if(product)openDialog(product,state.selectedOptions[product.id]??0);
});
function openDialog(p,optionIndex=0){
  const selectedIndex=p.options?.[optionIndex]?optionIndex:0;
  state.dialogProduct=p;state.dialogOption=p.options?.[selectedIndex]||null;state.qty=1;
  const image=document.querySelector("#dialogImage"),imagePath=mainImage(p);
  image.hidden=!imagePath;if(imagePath){image.src=imagePath;image.alt=p.name;image.onerror=()=>{image.hidden=true}}else image.removeAttribute("src");
  document.querySelector("#dialogTitle").textContent=p.name;document.querySelector("#dialogDescription").textContent=p.description;
  document.querySelector("#dialogOptions").innerHTML=p.options?.length?p.options.map((o,i)=>`<button type="button" class="option-choice ${i===selectedIndex?"selected":""}" data-dialog-option="${i}">${escapeHtml(o.fullLabel||o.label)} — ${format(o.price)}</button>`).join(""):"";
  document.querySelector("#dialogQty").textContent="1";document.querySelector("#productDialog").showModal();
}
document.querySelector("#dialogOptions").addEventListener("click",e=>{
  const b=e.target.closest("[data-dialog-option]");if(!b)return;document.querySelectorAll("[data-dialog-option]").forEach(x=>x.classList.remove("selected"));b.classList.add("selected");
  const optionIndex=Number(b.dataset.dialogOption);state.dialogOption=state.dialogProduct.options[optionIndex];state.selectedOptions[state.dialogProduct.id]=optionIndex;
  const productCard=document.querySelector(`#productsGrid [data-add="${state.dialogProduct.id}"]`)?.closest(".product-card");
  if(productCard){
    productCard.querySelectorAll("[data-option]").forEach(option=>option.classList.toggle("active",Number(option.dataset.option)===optionIndex));
    const price=productCard.querySelector(`#price-${state.dialogProduct.id}`);if(price)price.textContent=format(state.dialogOption.price);
  }
});
document.querySelector("#closeDialog").onclick=()=>document.querySelector("#productDialog").close();
document.querySelector("#minusQty").onclick=()=>{if(state.qty>1){state.qty--;document.querySelector("#dialogQty").textContent=state.qty}};
document.querySelector("#plusQty").onclick=()=>{state.qty++;document.querySelector("#dialogQty").textContent=state.qty};
let cartButtonAnimationTimeout;
function animateCartAddition(sourceRect,imagePath){
  const cartButton=document.querySelector("#cartButton");
  const count=document.querySelector("#cartCount");
  cartButton.classList.remove("added");
  void cartButton.offsetWidth;
  cartButton.classList.add("added");
  window.clearTimeout(cartButtonAnimationTimeout);
  cartButtonAnimationTimeout=window.setTimeout(()=>cartButton.classList.remove("added"),650);
  if(!window.matchMedia("(prefers-reduced-motion: reduce)").matches){
    count.classList.remove("bump");
    void count.offsetWidth;
    count.classList.add("bump");
    const targetRect=cartButton.getBoundingClientRect();
    const flyer=imagePath?document.createElement("img"):document.createElement("span");
    const size=68;
    flyer.className="cart-flight";
    flyer.setAttribute("aria-hidden","true");
    if(imagePath){flyer.alt="";flyer.src=imagePath}
    else flyer.textContent="+";
    flyer.style.left=`${sourceRect.left+sourceRect.width/2-size/2}px`;
    flyer.style.top=`${sourceRect.top+sourceRect.height/2-size/2}px`;
    document.body.append(flyer);
    if(typeof flyer.animate==="function"){
      const deltaX=targetRect.left+targetRect.width/2-(sourceRect.left+sourceRect.width/2);
      const deltaY=targetRect.top+targetRect.height/2-(sourceRect.top+sourceRect.height/2);
      const animation=flyer.animate(
        [{transform:"translate(0,0) scale(1)",opacity:1},{transform:`translate(${deltaX}px,${deltaY}px) scale(.2)`,opacity:0}],
        {duration:560,easing:"cubic-bezier(.2,.7,.25,1)",fill:"forwards"},
      );
      animation.onfinish=()=>flyer.remove();
    }else flyer.remove();
  }
}
document.querySelector("#dialogAdd").onclick=()=>{
  const p=state.dialogProduct;const option=state.dialogOption;const price=option?.price||p.price;const label=option?(option.fullLabel||option.label):p.unitLabel||"";
  const dialogImage=document.querySelector("#dialogImage");
  const source=(dialogImage.hidden||!dialogImage.getBoundingClientRect().width)?document.querySelector("#dialogAdd"):dialogImage;
  const sourceRect=source.getBoundingClientRect();
  const imagePath=mainImage(p);
  const key=`${p.id}-${label||"simple"}`;const found=state.cart.find(i=>i.key===key);
  if(found)found.quantity+=state.qty;else state.cart.push({key,productId:p.id,optionId:option?.id||null,name:p.name,option:label,price,quantity:state.qty,image:imagePath});
  saveCart();document.querySelector("#productDialog").close();
  animateCartAddition(sourceRect,imagePath);
};
function saveCart(){localStorage.setItem("storefront_cart",JSON.stringify(state.cart));renderCart()}
try{state.cart=JSON.parse(localStorage.getItem("storefront_cart")||"[]")}catch{state.cart=[]}
function renderCart(){
  const count=state.cart.reduce((n,i)=>n+i.quantity,0),total=state.cart.reduce((n,i)=>n+i.price*i.quantity,0);
  document.querySelector("#cartCount").textContent=count;document.querySelector("#cartTotal").textContent=format(total);document.querySelector("#drawerSummary").textContent=`${count} ${count===1?"item":"itens"}`;
  document.querySelector("#cartButton").setAttribute("aria-label",`Abrir sacola, ${count} ${count===1?"item":"itens"}`);
  document.querySelector("#cartItems").innerHTML=state.cart.length?state.cart.map(i=>`<div class="cart-item"><div class="cart-controls"><button type="button" data-minus="${escapeHtml(i.key)}">−</button><button type="button" data-plus="${escapeHtml(i.key)}">+</button></div><strong>${escapeHtml(i.name)}</strong><span>${i.option?escapeHtml(i.option)+" · ":""}${format(i.price)} × ${i.quantity}</span></div>`).join(""):"<p>Sua sacola está vazia.</p>";
  document.querySelector("#checkout").disabled=!state.cart.length;
}
document.querySelector("#cartItems").addEventListener("click",e=>{
  const minus=e.target.closest("[data-minus]"),plus=e.target.closest("[data-plus]");
  if(!minus&&!plus)return;const key=(minus||plus).dataset.minus||(minus||plus).dataset.plus;const item=state.cart.find(i=>i.key===key);if(!item)return;
  if(minus)item.quantity--;else item.quantity++;
  if(item.quantity<=0)state.cart=state.cart.filter(i=>i.key!==key);saveCart();
});
document.querySelector("#cartButton").onclick=()=>{document.querySelector("#cartDrawer").classList.add("open");document.querySelector("#overlay").classList.add("open")};
function closeCart(){document.querySelector("#cartDrawer").classList.remove("open");document.querySelector("#overlay").classList.remove("open")}
document.querySelector("#closeCart").onclick=closeCart;document.querySelector("#overlay").onclick=closeCart;
function setCheckoutState(status){
  const button=document.querySelector("#checkout");
  const label=document.querySelector("#checkoutLabel");
  const icon=document.querySelector("#checkoutIcon");
  button.classList.remove("is-processing","is-success");
  button.disabled=status!=="idle"||state.cart.length===0;
  if(status==="processing"){
    button.classList.add("is-processing");button.setAttribute("aria-busy","true");
    label.textContent="Finalizando pedido...";icon.textContent="";
  }else if(status==="success"){
    button.classList.add("is-success");button.setAttribute("aria-busy","true");
    label.textContent="Pedido pronto! Abrindo WhatsApp";icon.textContent="✓";
  }else{
    button.removeAttribute("aria-busy");
    label.textContent="Continuar pelo WhatsApp";icon.textContent="→";
  }
}
function waitForCheckoutAnimation(){
  if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return Promise.resolve();
  return new Promise(resolve=>window.setTimeout(resolve,650));
}
function createCheckoutToken(){
  if(window.crypto?.randomUUID)return window.crypto.randomUUID();
  const bytes=new Uint8Array(16);
  if(window.crypto?.getRandomValues)window.crypto.getRandomValues(bytes);
  else for(let i=0;i<bytes.length;i++)bytes[i]=Math.floor(Math.random()*256);
  bytes[6]=(bytes[6]&0x0f)|0x40;bytes[8]=(bytes[8]&0x3f)|0x80;
  const hex=Array.from(bytes,byte=>byte.toString(16).padStart(2,"0")).join("");
  return `${hex.slice(0,8)}-${hex.slice(8,12)}-${hex.slice(12,16)}-${hex.slice(16,20)}-${hex.slice(20)}`;
}
document.querySelector("#checkout").onclick=async()=>{
  const name=document.querySelector("#customerName"),phone=document.querySelector("#customerPhone"),error=document.querySelector("#checkoutError");
  error.textContent="";
  if(!name.reportValidity()||!phone.reportValidity())return;
  const note=document.querySelector("#orderNote").value;
  const total=state.cart.reduce((sum,item)=>sum+item.price*item.quantity,0);
  const checkoutToken=createCheckoutToken();
  let registeredOrder=null;
  const payload={
    checkoutToken,
    customerName:name.value.trim(),
    customerPhone:phone.value.trim(),
    note:note.trim()||undefined,
    items:state.cart.map(item=>({productId:item.productId,optionId:item.optionId,quantity:item.quantity}))
  };
  setCheckoutState("processing");
  try{
    const response=await fetch("/api/orders",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
    const result=await response.json().catch(()=>({}));
    if(!response.ok)throw new Error(result.error||"Não foi possível registrar o pedido.");
    registeredOrder=result;
  }catch(checkoutError){
    setCheckoutState("idle");
    error.textContent=checkoutError instanceof Error?checkoutError.message:"Não foi possível registrar o pedido.";
    return;
  }
  const lines=[`Olá! Gostaria de fazer este pedido:${registeredOrder?.orderCode?" "+registeredOrder.orderCode:""}`,...state.cart.map(item=>`• ${item.quantity}x ${item.name}${item.option?" ("+item.option+")":""} — ${format(item.price*item.quantity)}`),`Nome: ${name.value}`,`Telefone: ${phone.value}`,...(note?[`Observações: ${note}`]:[]),"",`Total: ${format(total)}`];
  const whatsappNumber=state.whatsappNumber.replace(/\D/g,"");
  if(!whatsappNumber){setCheckoutState("idle");error.textContent="O pedido foi registrado, mas o WhatsApp da loja ainda não está configurado.";return}
  const whatsappUrl=`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(lines.join("\n"))}`;
  await waitForCheckoutAnimation(180);
  setCheckoutState("success");
  await waitForCheckoutAnimation(450);
  state.cart=[];
  saveCart();
  location.assign(whatsappUrl);
};
loadCatalog().catch(()=>{
  document.querySelector("#categorySummary").textContent="O catálogo não pôde ser carregado.";
  document.querySelector("#productsGrid").innerHTML='<div class="no-products">Verifique sua conexão e tente novamente.<br><button class="primary" id="retryCatalog" type="button" style="margin-top:12px">Tentar novamente</button></div>';
  document.querySelector("#retryCatalog").onclick=()=>loadCatalog().catch(()=>{document.querySelector("#categorySummary").textContent="Ainda não foi possível carregar o catálogo."});
});
renderCart();
