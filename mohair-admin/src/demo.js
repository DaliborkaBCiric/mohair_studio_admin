// Isolated development-only fixtures. Never used in a production build.
const categories = [
  {id:1,name:'Ćebad',slug:'cebad',is_active:true},
  {id:2,name:'Čarape',slug:'carape',is_active:true},
  {id:3,name:'Igračke',slug:'igracke',is_active:true}
]
const materials = [
  {id:1,name:'Mohair',slug:'mohair',is_active:true},
  {id:2,name:'Merino vuna',slug:'merino-vuna',is_active:true},
  {id:3,name:'Runska vuna',slug:'runska-vuna',is_active:true},
  {id:5,name:'100% pamuk',slug:'pamuk',is_active:true}
]
let products = [
  [1,'Vunene čarape','vunene-carape',2,3,1890,3,'carapice-1.png'],
  [2,'Ćebence Oblak','cebence-oblak',1,5,6490,2,'cebence-oblak.png'],
  [3,'Amigurumi Zeka','amigurumi-zeka',3,5,2790,5,'zeka-1.png'],
  [4,'Meda','meda',3,5,2490,0,'meda-1.png']
].map(([id,name,slug,category_id,material_id,price,stock_quantity,file]) => ({
  id,name,slug,category_id,material_id,material:materials.find(m=>m.id===material_id),price,stock_quantity,currency:'RSD',
  sku:'MS-'+String(id).padStart(3,'0'),is_available:id!==4,is_new:id===1,is_featured:id===2,is_bestseller:false,
  short_description:'Ručno izrađen proizvod iz kolekcije Mohair Studio.',description:'Pažljivo izrađeno sa ljubavlju.',color:'',age_group:'',
  sale_price:null,images:[{id:1,image_path:'/demo/'+file,is_main:true,sort_order:1,alt_text:name}],variants:[]
}))
let orders = [
  {id:1,order_number:'DEMO-001',status:'pending',payment_status:'unpaid',total_amount:1890,currency:'RSD',created_at:new Date().toISOString(),
   shipping_first_name:'Primer',shipping_last_name:'Kupca',shipping_email:'primer@example.com',shipping_phone:'—',shipping_address:'Test adresa',shipping_city:'Beograd',shipping_postal_code:'11000',shipping_country:'Serbia',shipping_amount:0,items:[{id:1,product_id:1,product_name:'Vunene čarape',quantity:1,unit_price:1890,total_price:1890}]}
]
let comingSoon = true
const user={id:1,first_name:'Demo',last_name:'Administrator',email:'demo@example.com',role:'admin'}
export async function demoRequest(path, method, body) {
  await new Promise(r=>setTimeout(r,100))
  const url=new URL(path,'http://demo.local'), p=url.pathname, q=url.searchParams
  if(p==='/site-settings'&&method==='GET') return {coming_soon:comingSoon}
  if(p==='/site-settings'&&method==='PUT'){comingSoon=body.coming_soon;return {coming_soon:comingSoon}}
  if(p==='/me') return user
  if(p==='/login') return {access_token:'demo'}
  if(p==='/lookups') return structuredClone({categories,materials})
  if(p==='/dashboard') return {products:products.length,visible:products.filter(x=>x.is_available).length,low_stock:products.filter(x=>x.is_available&&x.stock_quantity<=2).length,pending_orders:orders.filter(x=>x.status==='pending').length,orders:orders.length}
  if(/^\/uploads\/(products|categories|materials)$/.test(p)) return {image_path:URL.createObjectURL(body.get('file'))}
  const match=p.match(/^\/(categories|materials)(?:\/(\d+))?$/)
  if(match){
    const [,kind,idText]=match, id=Number(idText), list=kind==='categories'?categories:materials
    const row=list.find(x=>x.id===id)
    if(id&&!row)throw new Error('Podatak nije pronađen.')
    if(method==='GET'&&id)return structuredClone(kind==='materials'?{short_description:'Opis materijala.',description:'Detaljan opis materijala.',features:[],is_natural:true,...row}:row)
    if(method==='POST'||method==='PUT'){
      if(list.some(x=>x.id!==id&&x.slug===body.slug))throw new Error('Slug već postoji.')
      if(kind==='categories'){
        const visited=new Set(id?[id]:[])
        let parent=body.parent_id
        while(parent){
          if(visited.has(parent))throw new Error('Kategorija ne može biti svoj predak.')
          visited.add(parent)
          const item=categories.find(c=>c.id===parent)
          if(!item)throw new Error('Nadređena kategorija ne postoji.')
          parent=item.parent_id
        }
      }
      const saved={...structuredClone(body),id:id||Math.max(0,...list.map(x=>x.id))+1}
      if(row)Object.assign(row,saved);else list.push(saved)
      return structuredClone(saved)
    }
    throw new Error('Demo ruta nije dostupna.')
  }
  if(p==='/orders'&&method==='GET') return {total:orders.length,items:orders.slice(Number(q.get('offset')||0),Number(q.get('offset')||0)+Number(q.get('limit')||30))}
  if(/^\/orders\/\d+\/status$/.test(p)) {let o=orders.find(x=>x.id===Number(p.split('/')[2]));o.status=body.status;return {...o}}
  if(p==='/products'&&method==='GET') {
    let list=products.filter(x=>(!q.get('q')||(x.name+' '+x.sku).toLowerCase().includes(q.get('q').toLowerCase()))&&(!q.get('category_id')||x.category_id===Number(q.get('category_id')))&&(!q.get('material_id')||x.material_id===Number(q.get('material_id')))&&(q.get('visibility')==='all'||!q.get('visibility')||x.is_available===(q.get('visibility')==='visible'))).sort((a,b)=>b.id-a.id)
    const offset=Number(q.get('offset')||0);return {total:list.length,items:structuredClone(list.slice(offset,offset+Number(q.get('limit')||30)))}
  }
  const id=Number(p.split('/')[2])
  if(method==='DELETE'&&/^\/products\/\d+$/.test(p)){
    if(!products.some(x=>x.id===id))throw new Error('Proizvod nije pronađen.')
    if(orders.some(o=>o.items.some(i=>i.product_id===id)))throw new Error('Proizvod je deo porudžbine i ne može trajno da se obriše. Sakrijte ga iz prodavnice.')
    products=products.filter(x=>x.id!==id)
    return {deleted:true}
  }
  if(p.endsWith('/visibility')) {const item=products.find(x=>x.id===id);item.is_available=body.is_available;return {...item}}
  if(method==='GET'&&id) return structuredClone(products.find(x=>x.id===id))
  if(method==='POST'||method==='PUT') {
    if(products.some(x=>x.id!==id&&x.slug===body.slug)) throw new Error('Slug već postoji.')
    const item={...structuredClone(body),id:id||Math.max(0,...products.map(x=>x.id))+1,material:materials.find(m=>m.id===body.material_id)||null}
    products=products.filter(x=>x.id!==item.id).concat(item);return structuredClone(item)
  }
  throw new Error('Demo ruta nije dostupna.')
}
