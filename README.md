# Mohair Studio – Admin panel

Nova, nezavisna React + Vite aplikacija i integracija sa postojećim FastAPI backendom. Namenjena je lokalnom radu na Windowsu i kasnijem deploy-u na postojeći Hetzner/Coolify server.

## Šta je u paketu

- `mohair-admin/`: React aplikacija, stilovi, korisnički interfejs, API servis, Dockerfile, Nginx konfiguracija, lockfile.
- `backend/`: kopija backend projekta iz dostavljenog backend.zip sa dodatim admin API-jem i kontrolom pristupa. Nema stvarnog .env fajla, baze ni produkcionih lozinki.
- `backend/tests/smoke_admin.py`: nezavisan automatski test na privremenoj SQLite bazi (ne pristupa stvarnoj bazi).

Sadržaj postojećeg shop frontenda nije menjan. Nove slike se čuvaju izvan shop React build-a i upisuju kao pune HTTP(S) putanje u postojeće tabele product_images, categories ili materials; stare putanje ka /images/products/ ostaju validne.

## 1. Brzi vizuelni pregled bez backenda

U VS Code otvorite folder `mohair-admin`. Potreban je Node.js 22 LTS ili noviji podržani LTS.

```powershell
npm ci
npm run demo
```

Otvorite http://localhost:5174. Demo koristi isključivo testne podatke u memoriji, bez poziva stvarnom API-ju. Možete isprobati dodavanje proizvoda, kategorija i materijala, slanje fotografija, izmenu, vidljivost i porudžbine; promene nestaju pri ponovnom učitavanju. Demo režim je onemogućen u produkcionom build-u.

## 2. Integracija sa postojećim backendom

**Ne uvozite ponovo mohair_studio_schema.sql u postojeću bazu!** Nova administracija koristi iste tabele i ne zahteva novu migraciju, pod uslovom da je prethodna migracija material_id već primenjena.

Napravite backup baze i Git branch u stvarnom backend repozitorijumu. Uporedite sledeće fajlove iz foldera backend sa vašom najnovijom verzijom:

Novi:
- app/api/admin.py
- app/core/admin_auth.py
- app/scripts/__init__.py
- app/scripts/create_admin.py
- tests/smoke_admin.py

Izmenjeni:
- app/main.py (admin router, CORS za lokalni admin, media mount)
- app/core/config.py (MEDIA_ROOT i PUBLIC_MEDIA_URL)
- app/core/security.py (bcrypt kompatibilan sa postojećim bcrypt hash-evima)
- app/api/routes.py (zaštita starih POST/PATCH ruta, popravka varijanti/boje, skriveni proizvod nije javno dostupan preko GET /products/{slug})
- app/schemas/schemas.py (ProductVariantCreate odgovara modelu, ProductCreate prihvata color)
- requirements.txt (Pillow, bcrypt)
- .gitignore, .dockerignore i primeri env konfiguracije

Možete koristiti kompletnu kopiju backend projekta iz paketa ako nemate novije izmene. Sačuvajte postojeće .env podatke, SMTP podešavanja, podatke MySQL baze i sve kasnije izmene. Ne kopirajte .env.example preko stvarnog .env.

U PowerShell-u, iz foldera backenda, pokrenite MySQL (XAMPP), zatim:

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

Ako virtualno okruženje već imate, samo ga aktivirajte. U postojećem .env dodajte:

```env
MEDIA_ROOT=./media
PUBLIC_MEDIA_URL=http://127.0.0.1:8000/media
```

SECRET_KEY mora imati najmanje 32 karaktera i ne sme biti demo/default vrednost. Ako nemate dovoljno jak ključ, generišite novi lokalno:

```powershell
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

Zamenite SECRET_KEY u .env generisanom vrednošću. Ako menjate postojeći ključ, prethodno izdati tokeni prestaju da važe.

Kreirajte admin korisnika (skripta traži podatke interaktivno, ne upisuje lozinku u fajl):

```powershell
python -m app.scripts.create_admin
```

Ako korisnik sa istom email adresom već postoji, skripta ga neće automatski pretvoriti u administratora. Koristite drugi email ili nakon provere eksplicitno promenite ulogu željenog korisnika u bazi. Admin korisnik koristi postojeću tabelu users.

Pokrenite API:

```powershell
python -m uvicorn app.main:app --reload
```

API: http://127.0.0.1:8000/docs

## 3. Pokretanje stvarnog admin panela

U novom terminalu, iz foldera `mohair-admin`:

```powershell
Copy-Item .env.example .env
npm ci
npm run dev
```

Otvorite http://localhost:5174 i prijavite se administratorskim korisnikom. React prodavnica može istovremeno raditi na http://localhost:5173.

Opcije u admin panelu:
- Pregled: ukupan broj proizvoda, vidljivih proizvoda, artikala sa zalihom 0–2 i novih porudžbina.
- Proizvodi: pretraga, filteri, paginacija, dodavanje, izmena, skrivanje/ponovno prikazivanje, varijante, upload i izbor glavne fotografije. Novi proizvod je podrazumevano skriven dok ga eksplicitno ne objavite. Skrivanje nije fizičko brisanje.
- Porudžbine: pregled kupca/stavki i ručna promena statusa. Promena statusa NE vraća zalihe, NE vrši naplatu/povraćaj, NE šalje email. Ukupna zaliha proizvoda i zalihe varijanti se unose zasebno, prema sadašnjem modelu prodavnice.
- Kategorije: dodavanje i izmena naziva, sluga, nadređene kategorije, opisa, slike, ikonice, redosleda i aktivnog statusa. Polje ikonice prihvata postojeći naziv fajla iz shop frontenda (npr. socks_icon.png); novi fajl ikonice mora biti dostupan u shop-u.
- Materijali: dodavanje i izmena svih opisa, porekla, nege, namene, glavne i dodatne fotografije, prirodnog/aktivnog statusa, SEO podataka i karakteristika (ikonica, naziv, opis i redosled).
- Novi aktivni materijali i kategorije odmah su dostupni u formi proizvoda. Skrivanje ne briše vezu sa postojećim proizvodom. Fizičko brisanje kategorija i materijala nije ponuđeno zbog referenci iz baze. Promena sluga može promeniti ranije objavljen URL.
- Blog, newsletter i statičke stranice još nisu implementirani.

### Ažuriranje sa prethodne verzije admin panela

Ako admin panel već radi, ne morate ponovo kreirati admin korisnika, bazu ili React projekat. Za ovu verziju promenjeni su samo:
- Backend: `app/api/admin.py`, opcionalno `tests/smoke_admin.py`.
- Admin frontend: `src/App.jsx`, `src/api.js`, `src/demo.js`, `src/styles.css`.

Prekopirajte/mergujte navedene fajlove u odgovarajuće repozitorijume. Sačuvajte .env i sopstvene izmene. Nema novih zavisnosti ili SQL migracije. Restartujte backend, zatim admin frontend. U meniju Kategorije izaberite Nova kategorija, a u meniju Materijali izaberite Novi materijal. Za stvarno čuvanje u MySQL pokrenite `npm run dev` (ne `npm run demo`).

Fotografije se validiraju, pretvaraju u WEBP i smanjuju do 1600 × 1600. Uklanjanje slike sa proizvoda uklanja referencu iz baze, ne briše fizički fajl (da se ne obriše fotografija koja je korišćena drugde). Upload pre čuvanja proizvoda može ostaviti nekorišćen fajl; periodično ručno očistite samo potvrđene nereferencirane fajlove.

## 4. Deploy na Hetzner preko Coolify-a

### A. Priprema postojećeg backenda

1. Napravite backup MySQL baze i postojećeg backenda; testirajte promene lokalno ili u staging-u.
2. U postojećem backend Git repozitorijumu commit-ujte navedene izmene. Ne commit-ujte .env, media folder niti podatke baze.
3. U Coolify backend resursu **zadržite postojeća MySQL i SMTP podešavanja**.
4. U Environment Variables dodajte sledeće (prilagodite stvarnom API domenu, pošto ga nismo proverili na live serveru):

```env
MEDIA_ROOT=/app/media
PUBLIC_MEDIA_URL=https://api.mohair-studio.rs/media
CORS_ORIGINS=https://mohair-studio.rs,https://www.mohair-studio.rs,https://admin.mohair-studio.rs
```

Ako CORS_ORIGINS već postoji, samo dodajte novi admin origin, zadržite postojeće. SECRET_KEY mora biti jak (32+ karaktera). Nikada ga ne stavljajte u VITE_* varijable ili frontend.

5. U Persistent Storage backend aplikacije napravite volume mount sa Destination Path `/app/media`. Ovo je obavezno pre produkcionog uploada, jer se kontejner zamenjuje tokom redeploy-a. Backupujte ovaj volume odvojeno od MySQL baze.
6. Redeploy postojećeg backenda. U Coolify terminalu backend kontejnera (ne Coolify kontejnera i ne MySQL kontejnera) izvršite `python -m app.scripts.create_admin` ako admin korisnik još ne postoji.
7. Proverite /api/health i postojeće GET /api/products. Ostavite port 8000 interni iza proxy-ja.

### B. Zaseban admin frontend

1. Napravite nov, po mogućnosti privatan GitHub repo za `mohair-admin`. U root repozitorijuma idu samo sadržaj foldera mohair-admin (package.json, src, Dockerfile itd.) i ništa iz backend foldera.
2. Dodajte DNS A zapis `admin` → javna IPv4 adresa vašeg Hetzner servera, kod trenutnog DNS provajdera. Ne menjajte postojeće MX zapise ili druge domene.
3. Coolify → postojeći Project → Production → New Resource → Application; povežite admin Git repo.
4. Build Pack: Dockerfile, Base Directory: /, Dockerfile Location: /Dockerfile, Ports Exposes: 80.
5. Domen: `https://admin.mohair-studio.rs`.
6. Ako se produkcijske adrese razlikuju od podrazumevanih u Dockerfile-u, podesite **build-time** varijable:

```env
VITE_API_URL=https://api.mohair-studio.rs/api
VITE_SHOP_URL=https://mohair-studio.rs
```

Vite ih ugrađuje u JavaScript tokom build-a. Nakon izmene obavezan je redeploy/build, ne samo restart.
7. Kliknite Deploy, sačekajte da Coolify prijavi uspešan deployment i HTTPS. Proverite prijavu, kreirajte skriveni test-proizvod i učitajte fotografiju. Proverite da su upload i podaci i dalje dostupni nakon redeploy-a. Tek zatim objavite proizvod.

Admin panel koristi isti FastAPI i MySQL; nema dodatne baze ili dodatnog VPS-a. Nginx u njegovom Docker kontejneru servira statički Vite build, a Coolify proxy obavlja usmeravanje i HTTPS.

### Bezbednost

Admin API koristi jednosatni JWT Bearer token sa admin scope-om i proverava aktivnu admin ulogu u bazi pri svakom zahtevu. Frontend čuva token u sessionStorage; odjava ga uklanja lokalno. Deaktiviranje uloge/naloga odmah blokira pristup, a lokalna odjava sama ne opoziva kopiju izdatog tokena do isteka.

Stare javne POST /api/products, PATCH /api/products/{id} i POST /api/categories rute sada zahtevaju admin token; ako ste ih koristili kroz Swagger, prijava je preko POST /api/admin/login. Javne GET i kupovina ostaju bez tih admin zahteva.

Pre javnog deploy-a dodatno podesite ograničenje broja pokušaja prijave na proxy-ju (ili ograničite admin pristup po IP/VPN-u, uključujući /api/admin rute). Ne tretirajte CORS kao zaštitu API-ja. Uvek koristite HTTPS, backup i poseban admin nalog s jakom lozinkom. Ova verzija nije prošla nezavisni bezbednosni audit.

Zvanična Coolify dokumentacija:
- Dockerfile: https://coolify.io/docs/applications/builds/dockerfile
- Persistent Storage: https://coolify.io/docs/applications/configuration/persistent-storage
- Environment Variables: https://coolify.io/docs/applications/configuration/environment-variables

## 5. Provera

Frontend:
```powershell
npm ci
npm run build
```

Backend (iz backend foldera, u aktivnoj .venv):
```powershell
python -m pip install httpx
$env:PYTHONPATH="."
python tests/smoke_admin.py
```

Test kreira privremenu SQLite bazu i privremeni media folder, ne pristupa vašem MySQL-u i briše test podatke po završetku. Za produkciju je neophodna dodatna provera sa stvarnom MySQL bazom u staging okruženju.

## Admin API

| Metod | Endpoint | Namena |
| --- | --- | --- |
| POST | /api/admin/login | Admin login |
| GET | /api/admin/me | Trenutni administrator |
| GET | /api/admin/dashboard | Brojači |
| GET | /api/admin/lookups | Kategorije i materijali |
| GET | /api/admin/products | Svi proizvodi, uključujući skrivene |
| GET | /api/admin/products/{id} | Detalji proizvoda |
| POST | /api/admin/products | Kreiranje |
| PUT | /api/admin/products/{id} | Izmena proizvoda, slika i varijanti |
| PATCH | /api/admin/products/{id}/visibility | Sakrij/prikaži |
| GET | /api/admin/categories/{id} | Detalji kategorije |
| POST | /api/admin/categories | Nova kategorija |
| PUT | /api/admin/categories/{id} | Izmena kategorije |
| GET | /api/admin/materials/{id} | Detalji materijala sa karakteristikama |
| POST | /api/admin/materials | Novi materijal sa karakteristikama |
| PUT | /api/admin/materials/{id} | Izmena materijala i karakteristika |
| POST | /api/admin/uploads/{kind} | Upload multipart polje file; kind: products, categories, materials |
| GET | /api/admin/orders | Porudžbine |
| PATCH | /api/admin/orders/{id}/status | Status porudžbine |

Svi osim login zahtevaju Authorization: Bearer <admin_token>.
