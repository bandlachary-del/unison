# Unison website: setup and go-live

Replace `example.com` with your own domain everywhere.

## Part 1. Run it on your computer

1. Install Node.js 22 or newer (nodejs.org).
2. Unzip this folder, open a terminal inside it, then run:

       npm install
       cp .env.example .env.local        (Windows: copy .env.example .env.local)
       npm run build
       npm run dev

3. Open http://localhost:3000. Fix any build errors before going further.
4. Download PocketBase for your system (pocketbase.io/docs), unzip it into a
   separate folder, and run `./pocketbase serve` (Windows: `pocketbase.exe serve`).
5. Open http://127.0.0.1:8090/_/ , create the admin account, then create the
   collections listed in "PocketBase collections" below.
6. Test: submit the homepage form and check that it appears in `enquiries`.

## Part 2. What to buy

- A domain name.
- A Linux VPS (Ubuntu 24.04) with a public IP address.

At your domain registrar add two A records pointing to the server's IP:
`@` (the website) and `api` (PocketBase).

## Part 3. Prepare the server

Log in from your computer: `ssh root@SERVER_IP`

    apt update && apt upgrade -y
    apt install -y curl unzip caddy ufw
    curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
    apt install -y nodejs
    ufw allow OpenSSH && ufw allow 80 && ufw allow 443 && ufw --force enable
    adduser --system --group --home /srv/unison unison
    mkdir -p /srv/unison/web /srv/unison/pb

## Part 4. Upload the files

From your computer, in the folder that holds the zip and the Linux (amd64)
PocketBase zip:

    scp unison-school-website.zip pocketbase_*_linux_amd64.zip root@SERVER_IP:/root/

On the server:

    unzip /root/unison-school-website.zip -d /root/site
    cp -r /root/site/unison-school-website/. /srv/unison/web/
    unzip /root/pocketbase_*_linux_amd64.zip -d /srv/unison/pb

## Part 5. Build the website

    cd /srv/unison/web
    echo "NEXT_PUBLIC_PB_URL=https://api.example.com" > .env.production
    npm install
    npm run build
    chown -R unison:unison /srv/unison

## Part 6. Keep both programs running

Create `/etc/systemd/system/unison-pb.service` (use `nano`):

    [Unit]
    Description=Unison PocketBase
    After=network.target

    [Service]
    User=unison
    WorkingDirectory=/srv/unison/pb
    ExecStart=/srv/unison/pb/pocketbase serve --http=127.0.0.1:8090
    Restart=always

    [Install]
    WantedBy=multi-user.target

Create `/etc/systemd/system/unison-web.service`:

    [Unit]
    Description=Unison website
    After=network.target

    [Service]
    User=unison
    WorkingDirectory=/srv/unison/web
    ExecStart=/usr/bin/npm run start -- -H 127.0.0.1 -p 3000
    Environment=NODE_ENV=production
    Restart=always

    [Install]
    WantedBy=multi-user.target

Replace `/etc/caddy/Caddyfile` with:

    example.com {
        reverse_proxy 127.0.0.1:3000
    }
    api.example.com {
        reverse_proxy 127.0.0.1:8090
    }

Then start everything. Create your admin account first (use a strong password):

    cd /srv/unison/pb
    sudo -u unison ./pocketbase superuser upsert you@example.com 'A-STRONG-PASSWORD'
    systemctl daemon-reload
    systemctl enable --now unison-pb unison-web
    systemctl restart caddy

Caddy gets the HTTPS certificates automatically once DNS points to the server.

## Part 7. Configure PocketBase

Open https://api.example.com/_/ and:
1. Create the four collections below.
2. In Settings, set the user IP proxy header to X-Forwarded-For.
3. In Settings, enable rate limiting (especially for creating enquiries).
4. In Settings > Backups, turn on automatic backups, and keep a copy off the server.

Your local test data does not move automatically. Add the real content here.

## PocketBase collections (Base type, names are case-sensitive)

enquiries
- studentName: Text, required
- grade: Text, required
- branch: Select, required: Amberpet, Zeba Bagh, Mustafa Hills
- parentPhone: Text, required
- created: Autodate (on create)
- Rules: Create public. List/View/Update/Delete admin only. NEVER make it listable.

notices
- title: Text, required
- category: Select, required: School Calendar, Syllabus Breakup, Exam Timetables, Circulars
- grade: Text, required
- date: Date, required
- file: File (single, PDF)

gallery
- title: Text
- category: Select, required: Cultural Events, Science Exhibition, Food Fest, Sports Day
- image: File (single, image, thumb 600x0), required
- date: Date

disclosures
- campus: Select, required: All Campuses, Amberpet, Zeba Bagh, Mustafa Hills
- key: Text, required
- value: Text
- file: File (single, PDF)
- Unique index on (campus, key)

For notices, gallery, disclosures: List and View public; Create/Update/Delete admin only.

Disclosure keys
- Text: school_name, board, affiliation_no, school_code, society_details, address,
  principal, chairman, email, phone, teachers_total, teachers_pgt, teachers_tgt,
  teachers_prt, teacher_section_ratio, special_educator, counsellor, campus_area,
  classrooms, labs, internet, girls_toilets, boys_toilets
- PDF: doc_affiliation, doc_society, doc_noc, doc_recognition, doc_building,
  doc_fire, doc_deo, doc_water, fee_structure, academic_calendar, smc_list,
  pta_list, board_results, staff_list
- Link (in value): inspection_video

## Part 8. Launch checklist

- [ ] Every menu and footer link opens
- [ ] Test enquiry arrives; someone is assigned to check enquiries daily
- [ ] No "sample" banner on Notice Board or Gallery
- [ ] Class-wise fee structure and real disclosure documents uploaded
- [ ] Admission year is correct (ADMISSIONS_LABEL in Navbar.jsx, ACADEMIC_YEAR in app/page.jsx)
- [ ] Social links added in components/Footer.jsx
- [ ] Parents' consent for student photos
- [ ] Tested on a phone

## Updating the website later

Upload the changed files to /srv/unison/web, then:

    cd /srv/unison/web && npm install && npm run build
    chown -R unison:unison /srv/unison/web
    systemctl restart unison-web

Notices, photos and documents are added in PocketBase; no rebuild needed.
