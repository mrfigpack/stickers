// Links próprios dos afiliados usam a mesma loja, sem alterar preços.
const affiliatePath = location.pathname.replace(/\/index\.html$/, '/').match(/^\/stickers\/([a-z][a-z0-9-]{1,39})\/?$/);
const affiliateQuery=new URLSearchParams(location.search||'').get('ref');
const storeAffiliate = /^[a-z][a-z0-9-]{1,39}$/.test(affiliateQuery||'')?affiliateQuery:affiliatePath&&!['insta','tiktok','facebook'].includes(affiliatePath[1])?affiliatePath[1]:null;
const sourcePath=location.pathname.replace(/\/index\.html$/, '/').match(/^\/stickers\/(insta|tiktok|facebook)\/?$/);
let storeSource=storeAffiliate?'instagram':sourcePath?(sourcePath[1]==='insta'?'instagram':sourcePath[1]):undefined;
try{const saved=JSON.parse(localStorage.getItem('figpack-origin')||'null');if(!storeSource&&saved&&['instagram','tiktok','facebook'].includes(saved.source)&&Number.isFinite(saved.at)&&Date.now()-saved.at>=0&&Date.now()-saved.at<1800000)storeSource=saved.source;if(sourcePath||storeAffiliate)localStorage.setItem('figpack-origin',JSON.stringify({source:storeSource,at:Date.now()}));}catch{}
const DELIVERY_ORIGIN = "https://srv2030058.hstgr.cloud";
const DELIVERY_PRODUCTS = { "combo-completo": "combo", "respostas-impertinentes": "respostas", "proibido": "proibido", "musicas": "musicas", "animezando": "animezando", "cantadas": "cantadas" };
let onlineProducts = new Map();
let onlineLoaded = false;
let onlineUnavailable = false;
function selectedDeliveryId(pack){return DELIVERY_PRODUCTS[pack.id]+(pack.withAudio?'-audio':'');}
function deliveryReady(pack){return !(pack.withAudio&&audioComingSoon.has(pack.id))&&onlineProducts.get(selectedDeliveryId(pack))?.available===true;}
function deliveryLink(pack){return `${DELIVERY_ORIGIN}/?pack=${encodeURIComponent(onlineProducts.get(selectedDeliveryId(pack))?.id||selectedDeliveryId(pack))}${storeAffiliate?'&ref='+encodeURIComponent(storeAffiliate):''}${storeSource?'&origem='+storeSource:''}`;}
function variantName(pack){return pack.withAudio?'Com áudio':'Normais';}
function packPrice(pack){const p=onlineProducts.get(selectedDeliveryId(pack));return new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format((p?.amountCents||(pack.withAudio?(pack.id==='combo-completo'?2990:1990):(pack.id==='combo-completo'?1999:1490)))/100);}
const audioComingSoon=new Set(['animezando','cantadas']);
function versionOrder(pack){return audioComingSoon.has(pack.id)?[false,true]:[true,false];}
function versionOptions(pack){return `<fieldset class="pack-versions"><legend>Escolha a versão</legend>${versionOrder(pack).map(withAudio=>`<button type="button" data-version-pack="${pack.id}" data-audio="${withAudio?'yes':'no'}" aria-pressed="${Boolean(pack.withAudio)===withAudio}" class="${Boolean(pack.withAudio)===withAudio?'selected':''}">${withAudio?'Com áudio':'Normais'} <b>${withAudio&&audioComingSoon.has(pack.id)?'Em breve':packPrice({...pack,withAudio})}</b></button>`).join('')}<small>Com áudio: figurinhas com som. Normais: figurinhas tradicionais.</small></fieldset>`;}

function purchaseButton(pack,className='buy-button',label='Comprar'){
 const purchase=deliveryReady(pack)?`<a class="${className}" href="${deliveryLink(pack)}" rel="noopener">Comprar ${variantName(pack).toLowerCase()} ↗</a>`:`<span class="${className} delivery-unavailable" aria-disabled="true">${!onlineLoaded?'Carregando...':onlineUnavailable?'Indisponível agora':pack.withAudio?'Com áudio em breve':'Em preparação'}</span>`;
 return versionOptions(pack)+`<p class="selected-version">Versão escolhida: <strong>${variantName(pack)}</strong></p><div class="purchase-options">${purchase}<a class="whatsapp-option" href="${supportLink(pack)}" target="_blank" rel="noopener noreferrer">Atendimento via WhatsApp</a></div>`;
}
function supportLink(pack){return 'https://wa.me/558892910298?text='+encodeURIComponent(storeAffiliate==='helena'?'Olá! Vim pela loja!':'Olá! Gostaria de saber sobre os packs');}
function refreshComboOffer(){const combo=packs.find(p=>p.id==='combo-completo');document.querySelector('#online-combo-action').innerHTML=purchaseButton(combo,'button dark');document.querySelector('#online-combo-price').textContent=packPrice(combo);}
document.addEventListener('click',event=>{const option=event.target.closest('[data-version-pack]');if(!option)return;const pack=packs.find(p=>p.id===option.dataset.versionPack);if(!pack)return;pack.withAudio=option.dataset.audio==='yes';renderCatalog();renderTabs();renderPanel();refreshComboOffer();});

async function loadDeliveryCatalog() {
  try {
    const response = await fetch(DELIVERY_ORIGIN + '/api/catalog', { cache: 'no-store', signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error('Catálogo indisponível');
    const data = await response.json(); if (!Array.isArray(data.products)) throw new Error('Catálogo inválido');
    for (const product of data.products) {
      if (typeof product.id !== 'string' || typeof product.available !== 'boolean' || !Number.isSafeInteger(product.amountCents) || product.amountCents < 1) continue;
      const metadata = { id: product.id, available: product.available, amountCents: product.amountCents };
      onlineProducts.set(product.id, metadata);
      if (typeof product.storeId === 'string') onlineProducts.set(product.storeId, metadata);
    }
    // The amount displayed must match the amount that will be charged on the server.
    
  } catch { onlineUnavailable = true; }
  onlineLoaded = true; renderCatalog(); renderPanel();
  const combo = packs.find(pack => pack.id === 'combo-completo');
  refreshComboOffer();
  const price = document.querySelector('#online-combo-price'); if (price) price.textContent = packPrice(combo);
  document.querySelector('#delivery-store-status').textContent = onlineUnavailable ? 'As compras estão temporariamente indisponíveis. Tente novamente em alguns instantes.' : 'Escolha seu pack e a versão com áudio ou normal, confirme seu email e pague com Pix ou cartão. Receba o acesso na conversa e por email após a confirmação.' + (packs.some(pack => !deliveryReady(pack)) ? ' Alguns packs estarão disponíveis em breve.' : '');
}
const packs = [
  {
    id: "combo-completo",
    name: "Combo Completo",
    category: "combos",
    count: "+800",
    price: "R$ 19,99",
    image: "packs/combo.png",
    buy: "https://mpago.la/2SVyKpG",
    description: "Todos os packs da Mr FigPack em um único combo.",
    badge: "Mais vendido",
    details: {
      title: "Todos os packs em uma só coleção.",
      intro: "O pacote mais completo da Mr FigPack, feito para quem quer ter uma resposta pronta para qualquer conversa.",
      highlights: ["Dandadan e animes em geral", "Respostas Impertinentes", "Blue Lock, Gojo e Sukuna", "Humor, memes e reações"],
      note: "Pagamento único. Abra os canais e adicione os packs ao seu WhatsApp."
    }
  },
  {
    id: "respostas-impertinentes",
    name: "Respostas Impertinentes",
    category: "humor",
    count: "+500",
    price: "R$ 14,90",
    image: "packs/respostas.png",
    buy: "https://mpago.la/1gspLAS",
    description: "Respostas atravessadas, ironia e deboche para qualquer conversa.",
    badge: "Favorito",
    details: {
      title: "A resposta certa, no tom errado.",
      intro: "Mais de 500 figurinhas normais para responder amigos, provocar o grupo e encerrar qualquer assunto com personalidade.",
      highlights: ["Respostas rápidas", "Ironia e deboche", "Memes para grupos", "Reações para o dia a dia"],
      note: "Uma coleção grande para variar as respostas sem repetir sempre as mesmas figurinhas."
    }
  },
  {
    id: "proibido",
    name: "Proibido",
    category: "ousadas",
    count: "+120",
    price: "R$ 14,90",
    image: "packs/proibido.png",
    buy: "https://mpago.la/2uNGY91",
    description: "Figurinhas sem filtro para os grupos mais íntimos.",
    badge: "+18",
    details: {
      title: "Sem filtro e só para os íntimos.",
      intro: "Uma seleção ousada, feita para conversas adultas e grupos em que a zoeira não tem limite.",
      highlights: ["Conteúdo +18", "Humor sem censura", "Reações ousadas", "Mais de 120 figurinhas normais"],
      note: "Indicado exclusivamente para maiores de 18 anos e para uso responsável."
    }
  },
  {
    id: "musicas",
    name: "Músicas",
    category: "frases",
    count: "+30",
    price: "R$ 14,90",
    image: "packs/musicas.png",
    buy: "https://mpago.la/23YmnGU",
    description: "Trechos e refrões para responder com a música certa.",
    badge: "Musical",
    details: {
      title: "Quando uma letra diz tudo.",
      intro: "Trechos, refrões e frases musicais transformados em figurinhas para combinar com cada momento da conversa.",
      highlights: ["Trechos marcantes", "Frases românticas", "Respostas musicais", "Mais de 30 figurinhas normais"],
      note: "Uma seleção compacta para quem sempre encontra uma música para responder."
    }
  },
  {
    id: "animezando",
    name: "Animezando",
    category: "cultura pop",
    count: "+100",
    price: "R$ 14,90",
    image: "packs/animezando.png",
    buy: "https://mpago.la/1UUA26J",
    description: "Memes e reações de vários universos de anime.",
    badge: "Otaku",
    details: {
      title: "Memes de anime para qualquer batalha.",
      intro: "Figurinhas aleatórias de vários animes e de cenas que viraram meme, reunidas no estilo otaku zueiro da Mr FigPack.",
      highlights: ["Vários universos de anime", "Cenas que viraram meme", "Reações otaku", "Mais de 100 figurinhas normais"],
      note: "Pagamento único. Adicione as figurinhas ao seu WhatsApp para guardá-las."
    }
  },
  {
    id: "cantadas",
    name: "Cantadas",
    category: "frases",
    count: "+40",
    price: "R$ 14,90",
    image: "packs/cantadas.png",
    buy: "https://mpago.la/2hy4ZWz",
    description: "Cantadas engraçadas para flertar, puxar assunto e mandar indireta.",
    badge: "Flerte",
    details: {
      title: "Do flerte fofo à cantada sem vergonha.",
      intro: "Figurinhas com cantadas engraçadas para quebrar o gelo, puxar assunto e mandar aquela indireta.",
      highlights: ["Cantadas engraçadas", "Flerte e indiretas", "Respostas românticas", "Mais de 40 figurinhas normais"],
      note: "Compre uma vez e mantenha o acesso ao pack para sempre."
    }
  }
];

for(const pack of packs)pack.withAudio=!audioComingSoon.has(pack.id);

const state = { filter: "todos", query: "", activePackId: "combo-completo" };
const packPreviews = {
  "respostas-impertinentes": [
    "previews/respostas-01.gif?v=20260719-18",
    "previews/respostas-09.gif?v=20260719-18",
    "previews/respostas-03.gif?v=20260719-18",
    "previews/respostas-04.gif?v=20260719-18",
    "previews/respostas-05.gif?v=20260719-18",
    "previews/respostas-06.gif?v=20260719-18",
    "previews/respostas-07.gif?v=20260719-18",
    "previews/respostas-08.gif?v=20260719-18",
    "previews/respostas-02.gif?v=20260719-18"

  ],
  proibido: [
    "previews/proibido-01.gif?v=20260719-18",
    "previews/proibido-02.gif?v=20260719-18",
    "previews/proibido-03.gif?v=20260719-18",
    "previews/proibido-04.gif?v=20260719-18",
    "previews/proibido-05.gif?v=20260719-18",
    "previews/proibido-06.gif?v=20260719-18",
    "previews/proibido-07.gif?v=20260719-18",
    "previews/proibido-08.gif?v=20260719-18"
  ],
  animezando: [
    "previews/anime-01.gif?v=20260719-19",
    "previews/anime-02.gif?v=20260719-19",
    "previews/anime-03.gif?v=20260719-19",
    "previews/anime-04.gif?v=20260719-19",
    "previews/anime-05.gif?v=20260719-19",
    "previews/anime-06.gif?v=20260719-19"
  ],
  musicas: [
    "previews/musicas-01.gif?v=20260719-20",
    "previews/musicas-02.gif?v=20260719-20",
    "previews/musicas-03.gif?v=20260719-20",
    "previews/musicas-04.gif?v=20260719-20",
    "previews/musicas-05.gif?v=20260719-20"
  ]
};
packPreviews["combo-completo"] = [
  ...packPreviews["respostas-impertinentes"],
  ...packPreviews.proibido,
  ...packPreviews.animezando,
  ...packPreviews.musicas
];
const grid = document.querySelector("#product-grid");
const catalogPreviewTrack = document.querySelector("#catalog-preview-track");
const emptyState = document.querySelector("#empty-state");
const tabs = document.querySelector("#detail-tabs");
const panelHost = document.querySelector("#detail-panel-host");
const search = document.querySelector("#pack-search");
const filterButtons = [...document.querySelectorAll("[data-filter]")];
const whatsappFloat = document.querySelector(".whatsapp-float");
const packsSection = document.querySelector("#packs");
let detailPreviewTimer = null;

if (whatsappFloat && packsSection) {
  const updateWhatsappVisibility = () => {
    const packsPosition = packsSection.getBoundingClientRect().top;
    whatsappFloat.classList.toggle("is-visible", packsPosition <= window.innerHeight);
  };

  if ("IntersectionObserver" in window) {
    const packsObserver = new IntersectionObserver(() => updateWhatsappVisibility(), { threshold: 0 });
    packsObserver.observe(packsSection);
  }

  window.addEventListener("scroll", updateWhatsappVisibility, { passive: true });
  window.addEventListener("resize", updateWhatsappVisibility);
  updateWhatsappVisibility();
}

function renderCatalogPreviewCarousel() {
  const carouselEntries = packs.flatMap((pack) => {
    if (["combo-completo", "politicando", "cantadas"].includes(pack.id)) return [];
    const previewImages = pack.id === "combo-completo" ? [] : (packPreviews[pack.id] || []);
    if (!previewImages.length) return [{ pack, previewImage: null, previewIndex: 0 }];
    return previewImages.map((previewImage, previewIndex) => ({ pack, previewImage, previewIndex }));
  });

  const items = carouselEntries.map(({ pack, previewImage, previewIndex }) => {
    const carouselImage = previewImage;
    return `
      <a href="#detalhes" class="catalog-preview-item catalog-preview-${pack.id}" data-carousel-pack="${pack.id}" aria-label="Ver detalhes do pack ${pack.name}">
        ${carouselImage
          ? `<img src="${carouselImage}" alt="Pr&eacute;via ${previewIndex + 1} do pack ${pack.name}" loading="lazy">`
          : `<span aria-hidden="true"><i class="bi bi-image"></i></span>`}
        <div class="catalog-preview-caption">${pack.name}${carouselImage ? ` ${String(previewIndex + 1).padStart(2, "0")}` : ""}</div>
      </a>
    `;
  }).join("");

  catalogPreviewTrack.innerHTML = `
    <div class="catalog-preview-group">${items}</div>
    <div class="catalog-preview-group" aria-hidden="true">${items}</div>
  `;
  catalogPreviewTrack
    .querySelectorAll('.catalog-preview-group[aria-hidden="true"] [data-carousel-pack]')
    .forEach((item) => item.setAttribute("tabindex", "-1"));
}

function normalize(value) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR");
}

const mascotFiles={"combo-completo":"combo","respostas-impertinentes":"respostas",proibido:"proibido",musicas:"musicas",animezando:"animezando",cantadas:"cantadas"};
function mascotImage(pack){return `packs/mascots/${mascotFiles[pack.id]}.png${pack.id==="respostas-impertinentes"?"?v=20261129-r2":""}`;}
function catalogVariant(pack,withAudio){
 const variant={...pack,withAudio},ready=deliveryReady(variant)&&!(withAudio&&audioComingSoon.has(pack.id));
 const title=withAudio?'Com áudio':'Normais';
 const copy=withAudio?'Figurinhas com som':'Figurinhas tradicionais';
 const body=`<span class="variant-icon"><i class="bi ${withAudio?'bi-headphones':'bi-volume-mute'}" aria-hidden="true"></i></span><span class="variant-copy"><strong>${title}</strong><small>${copy}</small></span><span class="variant-price"><b>${withAudio&&audioComingSoon.has(pack.id)?'':packPrice(variant)}</b><small>${ready?'Comprar ↗':!onlineLoaded?'Consultando…':onlineUnavailable?'Indisponível':'Em breve'}</small></span>`;
 return ready?`<a class="theme-variant ${withAudio?'with-sound':'no-sound'}" href="${deliveryLink(variant)}" aria-label="Comprar ${pack.name} ${title.toLowerCase()} por ${packPrice(variant)}">${body}</a>`:`<div class="theme-variant unavailable ${withAudio?'with-sound':'no-sound'}" aria-disabled="true">${body}</div>`;
}
function comboCard(pack,withAudio){
 const variant={...pack,withAudio},ready=deliveryReady(variant);
 const title=withAudio?'Combo com áudio':'Combo Normal';
 const buy=ready?`<a class="combo-buy" href="${deliveryLink(variant)}" aria-label="Comprar ${title} por ${packPrice(variant)}">Comprar <i class="bi bi-arrow-up-right" aria-hidden="true"></i></a>`:`<span class="combo-buy unavailable" aria-disabled="true">${!onlineLoaded?'Carregando…':onlineUnavailable?'Indisponível':'Em breve'}</span>`;
 return `<article class="theme-combo ${withAudio?'sound-combo':'classic-combo'}"><img class="theme-mascot" src="${withAudio?mascotImage(pack):'packs/mascots/classico.png'}" alt="Ícone Mr FigPack ${withAudio?'com fones de ouvido':'clássico sem fones'}"><div class="combo-info"><span class="combo-kicker">${withAudio?'DÊ SOM À CONVERSA':'O CLÁSSICO DA LOJA'}</span><h3>${title}</h3><p>${withAudio?'Todos os packs de figurinhas normais + Respostas, Proibido e Músicas com áudio.':'Todos os temas em figurinhas tradicionais.'}</p><span class="theme-chip"><i class="bi ${withAudio?'bi-headphones':'bi-volume-mute'}" aria-hidden="true"></i> ${withAudio?'Normais + 3 canais com áudio':'+800 figurinhas normais'}</span><div class="combo-footer"><strong class="combo-amount">${packPrice(variant)}</strong><div class="combo-card-actions">${buy}<a class="combo-support" href="${supportLink(variant)}" target="_blank" rel="noopener noreferrer" aria-label="Atendimento via WhatsApp sobre ${title}"><i class="bi bi-whatsapp" aria-hidden="true"></i> Atendimento</a></div></div></div></article>`;
}

function renderCatalog() {
 const query=normalize(state.query.trim());
 const visible=packs.filter(pack=>(state.filter==='todos'||pack.category===state.filter)&&(!query||normalize(`${pack.name} ${pack.category} ${pack.description}`).includes(query)));
 const openPacks=new Set([...grid.querySelectorAll('details[open]')].map(p=>p.dataset.themePack));
 const combo=visible.find(pack=>pack.id==='combo-completo');
 const individuals=visible.filter(pack=>pack.id!=='combo-completo');
 grid.classList.add('theme-catalog');
 grid.innerHTML=(combo?`<div class="theme-combos" aria-label="Combos por versão">${comboCard(combo,true)}${comboCard(combo,false)}</div>`:'')+(individuals.length?`<div class="theme-heading"><h3>Qual é o seu tipo de conversa?</h3><p>Toque no tema e escolha a versão. As quantidades anunciadas são das figurinhas normais; as figurinhas com áudio estão sendo adicionadas aos packs.</p></div><div class="theme-topics">${individuals.map(pack=>`<article class="theme-topic topic-${mascotFiles[pack.id]}"><details data-theme-pack="${pack.id}" ${openPacks.has(pack.id)?'open':''}><summary><img class="theme-mascot" src="${mascotImage(pack)}" alt="Ícone Mr FigPack no tema ${pack.name}" loading="lazy"><span class="theme-topic-name"><strong>${pack.name}</strong><small>${pack.id==='proibido'?'Humor adulto · +18':pack.description}</small><span class="theme-chip">${pack.count} figurinhas normais</span></span><span class="theme-start-price"><small>${audioComingSoon.has(pack.id)?'Normais':'Com áudio'}</small><b>${packPrice({...pack,withAudio:!audioComingSoon.has(pack.id)})}</b><i class="bi bi-chevron-down" aria-hidden="true"></i></span></summary><div class="theme-options"><p>Qual versão você quer levar?</p>${versionOrder(pack).map(audio=>catalogVariant(pack,audio)).join('')}<small class="version-warning">A quantidade anunciada é das figurinhas normais. As figurinhas com áudio estão sendo adicionadas aos packs. Confira a versão antes de comprar.</small></div></details><button class="theme-preview" type="button" data-pack-id="${pack.id}"><i class="bi bi-play-circle" aria-hidden="true"></i> Ver prévias e detalhes <span>↗</span></button></article>`).join('')}</div>`:'');
 emptyState.hidden=visible.length!==0;
}

function renderTabs() {
  tabs.innerHTML = packs.map((pack) => `
    <button class="detail-tab tab-${pack.id} ${pack.id==='combo-completo'&&!pack.withAudio?'tab-combo-normal':''} ${pack.id === state.activePackId ? "active" : ""}" type="button" role="tab"
      id="detail-tab-${pack.id}" aria-controls="detail-panel-${pack.id}"
      aria-selected="${pack.id === state.activePackId}" tabindex="${pack.id === state.activePackId ? "0" : "-1"}"
      data-tab-id="${pack.id}">${pack.name}</button>
  `).join("");
}

const tiktokPackVideos = [{"id": "7715856687319534868", "packId": "respostas-impertinentes", "label": "Respostas", "position": 1}, {"id": "7715597406020046101", "packId": "respostas-impertinentes", "label": "Respostas", "position": 2}, {"id": "7715183724324785414", "packId": "respostas-impertinentes", "label": "Respostas", "position": 3}, {"id": "7715185028338027777", "packId": "respostas-impertinentes", "label": "Respostas", "position": 4}, {"id": "7713662065973431573", "packId": "respostas-impertinentes", "label": "Respostas", "position": 5}, {"id": "7713661822078946566", "packId": "respostas-impertinentes", "label": "Respostas", "position": 6}, {"id": "7713029735713885461", "packId": "respostas-impertinentes", "label": "Respostas", "position": 7}, {"id": "7713029566553459974", "packId": "respostas-impertinentes", "label": "Respostas", "position": 8}, {"id": "7712982508018715925", "packId": "respostas-impertinentes", "label": "Respostas", "position": 9}, {"id": "7712609081323719943", "packId": "proibido", "label": "Proibido", "position": 10}, {"id": "7712508460910333192", "packId": "respostas-impertinentes", "label": "Respostas", "position": 11}, {"id": "7712150520378477842", "packId": "proibido", "label": "Proibido", "position": 12}];
function videosForPack(pack){return tiktokPackVideos.filter(v=>pack.id==='combo-completo'||v.packId===pack.id);}
function videoPreviewSection(pack){
 const videos=videosForPack(pack);if(!videos.length)return '';
 return `<section class="pack-video-previews compact-preview" aria-label="Vídeos de demonstração do pack ${pack.name}"><button class="preview-teaser" type="button" aria-label="Abrir vídeos de ${pack.name}"><span class="teaser-art" aria-hidden="true"><span class="teaser-bubble">${pack.id==='proibido'?'Só entre a gente…':'O grupo não perdoa 😂'}</span><span class="teaser-response">${pack.id==='proibido'?'SEM FILTRO.':'KKKK PRONTO.'}</span></span><span class="teaser-footer"><span class="teaser-play"><i class="bi bi-play-fill" aria-hidden="true"></i></span><span><strong>Assistir às prévias</strong><small>${videos.length} vídeos · ${pack.name}</small></span><i class="bi bi-arrow-up-right" aria-hidden="true"></i></span></button><dialog class="video-dialog" aria-label="Prévias em vídeo de ${pack.name}"><header class="video-modal-header"><div><strong>${pack.name}</strong><small>Prévias em vídeo</small></div><button class="video-close" type="button" aria-label="Fechar vídeo"><i class="bi bi-x-lg" aria-hidden="true"></i></button></header><div class="pack-video-stage"></div><div class="video-navigation"><button class="video-step" type="button" data-video-step="-1" aria-label="Vídeo anterior" disabled><i class="bi bi-chevron-left" aria-hidden="true"></i></button><div class="video-current" aria-live="polite"><strong>Prévia <span class="video-index">01</span><span class="video-index-total"> / ${String(videos.length).padStart(2,'0')}</span></strong><small class="video-pack-label">${videos[0].label}</small></div><button class="video-step" type="button" data-video-step="1" aria-label="Próximo vídeo"><i class="bi bi-chevron-right" aria-hidden="true"></i></button></div><div class="pack-video-options" role="group" aria-label="Escolher vídeo">${videos.map((v,i)=>`<button type="button" data-tiktok-index="${i}" aria-label="Assistir prévia ${i+1} de ${v.label}" aria-pressed="${i===0}"><span></span></button>`).join('')}</div><a class="video-tiktok-link" href="https://www.tiktok.com/@mrfigpack/video/${videos[0].id}" target="_blank" rel="noopener noreferrer"><i class="bi bi-tiktok" aria-hidden="true"></i> Abrir no TikTok ↗</a></dialog></section>`;
}
function setupVideoPreviews(pack){
 const section=panelHost.querySelector('.pack-video-previews');if(!section)return;const videos=videosForPack(pack),dialog=section.querySelector('dialog');let activeIndex=0;
 const show=index=>{const video=videos[index];if(!video)return;activeIndex=index;
  section.querySelectorAll('[data-tiktok-index]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.tiktokIndex)===index)));
  section.querySelector('.video-index').textContent=String(index+1).padStart(2,'0');section.querySelector('.video-pack-label').textContent=video.label;
  section.querySelector('[data-video-step="-1"]').disabled=index===0;section.querySelector('[data-video-step="1"]').disabled=index===videos.length-1;
  const frame=document.createElement('iframe');frame.src='https://www.tiktok.com/player/v1/'+video.id+'?autoplay=1&controls=1&volume_control=1&fullscreen_button=1&description=0&music_info=0&rel=0';frame.title='Prévia '+(index+1)+' · '+video.label+' · Mr FigPack';frame.allow='autoplay; fullscreen; encrypted-media; picture-in-picture';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';
  section.querySelector('.pack-video-stage').replaceChildren(frame);section.querySelector('.video-tiktok-link').href='https://www.tiktok.com/@mrfigpack/video/'+video.id;
 };
 dialog.addEventListener('close',()=>section.querySelector('.pack-video-stage').replaceChildren());
 dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const box=dialog.getBoundingClientRect();if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)dialog.close();});
 section.addEventListener('click',event=>{if(event.target.closest('.preview-teaser')){dialog.showModal();show(activeIndex);return;}if(event.target.closest('.video-close'))return dialog.close();const dot=event.target.closest('[data-tiktok-index]');if(dot)return show(Number(dot.dataset.tiktokIndex));const step=event.target.closest('[data-video-step]');if(step&&!step.disabled)show(activeIndex+Number(step.dataset.videoStep));});
}

function renderPanel() {
  panelHost.querySelector('dialog[open]')?.close();
  const pack = packs.find((item) => item.id === state.activePackId) || packs[0];
  const previewImages = packPreviews[pack.id] || [];
  const previewCards = Array.from({ length: Math.max(4, previewImages.length) }, (_, index) => {
    const previewImage = previewImages[index];
    return `
      <figure class="preview-card ${previewImage ? "has-image" : ""}" data-preview-index="${index}">
        <span class="preview-placeholder">
          ${previewImage
            ? `<img src="${previewImage}" alt="Exemplo de figurinha do pack ${pack.name}" loading="lazy">`
            : `<i class="bi bi-image" aria-hidden="true"></i>`}
        </span>
        <figcaption>${previewImage ? "Exemplo real" : `Pr&eacute;via ${String(index + 1).padStart(2, "0")}`}</figcaption>
      </figure>
    `;
  }).join("");
  panelHost.innerHTML = `
    <article class="detail-panel detail-${pack.id} ${pack.id==='combo-completo'&&!pack.withAudio?'detail-combo-normal':''}" role="tabpanel" id="detail-panel-${pack.id}" aria-labelledby="detail-tab-${pack.id}">
      <div class="detail-cover">
        <span class="product-badge">${pack.badge}</span><span class="audio-cover-label">${variantName(pack)}</span>
        <img class="detail-mascot" src="${mascotImage(pack)}" alt="Ícone Mr FigPack no tema ${pack.name}">
        <span class="cover-count">${pack.count}<small>figurinhas normais</small></span>
      </div>
      <div class="detail-copy">
        <div class="detail-meta"><span>${pack.category}</span><span>Pagamento &uacute;nico</span></div>
        <h3>${pack.details.title}</h3>
        ${videosForPack(pack).length?'':`<p>${pack.details.intro}</p>`}
        ${videoPreviewSection(pack)}
        ${videosForPack(pack).length?'<details class="still-previews"><summary>Ver figurinhas normais <i class="bi bi-chevron-down" aria-hidden="true"></i></summary>':''}
        <section class="pack-preview" aria-label="Pr&eacute;vias do pack ${pack.name}">
          <div class="preview-heading">
            <strong>Veja uma pr&eacute;via</strong>
            <small>${previewImages.length ? `${previewImages.length} ${previewImages.length === 1 ? "imagem adicionada" : "imagens adicionadas"}` : "Imagens em breve"}</small>
          </div>
          <div class="detail-preview-carousel">
            <button class="preview-nav preview-prev" type="button" aria-label="Pr&eacute;via anterior"><i class="bi bi-chevron-left" aria-hidden="true"></i></button>
            <div class="preview-track">${previewCards}</div>
            <button class="preview-nav preview-next" type="button" aria-label="Pr&oacute;xima pr&eacute;via"><i class="bi bi-chevron-right" aria-hidden="true"></i></button>
          </div>
        </section>
        ${videosForPack(pack).length?'</details>':''}
        ${videosForPack(pack).length?`<details class="pack-more-info"><summary>Sobre este pack <i class="bi bi-chevron-down" aria-hidden="true"></i></summary><p>${pack.details.intro}</p>`:''}
        <ul>${pack.details.highlights.map((item) => `<li><span aria-hidden="true"><i class="bi bi-check-lg"></i></span>${item}</li>`).join("")}</ul>
        <div class="detail-note"><span aria-hidden="true"><i class="bi bi-info-circle-fill"></i></span><p>${pack.details.note}</p></div>
        ${videosForPack(pack).length?'</details>':''}
        <div class="detail-buy-row">
          <div class="price"><small>${variantName(pack)}</small><strong>${packPrice(pack)}</strong></div>
          ${purchaseButton(pack, "button primary")}
        </div>
        <small class="delivery-copy">Após a confirmação do pagamento, volte à página da compra para abrir seu canal. Guarde o link ou acesse “Minhas entregas” no mesmo navegador.</small>
      </div>
    </article>
  `;
  setupDetailPreviewCarousel();
  setupVideoPreviews(pack);
}

function setupDetailPreviewCarousel() {
  if (detailPreviewTimer) clearInterval(detailPreviewTimer);

  const carousel = panelHost.querySelector(".detail-preview-carousel");
  const track = carousel?.querySelector(".preview-track");
  const previousButton = carousel?.querySelector(".preview-prev");
  const nextButton = carousel?.querySelector(".preview-next");
  if (!carousel || !track || !previousButton || !nextButton) return;

  const movePreview = (direction) => {
    const card = track.querySelector(".preview-card");
    if (!card) return;
    const step = card.getBoundingClientRect().width + 8;
    const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - step / 2;
    const atStart = track.scrollLeft <= 1;

    if (direction > 0 && atEnd) track.scrollTo({ left: 0, behavior: "smooth" });
    else if (direction < 0 && atStart) track.scrollTo({ left: track.scrollWidth, behavior: "smooth" });
    else track.scrollBy({ left: step * direction, behavior: "smooth" });
  };

  const stopAutoPlay = () => {
    if (detailPreviewTimer) clearInterval(detailPreviewTimer);
    detailPreviewTimer = null;
  };
  const startAutoPlay = () => {
    stopAutoPlay();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    detailPreviewTimer = window.setInterval(() => movePreview(1), 2200);
  };

  previousButton.addEventListener("click", () => { movePreview(-1); startAutoPlay(); });
  nextButton.addEventListener("click", () => { movePreview(1); startAutoPlay(); });
  carousel.addEventListener("pointerenter", stopAutoPlay);
  carousel.addEventListener("pointerleave", startAutoPlay);
  carousel.addEventListener("focusin", stopAutoPlay);
  carousel.addEventListener("focusout", startAutoPlay);
  startAutoPlay();
}

function selectPack(id, shouldScroll = false) {
  state.activePackId = id;
  renderTabs();
  renderPanel();
  if (shouldScroll) document.querySelector("#detalhes").scrollIntoView({ behavior: "smooth", block: "start" });
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    state.filter = button.dataset.filter;
    filterButtons.forEach((item) => {
      const active = item === button;
      item.classList.toggle("active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    renderCatalog();
  });
});

search.addEventListener("input", () => {
  state.query = search.value;
  renderCatalog();
});

grid.addEventListener("click", (event) => {
  const trigger = event.target.closest("[data-pack-id]");
  if (trigger) selectPack(trigger.dataset.packId, true);
});

catalogPreviewTrack.addEventListener("click", (event) => {
  const trigger = event.target.closest("[data-carousel-pack]");
  if (!trigger) return;
  event.preventDefault();
  selectPack(trigger.dataset.carouselPack, true);
});

tabs.addEventListener("click", (event) => {
  const tab = event.target.closest("[data-tab-id]");
  if (tab) selectPack(tab.dataset.tabId);
});

tabs.addEventListener("keydown", (event) => {
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
  event.preventDefault();
  const currentIndex = packs.findIndex((pack) => pack.id === state.activePackId);
  let nextIndex = currentIndex;
  if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % packs.length;
  if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + packs.length) % packs.length;
  if (event.key === 'Home') nextIndex = 0;
  if (event.key === 'End') nextIndex = packs.length - 1;
  selectPack(packs[nextIndex].id);
  document.querySelector(`[data-tab-id="${packs[nextIndex].id}"]`).focus();
});

renderCatalogPreviewCarousel();
renderCatalog();
renderTabs();
renderPanel();

const purchaseNotices = [
  { pack: "Entrega na página", copy: "Pague e abra o canal liberado na página da sua compra.", accent: "#ff334c" },
  { pack: "Pagamento único", copy: "Sem mensalidade. Adicione os packs ao seu WhatsApp.", accent: "#f7f7f7" },
  { pack: "Compra protegida", copy: "O pagamento é processado com segurança pelo Mercado Pago.", accent: "#ff334c" },
  { pack: "Confira sua caixa de entrada", copy: "Após a compra, verifique também as pastas de spam e promoções.", accent: "#f7f7f7" },
  { pack: "Precisa de ajuda?", copy: "Fale pelo WhatsApp para tirar dúvidas ou pedir suporte.", accent: "#ff334c" }
];

const feedbackToast = document.querySelector("#feedback-toast");
const feedbackClose = document.querySelector("#feedback-close");
const feedbackPack = document.querySelector("#feedback-pack");
const feedbackCopy = document.querySelector("#feedback-copy");

if (feedbackToast) {
  let lastFeedbackIndex = -1;
  let hideFeedbackTimer;
  let nextFeedbackTimer;

  const hideFeedback = () => {
    feedbackToast.classList.remove("visible");
    hideFeedbackTimer = window.setTimeout(() => {
      feedbackToast.hidden = true;
    }, 350);
  };

  const scheduleNextFeedback = () => {
    const delay = 9000 + Math.floor(Math.random() * 6001);
    nextFeedbackTimer = window.setTimeout(showFeedback, delay);
  };

  function showFeedback() {
    let nextIndex;
    do {
      nextIndex = Math.floor(Math.random() * purchaseNotices.length);
    } while (nextIndex === lastFeedbackIndex && purchaseNotices.length > 1);

    lastFeedbackIndex = nextIndex;
    const notice = purchaseNotices[nextIndex];
    feedbackToast.style.setProperty("--toast-accent", notice.accent);
    feedbackPack.textContent = notice.pack;
    feedbackCopy.textContent = notice.copy;
    feedbackToast.hidden = false;
    window.requestAnimationFrame(() => feedbackToast.classList.add("visible"));

    window.clearTimeout(hideFeedbackTimer);
    hideFeedbackTimer = window.setTimeout(() => {
      hideFeedback();
      scheduleNextFeedback();
    }, 6000);
  }

  feedbackClose.addEventListener("click", () => {
    window.clearTimeout(hideFeedbackTimer);
    window.clearTimeout(nextFeedbackTimer);
    hideFeedback();
  });

  nextFeedbackTimer = window.setTimeout(showFeedback, 1200);
}

loadDeliveryCatalog();

// Contagem de visitas: identificadores aleatórios, sem email, nome ou IP.
(async()=>{
  if(navigator.globalPrivacyControl===true||navigator.doNotTrack==='1')return;
  try{
    const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    let visitorId=localStorage.getItem('figpack-visitor');if(!uuid.test(visitorId||'')){visitorId=crypto.randomUUID();localStorage.setItem('figpack-visitor',visitorId);}
    let session;try{session=JSON.parse(localStorage.getItem('figpack-visit')||'null');}catch{}
    const now=Date.now();if(!session||!uuid.test(session.id||'')||!Number.isFinite(session.at)||now-session.at>=1800000||session.at>now||session.source!==storeSource){session={id:crypto.randomUUID(),at:now,...(storeSource?{source:storeSource}:{})};localStorage.setItem('figpack-visit',JSON.stringify(session));}
    await fetch(DELIVERY_ORIGIN+'/api/visit',{method:'POST',headers:{'Content-Type':'text/plain'},credentials:'omit',keepalive:true,body:JSON.stringify({visitorId,visitId:session.id,...(storeSource?{source:storeSource}:{})}),signal:AbortSignal.timeout(5000)});
  }catch{ /* A contagem nunca impede a compra. */ }
})();
