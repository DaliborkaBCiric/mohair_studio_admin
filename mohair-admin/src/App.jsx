import { useEffect, useState } from 'react'
import { LayoutDashboard, Package, ShoppingBag, Layers3, Leaf, ArrowUpRight, LogOut, Menu, X, Plus, Search, Pencil, Eye, EyeOff, ChevronLeft, ChevronRight, CheckCircle2, AlertCircle, Image, ArrowLeft, RefreshCw, Upload, Trash2, Star, CircleUserRound, Box, ExternalLink, ShoppingCart, Settings } from 'lucide-react'
import { api, DEMO, SHOP_URL, imageUrl, getToken, setToken } from './api'

const money = value => new Intl.NumberFormat('sr-RS',{style:'currency',currency:'RSD',maximumFractionDigits:2}).format(Number(value)||0)
const slugify = s => s.toLowerCase().replaceAll('đ','dj').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
const statusLabels={pending:'Na čekanju',paid:'Plaćena',processing:'U obradi',shipped:'Poslata',completed:'Završena',cancelled:'Otkazana'}
const navItems=[['dashboard','Pregled',LayoutDashboard],['products','Proizvodi',Package],['orders','Porudžbine',ShoppingBag],['categories','Kategorije',Layers3],['materials','Materijali',Leaf],['settings','Podešavanja',Settings]]
function Brand(){return <div className="brand"><img src="/logo.png" alt="" /><div><span>Mohair Studio</span><small>ADMINISTRACIJA</small></div></div>}
function Notice({error, children}){return children?<div role={error?'alert':'status'} className={'notice '+(error?'error':'success')}>{error?<AlertCircle size={18}/>:<CheckCircle2 size={18}/>}<span>{children}</span></div>:null}
function Status({visible}){return <span className={'pill '+(visible?'green':'gray')}><i/>{visible?'Aktivan':'Skriven'}</span>}
function Picture({path,alt=''}){return path?<img className="picture" src={imageUrl(path)} alt={alt} onError={e=>{e.currentTarget.style.visibility='hidden'}}/>:<div className="picture empty-picture"><Image size={22}/></div>}
function Loading(){return <div className="empty"><span className="spinner"/>Učitavanje...</div>}
function Empty({children}){return <div className="empty"><Box size={28}/>{children}</div>}
function Pagination({offset,total,limit,onChange}){return <div className="pagination"><span>{total?offset+1:0}–{Math.min(offset+limit,total)} od {total}</span><div><button className="icon-button" disabled={!offset} onClick={()=>onChange(Math.max(0,offset-limit))} aria-label="Prethodna strana"><ChevronLeft size={18}/></button><button className="icon-button" disabled={offset+limit>=total} onClick={()=>onChange(offset+limit)} aria-label="Sledeća strana"><ChevronRight size={18}/></button></div></div>}

function Login({onLogin}) {
  const [email,S]=useState(''),[password,P]=useState(''),[error,E]=useState(''),[busy,B]=useState(false)
  async function submit(e){e.preventDefault();B(true);E('');try{const data=await api.login({email,password});setToken(data.access_token);const user=await api.me();onLogin(user)}catch(err){setToken(null);E(err.message)}finally{B(false)}}
  return <main className="login-page"><div className="login-art"><img src="/logo.png" alt="Mohair Studio"/><div><h1>Ručni rad, s ljubavlju.</h1><p>Upravljajte svojom kolekcijom na jednom mestu.</p></div></div><div className="login-side"><div className="login-form"><Brand/><h1>Dobro došli</h1><p className="muted">Prijavite se na administratorski nalog.</p><form onSubmit={submit}><Notice error>{error}</Notice><label>Email adresa<input type="email" autoComplete="username" value={email} onChange={e=>S(e.target.value)} required placeholder="ime@example.com"/></label><label>Lozinka<input type="password" autoComplete="current-password" value={password} onChange={e=>P(e.target.value)} required placeholder="Unesite lozinku"/></label><button disabled={busy} className="primary wide">{busy?'Prijavljivanje...':'Prijavi se'}</button></form><a href={SHOP_URL} className="login-shop"><ArrowLeft size={16}/> Povratak u prodavnicu</a></div></div></main>
}

export default function App(){
  const [user,setUser]=useState(null),[starting,setStarting]=useState(true),[page,setPage]=useState('dashboard'),[edit,setEdit]=useState(null),[mobile,setMobile]=useState(false),[lookups,setLookups]=useState({categories:[],materials:[]}),[lookupError,setLookupError]=useState(''),[lookupsLoading,setLookupsLoading]=useState(true),[notice,setNotice]=useState('')
  useEffect(()=>{let live=true; const expire=()=>{setUser(null);setPage('dashboard');setEdit(null)};window.addEventListener('admin-session-expired',expire);if(getToken()||DEMO)api.me().then(u=>{if(live)setUser(u)}).catch(()=>setToken(null)).finally(()=>{if(live)setStarting(false)});else setStarting(false);return()=>{live=false;window.removeEventListener('admin-session-expired',expire)}},[])
  useEffect(()=>{if(!user)return;let live=true;setLookupsLoading(true);api.lookups().then(x=>{if(live){setLookups(x);setLookupError('')}}).catch(e=>{if(live)setLookupError(e.message)}).finally(()=>{if(live)setLookupsLoading(false)});return()=>{live=false}},[user])
  useEffect(()=>{if(!notice)return;const t=setTimeout(()=>setNotice(''),4500);return()=>clearTimeout(t)},[notice])
  function go(next){setPage(next);setEdit(null);setMobile(false);window.scrollTo(0,0)}
  function openEditor(id){setPage('products');setEdit({id});window.scrollTo(0,0)}
  function lookupSaved(kind, item){
    setLookups(prev => {
      const items = [...prev[kind].filter(x => x.id !== item.id), item]
      items.sort((a,b) => (kind === 'categories' ? (a.sort_order || 0) - (b.sort_order || 0) : 0) || a.name.localeCompare(b.name,'sr-Latn'))
      return {...prev,[kind]:items}
    })
    setNotice(kind === 'materials' ? 'Materijal je uspešno sačuvan.' : 'Kategorija je uspešno sačuvana.')
  }
  function logout(){setToken(null);setUser(null);setPage('dashboard');setEdit(null)}
  if(starting)return <div className="boot"><Loading/></div>
  if(!user)return <Login onLogin={setUser}/>
  const title=edit?(edit.id?'Izmeni proizvod':'Novi proizvod'):navItems.find(n=>n[0]===page)?.[1]
  return <div className="app-shell">
    {mobile&&<div className="mobile-overlay" onClick={()=>setMobile(false)}/>}
    <aside className={'sidebar '+(mobile?'open':'')}><Brand/><div className="nav-heading">PRODAVNICA</div><nav>{navItems.map(([id,label,Icon])=><button key={id} className={'nav-link '+(page===id?'active':'')} onClick={()=>go(id)}><Icon size={20} strokeWidth={1.7}/>{label}{page===id&&<i/>}</button>)}</nav><div className="sidebar-bottom"><a className="nav-link" href={SHOP_URL} target="_blank" rel="noreferrer"><ExternalLink size={19}/>Otvori prodavnicu<ArrowUpRight className="push" size={14}/></a><div className="side-user"><div className="avatar"><CircleUserRound size={22}/></div><div className="user-info"><strong>{user.first_name} {user.last_name}</strong><small>Administrator</small></div><button title="Odjavi se" aria-label="Odjavi se" className="icon-button" onClick={logout}><LogOut size={18}/></button></div></div></aside>
    <div className="workspace"><header className="topbar"><button className="icon-button menu" aria-label="Meni" onClick={()=>setMobile(true)}><Menu/></button><div className="crumb">Mohair Studio <ChevronRight size={14}/> <strong>{title}</strong></div><div className="topbar-right">{DEMO&&<span className="pill demo">DEMO · testni podaci</span>}<a href={SHOP_URL} target="_blank" rel="noreferrer" className="shop-link">Prodavnica <ArrowUpRight size={15}/></a></div></header>
    <main className="content"><Notice>{notice}</Notice><Notice error>{lookupError}</Notice>
      {edit?<ProductEditor key={edit.id||'new'} id={edit.id} lookups={lookups} onCancel={()=>go('products')} onSaved={()=>{go('products');setNotice('Proizvod je uspešno sačuvan.')}}/>:
      page==='dashboard'?<Dashboard onNew={()=>openEditor(null)} onProducts={()=>go('products')} onOrders={()=>go('orders')} onEdit={openEditor}/>:
      page==='products'?<Products lookups={lookups} onNew={()=>openEditor(null)} onEdit={openEditor} notify={setNotice}/>:
      page==='orders'?<Orders notify={setNotice}/>: 
      page==='settings'?<SiteSettings notify={setNotice}/>:
      <Lookups key={page} kind={page} items={lookups[page]||[]} loading={lookupsLoading} lookupError={lookupError} onSaved={item=>lookupSaved(page,item)}/>}
    </main></div>
  </div>
}

function PageHeading({title,subtitle,children}){return <div className="page-heading"><div><h1>{title}</h1><p>{subtitle}</p></div>{children}</div>}
function Dashboard({onNew,onProducts,onOrders,onEdit}){
  const [data,D]=useState(null),[products,P]=useState([]),[error,E]=useState('')
  useEffect(()=>{let active=true;Promise.all([api.dashboard(),api.products({limit:5,offset:0})]).then(([d,p])=>{if(active){D(d);P(p.items)}}).catch(e=>{if(active)E(e.message)});return()=>{active=false}},[])
  const cards=[['Ukupno proizvoda','products',Package,onProducts],['Aktivni proizvodi','visible',Eye,onProducts],['Malo zaliha','low_stock',Box,onProducts],['Nove porudžbine','pending_orders',ShoppingCart,onOrders]]
  return <><PageHeading title="Pregled prodavnice" subtitle="Upravljajte proizvodima i porudžbinama na jednom mestu."><button className="primary" onClick={onNew}><Plus size={18}/> Novi proizvod</button></PageHeading><Notice error>{error}</Notice>{!data&&!error?<Loading/>:<div className="stat-grid">{cards.map(([label,key,Icon,action],i)=><button key={key} onClick={action} className="stat-card"><div className={'stat-icon tone-'+i}><Icon size={21}/></div><span>{label}</span><div className="stat-number">{data?.[key]??'—'}<ArrowUpRight size={18}/></div></button>)}</div>}<section className="panel"><div className="panel-heading"><div><h2>Poslednje dodati proizvodi</h2><p>Brz pristup vašoj kolekciji</p></div><button className="secondary" onClick={onProducts}>Svi proizvodi <ChevronRight size={16}/></button></div><div className="table-scroll"><table><thead><tr><th>Proizvod</th><th>Cena</th><th>Na stanju</th><th>Status</th><th/></tr></thead><tbody>{products.map(p=><tr key={p.id}><td><div className="product-cell"><Picture path={p.images?.find(x=>x.is_main)?.image_path||p.images?.[0]?.image_path} alt={p.name}/><div><strong>{p.name}</strong><small>{p.sku||'Bez šifre'}</small></div></div></td><td>{money(p.price)}</td><td>{p.stock_quantity}</td><td><Status visible={p.is_available}/></td><td><button className="icon-button" aria-label={'Izmeni '+p.name} onClick={()=>onEdit(p.id)}><Pencil size={17}/></button></td></tr>)}</tbody></table></div>{!products.length&&<Empty>Nema proizvoda.</Empty>}</section></>
}
function Products({lookups,onNew,onEdit,notify}){
  const [query,Q]=useState(''),[category,C]=useState(''),[material,M]=useState(''),[visibility,V]=useState('all'),[offset,O]=useState(0),[data,D]=useState(null),[error,E]=useState(''),[refresh,R]=useState(0),[busy,B]=useState(null)
  const limit=20
  useEffect(()=>{let active=true;D(null);E('');const timer=setTimeout(()=>api.products({q:query,category_id:category,material_id:material,visibility,offset,limit}).then(x=>{if(active)D(x)}).catch(e=>{if(active)E(e.message)}),180);return()=>{active=false;clearTimeout(timer)}},[query,category,material,visibility,offset,refresh])
  async function removeProduct(p) {
    if (!confirm('Trajno obrisati proizvod „'+p.name+'“? Brisanje se ne može poništiti. Proizvodi iz porudžbina mogu samo da se sakriju.')) return
    B(p.id);E('')
    try {
      await api.deleteProduct(p.id)
      notify('Proizvod je uspešno obrisan.')
      if(data?.items.length===1&&offset>0) O(Math.max(0,offset-limit))
      R(v=>v+1)
    } catch(e){E(e.message)}
    finally{B(null)}
  }
  async function toggle(p){B(p.id);try{await api.visibility(p.id,!p.is_available);notify(p.is_available?'Proizvod je sakriven iz prodavnice.':'Proizvod je ponovo vidljiv.');R(v=>v+1)}catch(e){E(e.message)}finally{B(null)}}
  return <><PageHeading title="Proizvodi" subtitle="Dodajte i uredite proizvode, fotografije i zalihe."><button className="primary" onClick={onNew}><Plus size={18}/> Novi proizvod</button></PageHeading><section className="panel"><div className="filters"><label className="search-input"><Search size={18}/><input aria-label="Pretraži proizvode" placeholder="Pretraži naziv ili SKU..." value={query} onChange={e=>{Q(e.target.value);O(0)}}/></label><select aria-label="Kategorija" value={category} onChange={e=>{C(e.target.value);O(0)}}><option value="">Sve kategorije</option>{lookups.categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select><select aria-label="Materijal" value={material} onChange={e=>{M(e.target.value);O(0)}}><option value="">Svi materijali</option>{lookups.materials.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</select><select aria-label="Vidljivost" value={visibility} onChange={e=>{V(e.target.value);O(0)}}><option value="all">Svi statusi</option><option value="visible">Aktivni</option><option value="hidden">Skriveni</option></select><button className="icon-button" aria-label="Osveži" onClick={()=>R(v=>v+1)}><RefreshCw size={18}/></button></div><Notice error>{error}</Notice>{!data&&!error?<Loading/>:data&&<><div className="table-scroll"><table><thead><tr><th>Proizvod</th><th>Kategorija / materijal</th><th>Cena</th><th>Zaliha</th><th>Status</th><th>Akcije</th></tr></thead><tbody>{data.items.map(p=><tr key={p.id}><td><div className="product-cell"><Picture path={p.images?.find(i=>i.is_main)?.image_path||p.images?.[0]?.image_path} alt={p.name}/><div><strong>{p.name}</strong><small>{p.sku||'Bez šifre'}</small></div></div></td><td><strong className="normal">{lookups.categories.find(c=>c.id===p.category_id)?.name||'—'}</strong><small className="sub">{p.material?.name||lookups.materials.find(m=>m.id===p.material_id)?.name||'—'}</small></td><td><strong className="normal">{money(p.sale_price??p.price)}</strong>{p.sale_price!=null&&<small className="sub strike">{money(p.price)}</small>}</td><td><span className={p.stock_quantity<=2?'low-stock':''}>{p.stock_quantity}</span></td><td><Status visible={p.is_available}/></td><td><div className="actions"><button className="icon-button" title="Izmeni" aria-label={'Izmeni '+p.name} onClick={()=>onEdit(p.id)}><Pencil size={17}/></button><button className="icon-button" disabled={busy!==null} aria-label={(p.is_available?'Sakrij ':'Prikaži ')+p.name} title={p.is_available?'Sakrij proizvod':'Prikaži proizvod'} onClick={()=>toggle(p)}>{p.is_available?<EyeOff size={17}/>:<Eye size={17}/>}</button><button type="button" className="icon-button delete-product" title="Obriši proizvod" aria-label={'Obriši '+p.name} disabled={busy!==null} onClick={()=>removeProduct(p)}><Trash2 size={17}/></button></div></td></tr>)}</tbody></table></div>{!data.items.length&&<Empty>Nema proizvoda koji odgovaraju pretrazi.</Empty>}<Pagination offset={offset} limit={limit} total={data.total} onChange={O}/></>}</section></>
}

const blank={name:'',slug:'',category_id:'',material_id:'',sku:'',price:'',sale_price:'',currency:'RSD',stock_quantity:0,short_description:'',description:'',color:'',age_group:'',is_available:false,is_new:true,is_featured:false,is_bestseller:false,images:[],variants:[]}
const labels={name:'Naziv proizvoda',slug:'Slug (URL)',sku:'Šifra (SKU)',price:'Redovna cena (RSD)',sale_price:'Akcijska cena (RSD)',stock_quantity:'Količina na stanju',color:'Boja',age_group:'Veličina / uzrast',short_description:'Kratak opis',description:'Detaljan opis'}
function ProductEditor({id,lookups,onCancel,onSaved}){
  const [form,F]=useState(id?null:{...blank}),[error,E]=useState(''),[busy,B]=useState(false),[uploading,U]=useState(false),[dirty,Dirty]=useState(false),[slugEdited,SlugEdited]=useState(Boolean(id)),[manualPath,Path]=useState('')
  useEffect(()=>{if(!id)return;let live=true;api.product(id).then(p=>{if(live){const f={...blank};Object.keys(f).forEach(k=>{if(p[k]!=null)f[k]=p[k]});F(f)}}).catch(e=>{if(live)E(e.message)});return()=>{live=false}},[id])
  useEffect(()=>{const warn=e=>{if(dirty){e.preventDefault();e.returnValue=''}};window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn)},[dirty])
  function update(k,v){Dirty(true);F(f=>({...f,[k]:v,...(k==='name'&&!slugEdited?{slug:slugify(v)}:{})}))}
  function cancel(){if(!dirty||confirm('Napustiti stranicu bez čuvanja izmena?'))onCancel()}
  function addImage(path){Dirty(true);F(f=>f.images.length>=20?f:({...f,images:[...f.images,{image_path:path,alt_text:'',is_main:f.images.length===0,sort_order:f.images.length+1}]}))}
  async function upload(files){U(true);E('');try{for(const file of Array.from(files).slice(0,Math.max(0,20-form.images.length))){if(file.size>8*1024*1024)throw new Error('Fotografija može biti najviše 8 MB.');const data=await api.upload(file);addImage(data.image_path)}}catch(e){E(e.message)}finally{U(false)}}
  function imageChange(index,updates){update('images',form.images.map((img,i)=>i===index?{...img,...updates}:img))}
  function removeImage(index){const rows=form.images.filter((_,i)=>i!==index);if(rows.length&&!rows.some(i=>i.is_main))rows[0]={...rows[0],is_main:true};update('images',rows)}
  function variantChange(index,key,value){update('variants',form.variants.map((v,i)=>i===index?{...v,[key]:value}:v))}
  async function save(e){e.preventDefault();B(true);E('');try{
    const payload={...form,category_id:Number(form.category_id),material_id:form.material_id?Number(form.material_id):null,stock_quantity:Number(form.stock_quantity),price:String(form.price),sale_price:form.sale_price===''||form.sale_price==null?null:String(form.sale_price),
    images:form.images.map((i,index)=>({image_path:i.image_path,alt_text:i.alt_text||null,is_main:i.is_main,sort_order:index+1})),
    variants:form.variants.map(v=>({...(v.id?{id:v.id}:{}),color:v.color||null,size:v.size||null,sku:v.sku||null,stock_quantity:Number(v.stock_quantity),price:v.price===''||v.price==null?null:String(v.price)}))}
    ;['sku','color','age_group','short_description','description'].forEach(k=>payload[k]=payload[k]?.trim()||null);payload.name=payload.name.trim()
    await api.saveProduct(id,payload);Dirty(false);onSaved()
  }catch(e){E(e.message);window.scrollTo(0,0)}finally{B(false)}}
  if(!form)return <><button className="text-button" onClick={onCancel}><ArrowLeft size={17}/> Proizvodi</button><Notice error>{error}</Notice>{!error&&<Loading/>}</>
  const field=(key,opts={})=><label key={key}>{labels[key]}{opts.required&&<span className="required"> *</span>}<input {...opts} value={form[key]??''} onChange={e=>{if(key==='slug')SlugEdited(true);update(key,e.target.value)}}/></label>
  return <><button onClick={cancel} className="text-button"><ArrowLeft size={17}/> Svi proizvodi</button><PageHeading title={id?'Izmeni proizvod':'Novi proizvod'} subtitle="Unesite podatke koji će biti prikazani u Mohair Studio prodavnici."/><Notice error>{error}</Notice><form onSubmit={save}><div className="editor-grid"><div className="editor-main"><section className="panel form-panel"><h2>Osnovne informacije</h2><div className="field-grid">{field('name',{required:true,maxLength:190})}{field('slug',{required:true,maxLength:220,pattern:'[a-z0-9]+(-[a-z0-9]+)*'})}<label>Kategorija <span className="required">*</span><select required value={form.category_id} onChange={e=>update('category_id',e.target.value)}><option value="">Izaberi kategoriju</option>{lookups.categories.filter(c=>c.is_active||c.id===Number(form.category_id)).map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label><label>Materijal<select value={form.material_id} onChange={e=>update('material_id',e.target.value)}><option value="">Bez materijala</option>{lookups.materials.filter(m=>m.is_active||m.id===Number(form.material_id)).map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</select></label>{field('sku',{maxLength:100})}{field('color',{maxLength:100})}{field('age_group',{maxLength:100})}<label className="full">Kratak opis<textarea rows={2} maxLength={500} value={form.short_description} onChange={e=>update('short_description',e.target.value)}/></label><label className="full">Detaljan opis<textarea rows={6} value={form.description} onChange={e=>update('description',e.target.value)}/></label></div></section>
    <section className="panel form-panel"><h2>Fotografije</h2><p className="muted small">PNG, JPG ili WEBP · do 8 MB po fotografiji</p><label className={'upload-area '+(uploading?'disabled':'')}><Upload size={25}/><strong>{uploading?'Slanje fotografija...':'Dodaj fotografije'}</strong><span>Izaberite fajlove sa računara</span><input type="file" multiple accept="image/png,image/jpeg,image/webp" disabled={uploading||form.images.length>=20} onChange={e=>{upload(e.target.files);e.target.value=''}}/></label><div className="path-row"><input aria-label="Putanja fotografije" placeholder="/images/products/ ili https://..." value={manualPath} onChange={e=>Path(e.target.value)}/><button className="secondary" type="button" disabled={!manualPath.trim()||form.images.length>=20||uploading} onClick={()=>{addImage(manualPath.trim());Path('')}}><Plus size={16}/> Dodaj putanju</button></div><div className="image-grid">{form.images.map((img,i)=><div className="image-tile" key={i}><Picture path={img.image_path} alt={img.alt_text||form.name}/><div className="image-commands"><button type="button" title="Postavi kao glavnu" aria-label={'Glavna fotografija '+(i+1)} className={'icon-button '+(img.is_main?'starred':'')} onClick={()=>update('images',form.images.map((v,j)=>({...v,is_main:j===i})))}><Star size={17} fill={img.is_main?'currentColor':'none'}/></button><button type="button" className="icon-button" aria-label={'Ukloni fotografiju '+(i+1)} onClick={()=>removeImage(i)}><Trash2 size={17}/></button></div><input aria-label={'Opis fotografije '+(i+1)} placeholder="Alt tekst" maxLength={255} value={img.alt_text||''} onChange={e=>imageChange(i,{alt_text:e.target.value})}/>{img.is_main&&<small>Glavna fotografija</small>}</div>)}</div></section>
    <section className="panel form-panel"><div className="panel-heading compact"><h2>Varijante</h2><button className="secondary" type="button" disabled={form.variants.length>=50} onClick={()=>update('variants',[...form.variants,{color:'',size:'',sku:'',price:'',stock_quantity:0}])}><Plus size={16}/> Nova varijanta</button></div>{!form.variants.length?<p className="muted small">Opcionalno: boja, veličina, cena i zaliha po varijanti.</p>:form.variants.map((v,i)=><div className="variant-row" key={i}><div className="variant-fields">{[['color','Boja'],['size','Veličina'],['sku','SKU'],['price','Cena'],['stock_quantity','Zaliha']].map(([k,l])=><label key={k}>{l}<input type={['price','stock_quantity'].includes(k)?'number':'text'} min={0} step={k==='price'?'0.01':'1'} required={k==='stock_quantity'} value={v[k]??''} onChange={e=>variantChange(i,k,e.target.value)}/></label>)}</div><button type="button" className="icon-button" aria-label={'Ukloni varijantu '+(i+1)} onClick={()=>update('variants',form.variants.filter((_,j)=>j!==i))}><Trash2 size={18}/></button></div>)}</section></div>
    <div className="editor-side"><section className="panel form-panel"><h2>Cena i zalihe</h2>{field('price',{type:'number',required:true,min:0,step:'0.01'})}{field('sale_price',{type:'number',min:0,step:'0.01'})}{field('stock_quantity',{type:'number',required:true,min:0,step:1})}</section><section className="panel form-panel"><h2>Vidljivost</h2>{[['is_available','Prikaži u prodavnici'],['is_new','Novi proizvod'],['is_featured','Izdvojeni proizvod'],['is_bestseller','Najprodavaniji']].map(([k,label])=><label className="toggle-row" key={k}><span>{label}</span><input type="checkbox" checked={form[k]} onChange={e=>update(k,e.target.checked)}/></label>)}<p className="muted small">Skriven proizvod ostaje sačuvan u bazi.</p></section><div className="save-box"><button className="primary wide" disabled={busy||uploading}>{busy?'Čuvanje...':'Sačuvaj proizvod'}</button><button className="secondary wide" type="button" onClick={cancel} disabled={busy}>Otkaži</button></div></div></div></form></>
}

function Orders({notify}){
  const [offset,O]=useState(0),[data,D]=useState(null),[error,E]=useState(''),[selected,S]=useState(null),[status,StatusValue]=useState(''),[busy,B]=useState(false),[refresh,R]=useState(0)
  useEffect(()=>{let active=true;D(null);E('');api.orders({limit:20,offset}).then(x=>{if(active)D(x)}).catch(e=>{if(active)E(e.message)});return()=>{active=false}},[offset,refresh])
  async function update(){if(!selected||status===selected.status)return; if(!confirm('Promeniti status? Ovo ne menja plaćanje, zalihe niti šalje email.'))return; B(true);E('');try{const o=await api.orderStatus(selected.id,status);S(o);R(v=>v+1);notify('Status porudžbine je sačuvan.')}catch(e){E(e.message)}finally{B(false)}}
  return <><PageHeading title="Porudžbine" subtitle="Pregledajte porudžbine, podatke za isporuku i njihov status."/><Notice error>{error}</Notice><section className="panel">{!data&&!error?<Loading/>:data&&<><div className="table-scroll"><table><thead><tr><th>Porudžbina</th><th>Kupac</th><th>Iznos</th><th>Status</th><th/></tr></thead><tbody>{data.items.map(o=><tr key={o.id}><td><strong>{o.order_number}</strong><small className="sub">{o.created_at?new Date(o.created_at).toLocaleDateString('sr-RS'):'—'}</small></td><td>{o.shipping_first_name} {o.shipping_last_name}</td><td>{money(o.total_amount)}</td><td><span className="pill gray">{statusLabels[o.status]||o.status}</span></td><td><button className="secondary" onClick={()=>{S(o);StatusValue(o.status)}}>Detalji <ChevronRight size={16}/></button></td></tr>)}</tbody></table></div>{!data.items.length&&<Empty>Još nema porudžbina.</Empty>}<Pagination total={data.total} offset={offset} limit={20} onChange={O}/></>}</section>{selected&&<div className="modal-backdrop" onClick={()=>!busy&&S(null)}><section className="modal" role="dialog" aria-modal="true" aria-label="Detalji porudžbine" onClick={e=>e.stopPropagation()}><div className="panel-heading compact"><h2>{selected.order_number}</h2><button className="icon-button" aria-label="Zatvori" onClick={()=>S(null)} disabled={busy}><X/></button></div><Notice error>{error}</Notice><h3>Podaci kupca</h3><p>{selected.shipping_first_name} {selected.shipping_last_name}<br/>{selected.shipping_email}<br/>{selected.shipping_phone}<br/>{selected.shipping_address}, {selected.shipping_postal_code} {selected.shipping_city}, {selected.shipping_country}</p>{selected.customer_note&&<p>Napomena: {selected.customer_note}</p>}<h3>Stavke</h3>{selected.items?.map((i,n)=><div key={i.id||n} className="order-item"><span>{i.product_name} × {i.quantity}</span><strong>{money(i.total_price)}</strong></div>)}<div className="order-item"><span>Dostava</span><span>{money(selected.shipping_amount)}</span></div><div className="order-item total"><strong>Ukupno</strong><strong>{money(selected.total_amount)}</strong></div><label>Status porudžbine<select value={status} onChange={e=>StatusValue(e.target.value)}>{Object.entries(statusLabels).map(([k,v])=><option value={k} key={k}>{v}</option>)}</select></label><p className="muted small">Promena statusa ne menja zalihe ni status plaćanja i ne šalje email.</p><button className="primary wide" onClick={update} disabled={busy||status===selected.status}>Sačuvaj status</button></section></div>}</>
}

const categoryBlank = {
  name: '', slug: '', description: '', parent_id: '', image: '', icon: '',
  sort_order: 0, is_active: true
}
const materialBlank = {
  name: '', slug: '', short_description: '', description: '', featured_image: '',
  origin_description: '', care_instructions: '', ideal_for: '',
  is_natural: true, is_active: true, meta_title: '', meta_description: '',
  material_products_image: '', features: []
}
const iconSuggestions = ['Leaf','Flame','Shield','Mountain','Wind','Recycle','Heart','Droplets','Feather','Sun','Snowflake','Cloud','Sprout','CheckCircle','Flower2','HandHeart']

function Lookups({kind, items, loading, lookupError, onSaved}) {
  const material = kind === 'materials'
  const [editor, setEditor] = useState(null)
  function open(id) {
    setEditor({id})
    window.scrollTo(0,0)
  }
  return editor ? (
    <LookupEditor key={editor.id || 'new'} kind={kind} id={editor.id} items={items}
      onCancel={()=>{setEditor(null);window.scrollTo(0,0)}}
      onSaved={item=>{onSaved(item);setEditor(null);window.scrollTo(0,0)}}/>
  ) : <>
    <PageHeading title={material?'Materijali':'Kategorije'}
      subtitle={material?'Dodajte materijale, opise, karakteristike i uputstva za održavanje.':'Uredite kategorije i potkategorije svoje kolekcije.'}>
      <button className="primary" disabled={loading||!!lookupError} onClick={()=>open(null)}>
        <Plus size={18}/> {material?'Novi materijal':'Nova kategorija'}
      </button>
    </PageHeading>
    <section className="panel">
      {loading?<Loading/>:<>
        <div className="table-scroll">
          <table>
            <thead><tr><th>Naziv</th><th>Slug</th>{!material&&<th>Nadređena kategorija</th>}<th>Status</th><th>Akcije</th></tr></thead>
            <tbody>{items.map(item=><tr key={item.id}>
              <td><div className="product-cell">
                <Picture key={item.featured_image||item.image||'empty'} path={material?item.featured_image:item.image} alt={item.name}/>
                <div><strong>{item.name}</strong>{item.short_description&&<small>{item.short_description}</small>}</div>
              </div></td>
              <td>{item.slug}</td>
              {!material&&<td>{items.find(c=>c.id===item.parent_id)?.name||'—'}</td>}
              <td><Status visible={item.is_active}/></td>
              <td><button className="icon-button" title="Izmeni" aria-label={'Izmeni '+item.name} onClick={()=>open(item.id)}><Pencil size={17}/></button></td>
            </tr>)}</tbody>
          </table>
        </div>
        {!items.length&&<Empty>{lookupError?'Podaci nisu učitani. Osvežite stranicu i pokušajte ponovo.':material?'Još nema materijala.':'Još nema kategorija.'}</Empty>}
      </>}
    </section>
  </>
}

function LookupEditor({kind, id, items, onCancel, onSaved}) {
  const material = kind === 'materials'
  const defaults = material ? materialBlank : categoryBlank
  const [form, setForm] = useState(id ? null : structuredClone(defaults))
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [uploading, setUploading] = useState('')
  const [dirty, setDirty] = useState(false)
  const [slugEdited, setSlugEdited] = useState(Boolean(id))
  const [originalSlug, setOriginalSlug] = useState('')
  useEffect(()=>{
    if (!id) return
    let live = true
    api.lookup(kind,id).then(row=>{
      if (!live) return
      setOriginalSlug(row.slug)
      setForm(Object.fromEntries(Object.entries(defaults).map(([key,value])=>[key,row[key]??structuredClone(value)])))
    }).catch(e=>{if(live)setError(e.message)})
    return ()=>{live=false}
  },[id,kind])
  useEffect(()=>{
    function warn(e){if(dirty){e.preventDefault();e.returnValue=''}}
    window.addEventListener('beforeunload',warn)
    return ()=>window.removeEventListener('beforeunload',warn)
  },[dirty])
  function update(key,value) {
    setDirty(true)
    setForm(f=>({...f,[key]:value,...(key==='name'&&!slugEdited?{slug:slugify(value).slice(0,material?120:180).replace(/-$/,'')}:{})}))
  }
  function cancel() {
    if (!dirty||confirm('Napustiti stranicu bez čuvanja izmena?')) onCancel()
  }
  async function upload(key,file) {
    if (!file) return
    setUploading(key);setError('')
    try {
      if (file.size>8*1024*1024) throw new Error('Fotografija može imati najviše 8 MB.')
      const data=await api.upload(file,kind)
      update(key,data.image_path)
    } catch(e){setError(e.message)}
    finally{setUploading('')}
  }
  async function save(e) {
    e.preventDefault()
    if (id&&form.slug!==originalSlug&&!confirm('Promena sluga menja postojeći URL. Sačuvati novi slug?')) return
    setBusy(true);setError('')
    try {
      const payload = {...form}
      Object.keys(payload).forEach(k=>{if(typeof payload[k]==='string')payload[k]=payload[k].trim()})
      const optional = material ?
        ['featured_image','origin_description','care_instructions','ideal_for','meta_title','meta_description','material_products_image'] :
        ['description','image','icon']
      optional.forEach(k=>payload[k]=payload[k]||null)
      if(material) {
        payload.features=form.features.map((f,i)=>({
          ...(f.id?{id:f.id}:{}),icon:f.icon.trim(),title:f.title.trim(),
          description:f.description?.trim()||null,sort_order:i+1
        }))
      } else {
        payload.parent_id=form.parent_id?Number(form.parent_id):null
        payload.sort_order=Number(form.sort_order)
      }
      const row = await api.saveLookup(kind,id,payload)
      setDirty(false)
      onSaved(row)
    } catch(e){setError(e.message);window.scrollTo(0,0)}
    finally{setBusy(false)}
  }
  function changeFeature(index,key,value) {
    update('features',form.features.map((f,i)=>i===index?{...f,[key]:value}:f))
  }
  function moveFeature(index,delta) {
    const rows=[...form.features]
    const [row]=rows.splice(index,1)
    rows.splice(index+delta,0,row)
    update('features',rows)
  }
  // Exclude this category and all descendants from the parent selector.
  function validParent(candidate){
    const visited=new Set()
    let row=candidate
    while(row){
      if(row.id===id||visited.has(row.id))return false
      visited.add(row.id)
      row=items.find(x=>x.id===row.parent_id)
    }
    return true
  }
  const field=(key,label,opts={})=><label key={key}>{label}{opts.required&&<span className="required"> *</span>}
    <input {...opts} value={form[key]??''} onChange={e=>{if(key==='slug')setSlugEdited(true);update(key,e.target.value)}}/>
  </label>
  const area=(key,label,opts={})=><label className="full" key={key}>{label}{opts.required&&<span className="required"> *</span>}
    <textarea rows={4} maxLength={15000} {...opts} value={form[key]??''} onChange={e=>update(key,e.target.value)}/>
  </label>
  const toggle=(key,label)=><label className="toggle-row"><span>{label}</span><input type="checkbox" checked={form[key]} onChange={e=>update(key,e.target.checked)}/></label>
  const imageField=(key,label)=><div className="lookup-image">
    <h3>{label}</h3>
    <div className="lookup-image-preview"><Picture key={form[key]||'empty'} path={form[key]} alt={label}/></div>
    <label className={'upload-area '+(uploading||busy?'disabled':'')}><Upload size={24}/><strong>{uploading===key?'Slanje fotografije...':'Dodaj fotografiju'}</strong><span>PNG, JPG ili WEBP · do 8 MB</span>
      <input aria-label={'Dodaj '+label.toLowerCase()} type="file" accept="image/png,image/jpeg,image/webp" disabled={!!uploading||busy} onChange={e=>{upload(key,e.target.files[0]);e.target.value=''}}/>
    </label>
    <label>Putanja / URL fotografije<input value={form[key]||''} maxLength={material?500:255} placeholder="/images/... ili https://..." onChange={e=>update(key,e.target.value)}/></label>
    {form[key]&&<button type="button" className="secondary" disabled={!!uploading||busy} onClick={()=>update(key,'')}><Trash2 size={16}/> Ukloni fotografiju</button>}
  </div>
  if(!form)return <><button className="text-button" onClick={onCancel}><ArrowLeft size={17}/> {material?'Svi materijali':'Sve kategorije'}</button><Notice error>{error}</Notice>{!error&&<Loading/>}</>
  return <>
    <button className="text-button" onClick={cancel} disabled={busy||!!uploading}><ArrowLeft size={17}/> {material?'Svi materijali':'Sve kategorije'}</button>
    <PageHeading title={material?(id?'Izmeni materijal':'Novi materijal'):(id?'Izmeni kategoriju':'Nova kategorija')}
      subtitle={material?'Unesite informacije koje se prikazuju na stranici materijala i proizvoda.':'Unesite informacije o kategoriji proizvoda.'}/>
    <Notice error>{error}</Notice>
    <form onSubmit={save}>
      <fieldset className="lookup-fieldset" disabled={busy||!!uploading}>
        <div className="editor-grid">
          <div className="editor-main">
            <section className="panel form-panel">
              <h2>Osnovne informacije</h2>
              <div className="field-grid">
                {field('name','Naziv',{required:true,maxLength:material?100:150})}
                {field('slug','Slug (URL)',{required:true,maxLength:material?120:180,pattern:'[a-z0-9]+(-[a-z0-9]+)*'})}
                {!material&&<><label>Nadređena kategorija<select value={form.parent_id??''} onChange={e=>update('parent_id',e.target.value)}>
                  <option value="">Bez nadređene kategorije</option>
                  {items.filter(validParent).map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
                </select></label>{field('sort_order','Redosled prikaza',{type:'number',required:true,min:0,max:2147483647,step:1})}
                {field('icon','Ikonica (opciono)',{maxLength:50,placeholder:'npr. socks_icon.png'})}</>}
                {material&&area('short_description','Kratak opis',{required:true,maxLength:255,rows:3})}
                {area('description',material?'Detaljan opis':'Opis kategorije',{required:material,rows:6})}
              </div>
            </section>
            {material&&<section className="panel form-panel">
              <h2>Poreklo, održavanje i upotreba</h2>
              <div className="field-grid">
                {area('origin_description','Poreklo materijala')}
                {area('care_instructions','Uputstvo za održavanje',{placeholder:'Npr. Ručno pranje u hladnoj vodi.'})}
                {area('ideal_for','Idealan za',{placeholder:'Npr. Džemperi, čarape, ćebad.',rows:3})}
              </div>
            </section>}
            <section className="panel form-panel">
              <h2>Fotografije</h2>
              {imageField(material?'featured_image':'image',material?'Glavna fotografija materijala':'Fotografija kategorije')}
              {material&&imageField('material_products_image','Fotografija proizvoda od materijala')}
            </section>
            {material&&<>
              <section className="panel form-panel">
                <div className="panel-heading compact">
                  <h2>Karakteristike materijala</h2>
                  <button className="secondary" type="button" disabled={form.features.length>=50} onClick={()=>update('features',[...form.features,{icon:'Leaf',title:'',description:''}])}><Plus size={16}/> Nova karakteristika</button>
                </div>
                <datalist id="material-icons">{iconSuggestions.map(icon=><option key={icon} value={icon}/>)}</datalist>
                {!form.features.length&&<p className="muted small">Dodajte karakteristike koje se prikazuju na stranici materijala.</p>}
                {form.features.map((f,i)=><div className="lookup-feature" key={f.id?'feature-'+f.id:'new-'+i}>
                  <div className="field-grid">
                    <label>Ikonica <span className="required">*</span><input required list="material-icons" maxLength={100} value={f.icon} onChange={e=>changeFeature(i,'icon',e.target.value)}/></label>
                    <label>Naziv karakteristike <span className="required">*</span><input required maxLength={100} value={f.title} onChange={e=>changeFeature(i,'title',e.target.value)}/></label>
                    <label className="full">Opis<textarea rows={2} maxLength={255} value={f.description??''} onChange={e=>changeFeature(i,'description',e.target.value)}/></label>
                  </div>
                  <div className="feature-actions">
                    <button type="button" className="secondary" disabled={i===0} onClick={()=>moveFeature(i,-1)}>↑ Gore</button>
                    <button type="button" className="secondary" disabled={i===form.features.length-1} onClick={()=>moveFeature(i,1)}>↓ Dole</button>
                    <button type="button" className="icon-button" aria-label={'Ukloni karakteristiku '+(i+1)} onClick={()=>update('features',form.features.filter((_,j)=>j!==i))}><Trash2 size={18}/></button>
                  </div>
                </div>)}
              </section>
              <section className="panel form-panel"><h2>SEO</h2>{field('meta_title','Meta naslov',{maxLength:255})}{area('meta_description','Meta opis',{maxLength:500,rows:3})}</section>
            </>}
          </div>
          <div className="editor-side">
            <section className="panel form-panel">
              <h2>Podešavanja</h2>
              {toggle('is_active','Aktivno u prodavnici')}
              {material&&toggle('is_natural','Prirodni materijal')}
              <p className="muted small">Aktivne {material?'materijale':'kategorije'} možete odabrati pri unosu novog proizvoda. Deaktiviranje ne briše podatke niti postojeće veze sa proizvodima.</p>
            </section>
            <div className="save-box">
              <button className="primary wide" type="submit" disabled={busy||!!uploading}>{busy?'Čuvanje...':material?'Sačuvaj materijal':'Sačuvaj kategoriju'}</button>
              <button className="secondary wide" type="button" onClick={cancel} disabled={busy||!!uploading}>Otkaži</button>
            </div>
          </div>
        </div>
      </fieldset>
    </form>
  </>
}


function SiteSettings({notify}) {
  const [saved,setSaved] = useState(null)
  const [comingSoon,setComingSoon] = useState(false)
  const [error,setError] = useState('')
  const [loading,setLoading] = useState(true)
  const [busy,setBusy] = useState(false)
  const [refresh,setRefresh] = useState(0)
  useEffect(()=>{
    let live=true
    setLoading(true);setError('')
    api.siteSettings().then(data=>{
      if(live){setSaved(data.coming_soon);setComingSoon(data.coming_soon)}
    }).catch(e=>{if(live){setSaved(null);setError(e.message)}})
      .finally(()=>{if(live)setLoading(false)})
    return ()=>{live=false}
  },[refresh])
  async function save(e){
    e.preventDefault()
    if(saved===comingSoon||typeof saved!=='boolean') return
    if(!confirm(comingSoon?'Uključiti Coming soon i privremeno zatvoriti prodavnicu?':'Isključiti Coming soon i otvoriti prodavnicu za posetioce?')) return
    setBusy(true);setError('')
    try{
      const data=await api.saveSiteSettings({coming_soon:comingSoon})
      setSaved(data.coming_soon)
      setComingSoon(data.coming_soon)
      notify(data.coming_soon?'Coming soon je uključen.':'Coming soon je isključen. Prodavnica je otvorena.')
    }catch(e){setError(e.message)}
    finally{setBusy(false)}
  }
  return <>
    <PageHeading title="Podešavanja" subtitle="Upravljajte dostupnošću vaše online prodavnice."/>
    <Notice error>{error}</Notice>
    {loading?<Loading/>:typeof saved!=='boolean'?
      <button className="secondary" onClick={()=>setRefresh(v=>v+1)}><RefreshCw size={17}/> Pokušaj ponovo</button>:
      <form className="panel form-panel site-settings-panel" onSubmit={save}>
        <div className="site-settings-heading">
          <div className="settings-symbol">{saved?<EyeOff size={24}/>:<Eye size={24}/>}</div>
          <div><h2>Coming soon stranica</h2><p className="muted small">Trenutni status prodavnice</p></div>
          <span className={'pill '+(saved?'gray':'green')}><i/>{saved?'Zatvorena':'Otvorena'}</span>
        </div>
        <label className="site-settings-toggle">
          <div><strong>Uključi Coming soon</strong><p className="muted small">Posetioci vide samo Coming soon stranicu. Nove porudžbine nisu dostupne.</p></div>
          <input aria-label="Uključi Coming soon" role="switch" type="checkbox" checked={comingSoon} disabled={busy} onChange={e=>setComingSoon(e.target.checked)}/>
        </label>
        <p className="muted small">Admin panel ostaje dostupan. Promena se primenjuje automatski nakon čuvanja; već otvorene javne stranice proveravaju stanje na svakih 15 sekundi.</p>
        <div className="site-settings-actions">
          <button className="primary" type="submit" disabled={busy||saved===comingSoon}>{busy?'Čuvanje...':'Sačuvaj podešavanja'}</button>
          <a className="secondary" href={SHOP_URL} target="_blank" rel="noreferrer">Otvori prodavnicu <ArrowUpRight size={16}/></a>
        </div>
      </form>}
  </>
}
