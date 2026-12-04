const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
let pokemon=[],visible=40,dexReady=false;
function readWishlist(){try{const v=JSON.parse(localStorage.getItem('rsh-wishlist')||'[]');return Array.isArray(v)?v.filter(x=>typeof x==='string'):[]}catch{return []}}
let wishlist=readWishlist();
const pages=['home','pokedex','iv','wishlist'];
function go(page){pages.forEach(p=>$('#'+p).classList.toggle('active',p===page));$$('.tab').forEach(t=>t.classList.toggle('active',t.dataset.page===page));window.scrollTo({top:0,behavior:'smooth'});if(page==='pokedex'&&!dexReady)loadDex()}
$$('[data-page]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.page)));$$('[data-go]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.go)));
function saveWish(){try{localStorage.setItem('rsh-wishlist',JSON.stringify(wishlist))}catch(e){alert('Penyimpanan browser penuh atau tidak tersedia.')}renderWish();$('#wish-count').textContent=wishlist.length;$('#wish-total').textContent=wishlist.length+' SAVED'}
function addWish(name){name=name.trim().toLowerCase();if(!name)return;if(!wishlist.includes(name)){wishlist.push(name);saveWish()}}
function renderWish(){const box=$('#wish-list');box.innerHTML='';if(!wishlist.length){box.innerHTML='<div class="empty">Belum ada target. Tambahkan Pokémon impianmu!</div>';return}wishlist.forEach((name,i)=>{const el=document.createElement('div');el.className='wish-item';el.innerHTML=`<div><b>${escapeHtml(name)}</b><small>SHUNDO TARGET · #${String(i+1).padStart(3,'0')}</small></div><button class="remove" data-index="${i}">HAPUS</button>`;box.append(el)});box.querySelectorAll('button').forEach(b=>b.onclick=()=>{wishlist.splice(+b.dataset.index,1);saveWish()})}
function escapeHtml(s){return s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
$('#add-wish').onclick=()=>{addWish($('#wish-input').value);$('#wish-input').value=''};$('#wish-input').addEventListener('keydown',e=>{if(e.key==='Enter')$('#add-wish').click()});renderWish();saveWish();
async function mapLimit(items,limit,fn){const out=new Array(items.length);let next=0;const workers=Array.from({length:Math.min(limit,items.length)},async()=>{while(true){const i=next++;if(i>=items.length)return;out[i]=await fn(items[i],i)}});await Promise.all(workers);return out}
async function loadDex(){if(dexReady)return;$('#dex-status').textContent='CONNECTING';$('#dex-grid').innerHTML='<div class="loading">Mengambil data Pokémon…</div>';try{const res=await fetch('https://pokeapi.co/api/v2/pokemon?limit=1025');if(!res.ok)throw Error('network');const data=await res.json();let done=0;pokemon=await mapLimit(data.results,16,async(p,i)=>{try{const r=await fetch(p.url);if(!r.ok)throw Error('pokemon');const d=await r.json();return{id:d.id,name:d.name,types:d.types.map(t=>t.type.name),image:d.sprites.other['official-artwork'].front_default||d.sprites.front_default}}catch{return{id:i+1,name:p.name,types:[],image:''}}finally{done++;if(done%50===0)$('#dex-status').textContent=`${done}/1025`}});const species=await fetch('https://pokeapi.co/api/v2/pokemon-species?limit=1025').then(r=>{if(!r.ok)throw Error('species');return r.json()});const special=await mapLimit(species.results,16,async(s)=>{try{const r=await fetch(s.url);if(!r.ok)throw Error('species');const d=await r.json();return[d.id,{legendary:d.is_legendary,mythical:d.is_mythical}]}catch{return[0,{}]}});const specialMap=new Map(special);pokemon.forEach(p=>{p.legendary=!!specialMap.get(p.id)?.legendary;p.mythical=!!specialMap.get(p.id)?.mythical});dexReady=true;$('#total-count').textContent=pokemon.length.toLocaleString();$('#dex-status').textContent=pokemon.length+' LOADED';const types=[...new Set(pokemon.flatMap(p=>p.types))].sort();$('#type-filter').innerHTML='<option value="">Semua tipe</option>'+types.map(t=>`<option value="${t}">${t}</option>`).join('');renderDex()}catch(e){$('#dex-status').textContent='RETRY';$('#dex-grid').innerHTML='<div class="loading">Data Pokédex belum bisa dimuat. Periksa koneksi internet lalu buka kembali tab ini.</div><button class="load-more" onclick="location.reload()">COBA LAGI</button>'}}
function renderDex(){const q=$('#search').value.toLowerCase().trim(),type=$('#type-filter').value,special=$('#special-filter').value;let list=pokemon.filter(p=>(!q||p.name.includes(q)||String(p.id).includes(q))&&(!type||p.types.includes(type))&&(!special||(special==='legendary'?p.legendary:p.mythical)));const shown=list.slice(0,visible);$('#dex-grid').innerHTML=shown.length?shown.map(p=>`<article class="pokemon"><span class="number">#${String(p.id).padStart(4,'0')}</span><img loading="lazy" src="${p.image||''}" alt="${p.name}" onerror="this.style.visibility='hidden'"><b>${escapeHtml(p.name)}</b><div class="types">${p.types.map(t=>`<span class="type">${t}</span>`).join('')}</div><button class="mini-add" data-name="${p.name}">＋ TARGET</button></article>`).join(''):'<div class="empty">Tidak ada Pokémon yang cocok.</div>';$('#load-more').style.display=list.length>visible?'block':'none';$('#dex-grid').querySelectorAll('.mini-add').forEach(b=>b.onclick=()=>{addWish(b.dataset.name);b.textContent='✓ ADDED'})}
['search','type-filter','special-filter'].forEach(id=>$('#'+id).addEventListener(id==='search'?'input':'change',()=>{visible=40;renderDex()}));$('#load-more').onclick=()=>{visible+=40;renderDex()};
$('#calculate').onclick=()=>{const cp=+$('#cp').value,hp=+$('#hp').value,dust=+$('#dust').value,res=$('#iv-result');res.classList.remove('hidden');if(!cp||!hp||cp<10||hp<10){res.innerHTML='<p>Masukkan CP dan HP yang valid terlebih dahulu.</p>';return}const score=Math.min(100,Math.max(0,Math.round((Math.min(hp/200,1)*45+Math.min(cp/3000,1)*35+(dust<=1000?20:dust<=3000?15:10)))));const low=Math.max(0,score-18),high=Math.min(100,score+12);res.innerHTML=`<b>${low}% – ${high}%</b><p>Perkiraan kasar berdasarkan input. Ini bukan nilai IV terverifikasi Pokémon GO.</p>`};
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
if(!navigator.onLine)$('#connection').textContent='OFFLINE';window.addEventListener('online',()=>$('#connection').textContent='READY');window.addEventListener('offline',()=>$('#connection').textContent='OFFLINE');

function renderDex() {
  const grid = $('#dex-grid');
  if (!grid) return;

  const q = ($('#search')?.value || '').toLowerCase().trim();
  const type = $('#type-filter')?.value || '';
  const special = $('#special-filter')?.value || '';

  const list = pokemon.filter(p =>
    (!q || p.name.includes(q) || String(p.id).includes(q)) &&
    (!type || p.types.includes(type)) &&
    (!special || (special === 'legendary' ? p.legendary : p.mythical))
  );

  const shown = list.slice(0, visible);
  grid.innerHTML = shown.length
    ? shown.map(p => `<article class="pokemon">
        <span class="number">#${String(p.id).padStart(4, '0')}</span>
        <img loading="lazy" src="${p.image}" alt="${escapeHtml(p.name)}" onerror="this.style.visibility='hidden'">
        <b>${escapeHtml(p.name)}</b>
        <div class="types">${p.types.map(t => `<span class="type">${escapeHtml(t)}</span>`).join('')}</div>
        <button class="mini-add" data-name="${escapeHtml(p.name)}">＋ TARGET</button>
      </article>`).join('')
    : '<div class="empty">Tidak ada Pokémon yang cocok.</div>';

  const more = $('#load-more');
  if (more) more.style.display = list.length > visible ? 'block' : 'none';

  grid.querySelectorAll('.mini-add').forEach(b => {
    b.onclick = () => {
      addWish(b.dataset.name);
      b.textContent = '✓ ADDED';
      renderRadarList();
    };
  });
}

['search', 'type-filter', 'special-filter'].forEach(id => {
  const el = $('#' + id);
  if (el) el.addEventListener(id === 'search' ? 'input' : 'change', () => {
    visible = 40;
    renderDex();
  });
});

$('#load-more')?.addEventListener('click', () => {
  visible += 40;
  renderDex();
});

$('#calculate')?.addEventListener('click', () => {
  const cp = +($('#cp')?.value || 0);
  const hp = +($('#hp')?.value || 0);
  const dust = +($('#dust')?.value || 0);
  const res = $('#iv-result');
  if (!res) return;

  res.classList.remove('hidden');

  if (!cp || !hp || cp < 10 || hp < 10) {
    res.innerHTML = '<p>Masukkan CP dan HP yang valid terlebih dahulu.</p>';
    return;
  }

  const score = Math.min(100, Math.max(0, Math.round(
    Math.min(hp / 200, 1) * 45 +
    Math.min(cp / 3000, 1) * 35 +
    (dust <= 1000 ? 20 : dust <= 3000 ? 15 : 10)
  )));

  const low = Math.max(0, score - 18);
  const high = Math.min(100, score + 12);
  res.innerHTML = `<b>${low}% – ${high}%</b><p>Perkiraan kasar berdasarkan input. Ini bukan nilai IV terverifikasi Pokémon GO.</p>`;
});

/* =========================
   POKÉMON RADAR
   Menyimpan lokasi temuan manual,
   bukan mendeteksi spawn secara langsung.
========================= */

const SIGHTINGS_KEY = 'rsh-radar-sightings';
let sightings = readSightings();
let radarMap = null;
let radarMarkers = [];
let radarMode = 'all';
let currentPosition = null;

function readSightings() {
  try {
    const data = JSON.parse(localStorage.getItem(SIGHTINGS_KEY) || '[]');
    return Array.isArray(data) ? data.filter(x =>
      x && typeof x.name === 'string' &&
      Number.isFinite(+x.lat) && Number.isFinite(+x.lng)
    ) : [];
  } catch {
    return [];
  }
}

function saveSightings() {
  try {
    localStorage.setItem(SIGHTINGS_KEY, JSON.stringify(sightings));
  } catch {
    alert('Penyimpanan penuh. Sebagian catatan lokasi mungkin tidak tersimpan.');
  }
}

function radarElement(...selectors) {
  for (const selector of selectors) {
    const el = $(selector);
    if (el) return el;
  }
  return null;
}

function setRadarStatus(message) {
  const el = radarElement('#radar-status', '#radar-location-status', '#radar-coords');
  if (el) el.textContent = message;
}

function fillRadarPokemonSelect() {
  const select = radarElement(
    '#radar-pokemon', '#radar-select',
    '#sighting-pokemon', '#radar-name'
  );
  if (!select || !pokemon.length) return;

  const previous = select.value;
  select.innerHTML = pokemon.map(p =>
    `<option value="${escapeHtml(p.name)}">${String(p.id).padStart(4, '0')} · ${escapeHtml(p.name)}</option>`
  ).join('');

  if (previous && pokemon.some(p => p.name === previous)) {
    select.value = previous;
  }
}

function getRadarName() {
  const select = radarElement(
    '#radar-pokemon', '#radar-select',
    '#sighting-pokemon', '#radar-name'
  );
  const input = radarElement(
    '#radar-custom-name', '#radar-input', '#sighting-name'
  );
  return (select?.value || input?.value || '').trim().toLowerCase();
}

function initRadarMap() {
  const mapEl = radarElement('#radar-map', '#pokemon-map');
  if (!mapEl || radarMap || !window.L) return;

  radarMap = L.map(mapEl).setView([-6.2, 106.8], 11);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 19
  }).addTo(radarMap);

  renderRadarMarkers();
}

function locateUser() {
  if (!navigator.geolocation) {
    setRadarStatus('GPS tidak didukung perangkat ini.');
    return;
  }

  setRadarStatus('Mencari lokasi GPS…');

  navigator.geolocation.getCurrentPosition(
    position => {
      currentPosition = {
        lat: position.coords.latitude,
        lng: position.coords.longitude
      };

      initRadarMap();

      if (radarMap) {
        radarMap.setView([
          currentPosition.lat,
          currentPosition.lng
        ], 16);

        if (window.L) {
          if (window.userLocationMarker) {
            radarMap.removeLayer(window.userLocationMarker);
          }

          window.userLocationMarker = L.circleMarker(
            [currentPosition.lat, currentPosition.lng],
            {
              radius: 9,
              color: '#ffffff',
              weight: 3,
              fillColor: '#2d9cff',
              fillOpacity: 1
            }
          ).addTo(radarMap).bindPopup('Lokasi perangkat kamu');
        }
      }

      setRadarStatus(
        `Lokasi ditemukan: ${currentPosition.lat.toFixed(5)}, ${currentPosition.lng.toFixed(5)}`
      );
    },
    error => {
      const messages = {
        1: 'Izin lokasi ditolak. Aktifkan izin lokasi untuk situs ini.',
        2: 'Lokasi tidak tersedia. Periksa GPS perangkat.',
        3: 'Pencarian lokasi terlalu lama. Coba lagi.'
      };

      setRadarStatus(
        messages[error.code] || 'Gagal mendapatkan lokasi GPS.'
      );
    },
    {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 10000
    }
  );
}

function renderRadarMarkers() {
  initRadarMap();
  if (!radarMap || !window.L) return;

  radarMarkers.forEach(marker => radarMap.removeLayer(marker));
  radarMarkers = [];

  const visibleSightings = sightings.filter(s =>
    radarMode === 'all' ||
    wishlist.includes(s.name.toLowerCase())
  );

  visibleSightings.forEach(s => {
    const marker = L.marker([+s.lat, +s.lng]).addTo(radarMap);

    marker.bindPopup(
      `<b>${escapeHtml(s.name)}</b><br>` +
      `${escapeHtml(s.note || 'Catatan temuan')}<br>` +
      `<small>${escapeHtml(s.date || '')}</small>`
    );

    radarMarkers.push(marker);
  });

  renderRadarList();
}

function renderRadarList() {
  const list = radarElement(
    '#radar-list', '#sighting-list', '#radar-entries'
  );

  const count = radarElement('#radar-count', '#sighting-count');

  const visibleSightings = sightings.filter(s =>
    radarMode === 'all' ||
    wishlist.includes(s.name.toLowerCase())
  );

  if (count) count.textContent = visibleSightings.length;
  if (!list) return;

  if (!visibleSightings.length) {
    list.innerHTML =
      '<div class="empty">Belum ada catatan lokasi. Gunakan GPS lalu simpan temuan Pokémon.</div>';
    return;
  }

  list.innerHTML = visibleSightings.slice().reverse().map(s => {
    const originalIndex = sightings.indexOf(s);

    return `<div class="radar-entry">
      <div>
        <b>${escapeHtml(s.name)}</b>
        <small>${escapeHtml(s.date || '')}</small>
        <p>${escapeHtml(s.note || 'Lokasi temuan tersimpan')}</p>
      </div>
      <button class="remove" data-remove-sighting="${originalIndex}">HAPUS</button>
    </div>`;
  }).join('');

  list.querySelectorAll('[data-remove-sighting]').forEach(button => {
    button.onclick = () => {
      sightings.splice(Number(button.dataset.removeSighting), 1);
      saveSightings();
      renderRadarMarkers();
    };
  });
}

function saveSighting() {
  const name = getRadarName();

  if (!name) {
    setRadarStatus('Pilih Pokémon terlebih dahulu.');
    return;
  }

  if (!currentPosition) {
    setRadarStatus(
      'Ambil lokasi GPS terlebih dahulu sebelum menyimpan temuan.'
    );
    return;
  }

  const noteInput = radarElement(
    '#radar-note', '#sighting-note', '#radar-description'
  );

  const note = noteInput?.value?.trim() || '';

  sightings.push({
    name,
    lat: currentPosition.lat,
    lng: currentPosition.lng,
    note,
    date: new Date().toLocaleString('id-ID')
  });

  saveSightings();

  if (noteInput) noteInput.value = '';

  setRadarStatus(`Temuan ${name} berhasil disimpan.`);
  renderRadarMarkers();
}

function setRadarMode(mode) {
  radarMode = mode === 'targets' ? 'targets' : 'all';

  $$('[data-radar-mode]').forEach(button => {
    button.classList.toggle(
      'active',
      button.dataset.radarMode === radarMode
    );
  });

  const allButton = radarElement(
    '#radar-all', '#show-all-pokemon'
  );

  const targetButton = radarElement(
    '#radar-targets', '#show-shundo-targets'
  );

  allButton?.classList.toggle('active', radarMode === 'all');
  targetButton?.classList.toggle('active', radarMode === 'targets');

  renderRadarMarkers();
}

function wireRadar() {
  initRadarMap();
  fillRadarPokemonSelect();

  radarElement(
    '#radar-locate', '#get-location', '#btn-locate'
  )?.addEventListener('click', locateUser);

  radarElement(
    '#radar-save', '#save-sighting', '#add-sighting'
  )?.addEventListener('click', saveSighting);

  $$('[data-radar-mode]').forEach(button => {
    button.addEventListener('click', () => {
      setRadarMode(button.dataset.radarMode);
    });
  });

  radarElement(
    '#radar-all', '#show-all-pokemon'
  )?.addEventListener('click', () => setRadarMode('all'));

  radarElement(
    '#radar-targets', '#show-shundo-targets'
  )?.addEventListener('click', () => setRadarMode('targets'));

  const form = radarElement('#radar-form', '#sighting-form');

  form?.addEventListener('submit', event => {
    event.preventDefault();
    saveSighting();
  });

  renderRadarMarkers();
}

wireRadar();

/* SERVICE WORKER */
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

/* STATUS KONEKSI */
if (!navigator.onLine && $('#connection')) {
  $('#connection').textContent = 'OFFLINE';
}

window.addEventListener('online', () => {
  if ($('#connection')) {
    $('#connection').textContent = 'READY';
  }
});

window.addEventListener('offline', () => {
  if ($('#connection')) {
    $('#connection').textContent = 'OFFLINE';
  }
});
