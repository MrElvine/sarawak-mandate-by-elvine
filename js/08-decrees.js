"use strict";
/* Phase 4 — institutional decrees. Legacy S.policies stay the effect ledger. */

D.en.policies="Decrees";
D.ms.policies="Dekri";

const DEC_LIFE=5;
const DEC_TEMPLATES=[
 {id:"river-clinic",cat:"hlt",port:"hlt",cost:28,up:3,cap:4,fx:{a:.6,u:-.2},
  title:["River clinic boats","Bot klinik sungai"],
  desc:["A weekly clinic boat calls at longhouses that still wait a day for a nurse. The health desk publishes the timetable and the medicine list.","Bot klinik mingguan singgah di rumah panjang yang masih menunggu jururawat sehari. Meja kesihatan menerbitkan jadual dan senarai ubat."],
  risks:["Crew and fuel costs rise in the monsoon.","Kos kru dan minyak naik pada musim tengkujuh."],
  need:s=>s.lv.approval<68||s.lv.unrest>28},
 {id:"school-hostel",cat:"edu",port:"edu",cost:26,up:3,cap:4,fx:{a:.5,e:.2},
  title:["Interior school hostels","Asrama sekolah pedalaman"],
  desc:["Hostels and a morning boat keep interior pupils in class through the week. The education desk starts with the districts that lose the most attendance.","Asrama dan bot pagi mengekalkan murid pedalaman di kelas sepanjang minggu. Meja pendidikan bermula di daerah yang paling banyak kehilangan kehadiran."],
  risks:["Hostel places fill before the boats are ready.","Tempat asrama penuh sebelum bot siap."],
  need:s=>true},
 {id:"flood-stores",cat:"env",port:"land",cost:22,up:2,cap:4,fx:{a:.4,u:-.4},
  title:["Flood stores before the season","Stor banjir sebelum musim"],
  desc:["District stores hold rice, water and boats before the river rises. Village heads sign for the stock, and the list is posted at the penghulu office.","Stor daerah menyimpan beras, air dan bot sebelum sungai naik. Ketua kampung menandatangani stok, dan senarai ditampal di pejabat penghulu."],
  risks:["A late flood can empty a store before the roads reopen.","Banjir lewat boleh mengosongkan stor sebelum jalan dibuka semula."],
  need:s=>seasonKey()==="flood"||s.lv.unrest>32},
 {id:"gawai-markets",cat:"tour",port:"dig",cost:18,up:2,cap:3,fx:{e:.5,a:.3},
  title:["Gawai market circuit","Litar pasar Gawai"],
  desc:["A state circuit sends visitors and buyers to Gawai markets, homestays and craft tables. Income is paid to the host households, not only to the town hotel.","Litar negeri membawa pelawat dan pembeli ke pasar Gawai, inap desa dan meja kraf. Pendapatan dibayar kepada isi rumah tuan rumah, bukan hanya hotel bandar."],
  risks:["A thin visitor week leaves the host households short.","Minggu pelawat yang nipis meninggalkan isi rumah tuan rumah kekurangan."],
  need:s=>seasonKey()==="gawai"||s.lv.economy<64},
 {id:"rural-power",cat:"ene",port:"inf",cost:48,up:4,cap:5,fx:{e:.6,m:.2},
  title:["Power that holds after dusk","Bekalan yang bertahan selepas senja"],
  desc:["Solar sets and a repair crew go to villages where the light fails during study hours. The infrastructure desk publishes which feeders are next.","Set solar dan kru pembaikan pergi ke kampung yang lampunya padam pada waktu belajar. Meja infrastruktur menerbitkan feeder yang seterusnya."],
  risks:["Spare parts can sit in Kuching while a village waits.","Alat ganti boleh tersadai di Kuching sementara kampung menunggu."],
  need:s=>s.lv.economy<70},
 {id:"ncr-survey",cat:"land",port:"land",cost:20,up:2,cap:5,fx:{u:-.4,a:.3,m:.2},
  title:["Customary land survey with the village","Ukur tanah adat bersama kampung"],
  desc:["Survey teams walk the boundary with the village committee before any new licence is written. Disputed lines go to a timed hearing.","Pasukan ukur berjalan sempadan bersama jawatankuasa kampung sebelum lesen baharu ditulis. Garisan yang dipertikai dibawa ke pendengaran bermasa."],
  risks:["A rushed map can reopen an old claim.","Peta yang tergesa boleh membuka semula tuntutan lama."],
  need:s=>promiseCat("land")||s.lv.unrest>30},
 {id:"price-watch",cat:"eco",port:"fin",cost:16,up:2,cap:3,fx:{e:.4,a:.3,u:-.2},
  title:["Market price watch","Pemerhati harga pasar"],
  desc:["Officers post the week's rice, fish and fuel prices at the tamu and the district office. A sudden jump is answered in the same week.","Pegawai menampal harga beras, ikan dan minyak minggu itu di tamu dan pejabat daerah. Lonjakan mendadak dijawab pada minggu yang sama."],
  risks:["Traders may hold stock back if the posted price is treated as a ceiling.","Peniaga mungkin menahan stok jika harga yang ditampal dianggap siling."],
  need:s=>s.lv.economy<62||s.lv.money<160},
 {id:"open-tender",cat:"gov",port:"fin",cost:12,up:1,cap:4,fx:{a:.5,u:-.2},
  title:["Open tender board","Papan tender terbuka"],
  desc:["Every state contract above the published threshold is listed with the winner, the price and the delivery week. A citizen can read it without a password.","Setiap kontrak negeri melebihi ambang yang diterbitkan disenaraikan bersama pemenang, harga dan minggu serahan. Rakyat boleh membacanya tanpa kata laluan."],
  risks:["Departments that lose a quiet contract will slow the board.","Jabatan yang kehilangan kontrak senyap akan memperlahankan papan itu."],
  need:s=>loyalty()<68||s.lv.approval<64},
 {id:"ma63-brief",cat:"aut",port:"fin",cost:10,up:1,cap:6,fx:{m:.7,a:.2},
  title:["MA63 brief for the next talks","Taklimat MA63 untuk rundingan berikut"],
  desc:["The state files one brief on the demands still open: what was agreed, what is waiting, and what Sarawak will not trade away.","Negeri memfailkan satu taklimat tentang tuntutan yang masih terbuka: apa yang dipersetujui, apa yang menunggu, dan apa yang Sarawak tidak akan tukar."],
  risks:["Putrajaya may treat a public brief as a slight.","Putrajaya mungkin menganggap taklimat awam sebagai sindiran."],
  need:s=>maOpen()>0||s.lv.autonomy<60},
 {id:"night-patrol",cat:"sec",port:"sec",cost:18,up:3,cap:3,fx:{u:-.6,a:.2},
  title:["Night patrol with the neighbourhood","Rondaan malam bersama kejiranan"],
  desc:["Police and neighbourhood watches share one night route in the towns where calls have risen. The route is published the next morning.","Polis dan rukun tetangga berkongsi satu laluan malam di bandar yang panggilannya meningkat. Laluan itu diterbitkan pada pagi berikutnya."],
  risks:["A heavy patrol can look like a crackdown if the neighbourhood is not on it.","Rondaan yang berat boleh kelihatan seperti tindakan keras jika kejiranan tidak menyertainya."],
  need:s=>s.lv.unrest>36},
 {id:"elder-aid",cat:"wel",port:"hlt",cost:24,up:4,cap:3,fx:{a:.7,u:-.3},
  title:["Elder aid paid at the district office","Bantuan warga emas dibayar di pejabat daerah"],
  desc:["Older residents collect a monthly aid at the district office or by the visiting officer, with the list checked against the clinic register.","Warga emas mengambil bantuan bulanan di pejabat daerah atau melalui pegawai lawatan, dengan senarai disemak terhadap daftar klinik."],
  risks:["A missed payment becomes the story, not the payments that arrived.","Bayaran yang terlepas menjadi cerita, bukan bayaran yang sampai."],
  need:s=>s.lv.approval<66},
 {id:"digital-line",cat:"dig",port:"dig",cost:30,up:3,cap:4,fx:{e:.5,a:.3},
  title:["A line to the school and the clinic","Talian ke sekolah dan klinik"],
  desc:["The next towers go where a school and a clinic still share one weak line. The digital desk publishes the villages on the list.","Menara berikut pergi ke tempat sekolah dan klinik masih berkongsi satu talian lemah. Meja digital menerbitkan kampung dalam senarai."],
  risks:["A tower without a maintained generator fails in the first storm.","Menara tanpa penjana yang dijaga gagal pada ribut pertama."],
  need:s=>s.lv.economy<68},
 {id:"road-rain",cat:"inf",port:"inf",cost:52,up:4,cap:5,fx:{e:.6,a:.3},
  title:["Roads that survive the rain","Jalan yang tahan hujan"],
  desc:["The worst rain-cut stretches are rebuilt with drainage the division engineer will sign. Progress is posted by kilometre, not by a launch photograph.","Bahagian yang paling kerap terputus hujan dibina semula dengan saliran yang ditandatangani jurutera bahagian. Kemajuan ditampal mengikut kilometer, bukan gambar pelancaran."],
  risks:["A contractor who underprices the drainage will be back after the next flood.","Kontraktor yang menawar saliran terlalu murah akan kembali selepas banjir berikut."],
  need:s=>seasonKey()==="flood"||promiseCat("inf")},
 {id:"youth-wage",cat:"eco",port:"fin",cost:27,up:3,cap:4,fx:{e:.5,a:.4,u:-.2},
  title:["A first wage in the home district","Gaji pertama di daerah sendiri"],
  desc:["Workshops and a wage top-up keep school leavers in the district for a first year of paid work. Employers who keep the place past a year are named.","Bengkel dan tokok gaji mengekalkan lepasan sekolah di daerah untuk tahun pertama kerja bergaji. Majikan yang mengekalkan tempat itu selepas setahun dinamakan."],
  risks:["A top-up that ends without a real job leaves the same queue.","Tokok yang tamat tanpa kerja sebenar meninggalkan barisan yang sama."],
  need:s=>s.lv.unrest>34||s.lv.economy<60},
 {id:"clean-river",cat:"env",port:"land",cost:21,up:2,cap:4,fx:{a:.4,m:.1,e:-.1},
  title:["River watch the village can read","Pemerhati sungai yang kampung boleh baca"],
  desc:["Simple river readings are posted at the jetty each week. A mill or a camp that fails the reading is named, and the clean-up date is set.","Bacaan sungai yang mudah ditampal di jeti setiap minggu. Kilang atau kem yang gagal bacaan dinamakan, dan tarikh pembersihan ditetapkan."],
  risks:["Industry will call the readings a cost on jobs.","Industri akan menyebut bacaan itu sebagai kos kepada pekerjaan."],
  need:s=>s.lv.approval<70},
 {id:"house-time",cat:"gov",port:"fin",cost:8,up:1,cap:3,fx:{a:.3,u:-.2},
  title:["Question time that finishes the list","Waktu pertanyaan yang menghabiskan senarai"],
  desc:["The Speaker's list is published before the sitting, and unanswered questions are printed with the reason. Members can see what the government left on the table.","Senarai Speaker diterbitkan sebelum persidangan, dan soalan yang tidak dijawab dicetak bersama sebabnya. Ahli boleh melihat apa yang kerajaan tinggalkan di meja."],
  risks:["A thin answer can embarrass the bench that asked for the rule.","Jawapan yang nipis boleh memalukan bangku yang meminta peraturan itu."],
  need:s=>govShare()<0.62||loyalty()<64}
];

function seasonKey(){const w=(S.game&&S.game.wk)||0;if(w>=11&&w<=14)return "flood";if(w>=21&&w<=24)return "gawai";return "open"}
function govShare(){const n=S.seats.length||1;return S.seats.filter(s=>P(s.party)&&P(s.party).coal==="gov").length/n}
function maOpen(){const ma=(S.game&&S.game.ma)||{};return Object.keys(ma).filter(k=>ma[k]&&ma[k].state!=="yes"&&ma[k].state!=="granted").length}
function promiseCat(cat){return ((S.game&&S.game.promises)||[]).some(p=>!p.kept&&p.cat===cat)}
function leaderName(){const p=playerParty();return (p&&p.leader)||B("The party leader","Pemimpin parti")}
function decreeBag(){const g=S.game;g.decrees=g.decrees||[];g.decJournal=g.decJournal||[];return g.decrees}
function decreeById(id){return decreeBag().find(d=>d.id===id)}
function decreeText(pair){return pair?pair[L()?1:0]:""}
function decreeCopy(d){
 const t=DEC_TEMPLATES.find(x=>x.id===d.tid);
 if(!t||d.legacy)return {title:d.title||"",desc:d.desc||"",risk:(d.risks&&d.risks[0])||""};
 return {title:decreeText(t.title),desc:decreeText(t.desc),risk:decreeText(t.risks)};
}
function openDecrees(){return decreeBag().filter(d=>!d.legacy&&(d.status==="open"||d.status==="signed"))}
function decreeNote(en,ms){const g=S.game;g.decJournal=g.decJournal||[];g.decJournal.push({wk:g.wk||0,en,ms});if(g.decJournal.length>40)g.decJournal.shift();addFeed(en,ms)}

function decreeWeight(t){
 const l=S.lv,me=playerParty()||{},ideo=((me.ideo||"")+" "+(me.slogan||"")).toLowerCase();
 let w=2;
 if(t.need&&t.need(S))w+=3;else w-=1;
 if(t.cat==="hlt"&&l.approval<60)w+=2;
 if(t.cat==="sec"&&l.unrest>42)w+=3;
 if((t.cat==="eco"||t.cat==="wel")&&l.economy<58)w+=2;
 if(t.cat==="aut"&&(l.autonomy<58||maOpen()))w+=2;
 if(t.cat==="env"&&seasonKey()==="flood")w+=2;
 if(t.cat==="tour"&&seasonKey()==="gawai")w+=3;
 if(promiseCat(t.cat))w+=2;
 if(l.money<t.cost*2)w-=1;
 if(govShare()<0.55&&t.cat==="gov")w+=2;
 if(ideo&&(ideo.indexOf(t.cat)>=0||(t.cat==="land"&&/adat|dayak|native|tanah/.test(ideo))||(t.cat==="edu"&&/school|sekolah|pelajar/.test(ideo))))w+=2;
 const feed=((S.game.feed||[]).slice(-4).map(x=>x.en).join(" ")).toLowerCase();
 if(feed&&t.title[0].toLowerCase().split(" ").some(word=>word.length>4&&feed.indexOf(word)>=0))w+=1;
 return w;
}
function issueDecree(t){
 const title=decreeText(t.title),desc=decreeText(t.desc);
 if(!title||!desc)return null;
 const wk=S.game.wk||0,opp=playerBloc()==="opp";
 const d={id:uid(),tid:t.id,title,desc,cat:t.cat,port:t.port,cost:t.cost,upkeep:t.up,up:t.up,cap:t.cap,fx:Object.assign({},t.fx),risks:[decreeText(t.risks)],issuedWeek:wk,expiresWeek:wk+DEC_LIFE,status:"open",signedWeek:null,signature:"",votes:null,kind:opp?"motion":"decree",pressure:0,second:"",shadow:0,legacy:0};
 decreeBag().push(d);
 return d;
}
function fillDecrees(){
 const open=decreeBag().filter(d=>!d.legacy&&d.status==="open");
 if(open.length>=3)return;
 const taken=new Set(decreeBag().filter(d=>!d.legacy&&(d.status==="open"||d.status==="signed"||d.status==="voting")).map(d=>d.tid));
 const ranked=DEC_TEMPLATES.filter(t=>!taken.has(t.id)).map(t=>({t,w:decreeWeight(t)+Math.random()})).sort((a,b)=>b.w-a.w);
 const room=Math.min(8-decreeBag().filter(d=>!d.legacy&&(d.status==="open"||d.status==="signed")).length,Math.max(0,3-open.length)+2);
 for(let i=0;i<ranked.length&&decreeBag().filter(d=>!d.legacy&&d.status==="open").length<3&&i<room+3;i++){
  if(decreeBag().filter(d=>!d.legacy&&(d.status==="open"||d.status==="signed")).length>=8)break;
  issueDecree(ranked[i].t);
 }
}
function expireDecrees(){
 const wk=S.game.wk||0;
 decreeBag().forEach(d=>{
  if(d.legacy||d.status!=="open")return;
  if(wk>=d.expiresWeek){
   d.status="expired";
   decreeNote("The unsigned "+(d.kind==="motion"?"motion":"decree")+" expired: "+decreeCopy(d).title+".",(d.kind==="motion"?"Usul":"Dekri")+" yang tidak ditandatangani tamat: "+decreeCopy(d).title+".");
  }
 });
}
function migratePolicies(){
 (S.policies||[]).forEach(p=>{
  polNorm(p);
  if(decreeBag().some(d=>d.legacyId===p.id))return;
  const st=String(p.status);
  decreeBag().push({id:"leg_"+p.id,legacyId:p.id,legacy:1,title:p.title||"",desc:p.desc||p.title||"",cat:p.cat||"gov",port:(PC[p.cat]&&PC[p.cat].port)||"fin",cost:p.cost||0,upkeep:p.up||0,up:p.up||0,fx:p.fx||{},risks:[],issuedWeek:p.passed||0,expiresWeek:null,status:st==="2"?"passed":st==="3"?"expired":st==="1"?"passed":"open",signedWeek:p.passed||null,signature:"",votes:null,kind:"legacy",pressure:0});
 });
}
function decreeEnsure(){
 if(!S||!S.game||document.body.classList.contains("pre"))return;
 decreeBag();
 migratePolicies();
 expireDecrees();
 fillDecrees();
}

function sigRand(seed){let s=seed>>>0;return function(){s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}}
function signatureSVG(name,animate){
 const label=(name||"Leader").trim()||"Leader";
 const rnd=sigRand(hsh2(label.toLowerCase()));
 const y0=58+rnd()*8;
 let d="M "+(18+rnd()*10).toFixed(1)+" "+y0.toFixed(1);
 let x=28;
 const strokes=5+Math.floor(rnd()*3);
 for(let i=0;i<strokes;i++){
  const nx=x+22+rnd()*28, ny=28+rnd()*46, c1x=x+8+rnd()*16, c1y=18+rnd()*58, c2x=nx-10-rnd()*12, c2y=16+rnd()*60;
  d+=" C "+c1x.toFixed(1)+" "+c1y.toFixed(1)+", "+c2x.toFixed(1)+" "+c2y.toFixed(1)+", "+nx.toFixed(1)+" "+ny.toFixed(1);
  x=nx;
 }
 const fx=40+rnd()*30, fy=78+rnd()*8;
 const flourish="M "+fx.toFixed(1)+" "+(fy-10).toFixed(1)+" C "+(fx+40).toFixed(1)+" "+(fy+16).toFixed(1)+", "+(fx+90).toFixed(1)+" "+(fy-18).toFixed(1)+", "+(Math.min(250,x+20)).toFixed(1)+" "+fy.toFixed(1);
 const draw=animate?" draw":"";
 return `<svg viewBox="0 0 280 100" role="img" aria-label="${esc(B("Signature of ","Tandatangan "))}${esc(label)}"><path class="sigpath${draw}" pathLength="1" d="${d}"/><path class="sigflourish${draw}" pathLength="1" d="${flourish}"/></svg><p class="signame">${esc(label)}</p>`;
}
function motionOK(){return !(document.body.classList.contains("nomotion")||matchMedia("(prefers-reduced-motion: reduce)").matches)}

function decreeCard(d){
 const pc=PC[d.cat]||PC.gov, copy=decreeCopy(d), left=Math.max(0,(d.expiresWeek||0)-(S.game.wk||0)), late=d.status==="open"&&left<=1;
 const port=PORT[d.port]?PORT[d.port][L()]:d.port;
 return `<article class="deccard"><h3>${pc.ic} ${esc(copy.title)}</h3><div class="decmeta"><span class="badge">${pc.n[L()]}</span><span class="badge">${B("Portfolio","Portfolio")} · ${esc(port)}</span><span class="badge">${d.kind==="motion"?B("Private motion","Usul persendirian"):B("Decree","Dekri")}</span></div><p class="mu">${esc(copy.desc)}</p><div>${fxChips(d.fx)}</div><p class="mu">RM${d.cost}m · RM${d.upkeep}m/${B("mo","bln")} · ${esc(copy.risk)}</p><p class="deccount${late?" late":""}">${B("Issued week","Dikeluarkan minggu")} ${(d.issuedWeek||0)+1} · ${d.status==="open"?left+" "+B("weeks left","minggu lagi"):d.status==="signed"?B("Signed, waiting for the division","Ditandatangani, menunggu pembahagian"):d.status}</p><button type="button" class="btn p" data-dec="open" data-id="${esc(d.id)}">${B("Open the sheet","Buka helaian")}</button></article>`;
}
function legacyCard(d){
 const p=S.policies.find(x=>x.id===d.legacyId), st=p?String(p.status):"3";
 return `<div class="item"><b>${esc(d.title)}</b><br><span class="badge">${B("Carried forward","Dibawa ke hadapan")}</span> <span class="mu">${st==="2"?B("In force","Berkuat kuasa"):st==="1"?B("Being implemented","Sedang dilaksana"):st==="0"?B("Earlier draft, read only","Draf lama, baca sahaja"):B("Archived","Diarkib")}</span><p class="mu">${esc((d.desc||"").slice(0,140))}</p>${st==="2"?`<button type="button" class="btn" data-prev="${esc(d.legacyId)}">${B("Review","Semak")}</button>`:""}</div>`;
}
function decreeDesk(){
 decreeEnsure();
 if(window.__dvote&&window.__dvote.active)return decreeVoteView();
 const opp=playerBloc()==="opp";
 const live=decreeBag().filter(d=>!d.legacy&&(d.status==="open"||d.status==="signed"));
 const signed=live.filter(d=>d.status==="signed");
 const closed=decreeBag().filter(d=>!d.legacy&&(d.status==="passed"||d.status==="failed"||d.status==="expired")).slice(-6).reverse();
 const legacy=decreeBag().filter(d=>d.legacy);
 return `<h2>${opp?B("Private motions","Usul persendirian"):B("Decrees","Dekri")}</h2>
 <div class="card sp"><h3>${opp?B("The opposition desk","Meja pembangkang"):B("The decree desk","Meja dekri")}</h3>
 <p>${opp?B("These are alternative proposals. Publish a shadow decree to build pressure, ask another party to second the motion, then take it to the house. A motion does not spend the state treasury.","Ini cadangan alternatif. Terbitkan dekri bayangan untuk membina tekanan, minta parti lain menyokong usul, kemudian bawa ke dewan. Usul tidak membelanjakan perbendaharaan negeri."):B("The cabinet issues a short list from the state of the week. Sign a decree, then the house divides. An unsigned decree expires after five weeks.","Kabinet mengeluarkan senarai pendek daripada keadaan minggu itu. Tandatangani dekri, kemudian dewan berpecah. Dekri yang tidak ditandatangani tamat selepas lima minggu.")}</p>
 <p class="mu">${B("Open papers","Kertas terbuka")}: <b>${live.length}</b> · ${B("Leader","Pemimpin")}: <b>${esc(leaderName())}</b></p>
 ${signed.length?`<div class="row"><button type="button" class="btn p" data-dec="vote">${B("Call the division","Panggil pembahagian")} (${signed.length})</button></div>`:""}</div>
 <div class="decgrid">${live.map(decreeCard).join("")||`<p class="mu">${B("No open decree is on the desk.","Tiada dekri terbuka di meja.")}</p>`}</div>
 ${closed.length?`<div class="card declegacy"><h3>${B("Recently closed","Baru ditutup")}</h3>${closed.map(d=>`<div class="item"><b>${esc(d.title)}</b> · ${esc(d.status)}</div>`).join("")}</div>`:""}
 <div class="card declegacy"><h3>${B("Carried forward from earlier papers","Dibawa dari kertas terdahulu")}</h3>${legacy.map(legacyCard).join("")||`<p class="mu">${B("No earlier policy is on this save.","Tiada polisi terdahulu pada simpanan ini.")}</p>`}</div>`;
}
function openDecreeSheet(id){
 const d=decreeById(id);if(!d||d.legacy)return;
 if(!d.title||!d.desc){toast(B("This paper has no title or description, so it cannot be issued.","Kertas ini tiada tajuk atau penerangan, jadi ia tidak boleh dikeluarkan."));return}
 const opp=playerBloc()==="opp", copy=decreeCopy(d), left=Math.max(0,d.expiresWeek-(S.game.wk||0)), pc=PC[d.cat]||PC.gov;
 const port=PORT[d.port]?PORT[d.port][L()]:d.port;
 const o=$("#modal");o.hidden=false;
 const signed=d.status==="signed";
 o.innerHTML=`<div class="dlg wide decree-sheet" role="dialog" aria-modal="true"><p class="mu">${pc.ic} ${pc.n[L()]} · ${B("Portfolio","Portfolio")} ${esc(port)}</p><h3>${esc(copy.title)}</h3>
 <p>${esc(copy.desc)}</p><p>${B("Effects","Kesan")}: ${fxChips(d.fx)}</p><p>${B("Risk","Risiko")}: ${esc(copy.risk||"—")}</p>
 <p>${B("Cost","Kos")}: RM${d.cost}m · ${B("Upkeep","Penyelenggaraan")}: RM${d.upkeep}m/${B("mo","bln")} · ${d.cap||0} ★</p>
 <p class="deccount">${B("Issued week","Dikeluarkan minggu")} ${d.issuedWeek+1} · ${left} ${B("weeks left","minggu lagi")}${d.status==="expired"?" · "+B("Expired","Tamat"):""}</p>
 ${opp?oppTools(d):""}
 <div class="sigpad" data-dec="sign" data-id="${esc(d.id)}" role="button" tabindex="0">${signed&&d.signature?d.signature:signatureSVG(leaderName(),false)}</div>
 <p class="mu">${signed?B("Signed. Call the division from the desk.","Ditandatangani. Panggil pembahagian dari meja."):B("Tap the signature to sign. The mark follows the leader's name.","Ketik tandatangan untuk menandatangani. Tanda itu mengikut nama pemimpin.")}</p>
 <div class="row"><button type="button" class="btn" id="mc2">${t("close")}</button></div></div>`;
}
function oppTools(d){
 const parties=S.parties.filter(p=>playerParty()&&p.id!==playerParty().id);
 return `<div class="card"><h3>${B("Pressure","Tekanan")}</h3><div class="decpress"><i style="width:${Math.min(100,d.pressure||0)}%"></i></div><p class="mu">${d.pressure||0}/100${d.second?" · "+B("Seconded by","Disokong oleh")+" "+esc((P(d.second)||{}).abbr||d.second):""}</p>
 <div class="row"><button type="button" class="btn" data-dec="shadow" data-id="${esc(d.id)}">${d.shadow?B("Shadow decree published","Dekri bayangan diterbitkan"):B("Publish the shadow decree","Terbitkan dekri bayangan")}</button></div>
 <div class="row">${parties.map(p=>`<button type="button" class="btn" data-dec="second" data-id="${esc(d.id)}" data-party="${esc(p.id)}">${B("Ask","Minta")} ${esc(p.abbr)}</button>`).join("")}</div></div>`;
}
function signDecree(id){
 const d=decreeById(id);if(!d||d.legacy)return;
 if(d.status!=="open"){toast(B("This paper is no longer open.","Kertas ini tidak lagi terbuka."));return}
 if(!d.title||!d.desc){toast(B("A decree without a title or description cannot be signed.","Dekri tanpa tajuk atau penerangan tidak boleh ditandatangani."));return}
 if((S.game.wk||0)>=d.expiresWeek){d.status="expired";toast(B("This decree has expired.","Dekri ini telah tamat."));closeM();render();return}
 const pad=document.querySelector(".sigpad");
 if(pad)pad.innerHTML=signatureSVG(leaderName(),motionOK());
 d.signature=signatureSVG(leaderName(),false);
 d.status="signed";
 d.signedWeek=S.game.wk||0;
 decreeNote((d.kind==="motion"?"Private motion signed: ":"Decree signed: ")+decreeCopy(d).title+".",(d.kind==="motion"?"Usul persendirian ditandatangani: ":"Dekri ditandatangani: ")+decreeCopy(d).title+".");
 toast(B("Signed","Ditandatangani"));
 setTimeout(()=>{closeM();render()},motionOK()?900:0);
}
function publishShadow(id){
 const d=decreeById(id);if(!d||d.kind!=="motion"||d.shadow)return;
 d.shadow=1;d.pressure=Math.min(100,(d.pressure||0)+18);
 S.opp.str=Math.max(10,Math.min(95,S.opp.str+2));
 decreeNote("Shadow decree published: "+d.title+". The benches have a text to argue with.","Dekri bayangan diterbitkan: "+d.title+". Bangku ada teks untuk dihujahkan.");
 openDecreeSheet(id);
}
function secondMotion(id,pid){
 const d=decreeById(id),p=P(pid);if(!d||d.kind!=="motion"||!p)return;
 if(S.res.cap<2){toast(B("Not enough political capital (need 2 ★)","Modal politik tak cukup (perlu 2 ★)"));return}
 S.res.cap-=2;
 d.second=pid;
 d.pressure=Math.min(100,(d.pressure||0)+(p.coal==="gov"?28:16));
 decreeNote(p.abbr+" was asked to second "+d.title+".",p.abbr+" diminta menyokong "+d.title+".");
 openDecreeSheet(id);
}

function decreeSeatVote(i,d,mode){
 let v=seatVote(i,billStars(d.cat),mode);
 if(playerBloc()!=="opp")return v;
 const s=S.seats[i],party=P(s.party);if(!party)return v;
 const pressure=d.pressure||0;
 if(d.second&&party.id===d.second)return "aye";
 if(party.coal==="gov"&&pressure>=40&&v==="no"&&(i+pressure)%5===0)return "abs";
 if(party.coal==="gov"&&pressure>=70&&v!=="aye"&&(i%7===0))return "aye";
 return v;
}
function decreeBallot(d,mode){
 const votes=S.seats.map((s,i)=>({i,v:decreeSeatVote(i,d,mode),party:s.party,gov:!!(P(s.party)&&P(s.party).coal==="gov")}));
 const aye=votes.filter(x=>x.v==="aye").length,no=votes.filter(x=>x.v==="no").length,abs=votes.filter(x=>x.v==="abs").length;
 const govAye=votes.filter(x=>x.gov&&x.v==="aye").length,oppAye=votes.filter(x=>!x.gov&&x.v==="aye").length;
 return {votes,aye,no,abs,govAye,oppAye,pass:aye>no,need:maj()};
}
function applyDecreePass(d,ballot){
 d.status="passed";d.votes={aye:ballot.aye,no:ballot.no,abs:ballot.abs};
 if(playerBloc()==="gov"){
  S.lv.money-=d.cost||0;
  const p=polNorm({id:uid(),title:decreeCopy(d).title,cat:d.cat,desc:decreeCopy(d).desc,status:"2",lv:"m",fx:d.fx,cost:d.cost,up:d.upkeep,wk:6,cap:d.cap||3,area:(PC[d.cat]&&PC[d.cat].area)||[1,1,1],tags:[d.cat],age:0,passed:S.game.wk});
  S.policies.push(p);d.legacyId=p.id;
  decreeNote("The house passed "+decreeCopy(d).title+". It is in force.","Dewan meluluskan "+decreeCopy(d).title+". Ia berkuat kuasa.");
 }else{
  const p=polNorm({id:uid(),title:decreeCopy(d).title,cat:d.cat,desc:decreeCopy(d).desc,status:"2",lv:"s",fx:scaleFx(d.fx,.55),cost:0,up:Math.max(1,Math.round((d.upkeep||2)*.5)),wk:6,cap:2,area:(PC[d.cat]&&PC[d.cat].area)||[1,1,1],tags:[d.cat],age:0,passed:S.game.wk});
  S.policies.push(p);d.legacyId=p.id;
  S.opp.str=Math.max(10,Math.min(95,S.opp.str+3));
  decreeNote("The house carried the private motion "+decreeCopy(d).title+". A narrower form of it is now in force.","Dewan meluluskan usul persendirian "+decreeCopy(d).title+". Bentuk yang lebih sempit kini berkuat kuasa.");
 }
}
function scaleFx(fx,k){const o={};Object.keys(fx||{}).forEach(a=>o[a]=+((fx[a]||0)*k).toFixed(2));return o}
function applyDecreeFail(d,ballot){
 d.status="failed";d.votes={aye:ballot.aye,no:ballot.no,abs:ballot.abs};
 if(playerBloc()==="gov"){
  S.lv.approval=clamp(S.lv.approval-1);S.lv.unrest=clamp(S.lv.unrest+1);
  decreeNote("The house rejected "+decreeCopy(d).title+". Approval slips.","Dewan menolak "+decreeCopy(d).title+". Sokongan merosot.");
 }else if((d.pressure||0)>=40){
  S.opp.str=Math.max(10,Math.min(95,S.opp.str+2));
  decreeNote("The private motion "+decreeCopy(d).title+" fell, but the argument stayed in the chamber.","Usul persendirian "+decreeCopy(d).title+" jatuh, tetapi hujahnya kekal di dewan.");
 }else{
  S.opp.str=Math.max(10,S.opp.str-1);
  decreeNote("The private motion "+decreeCopy(d).title+" fell without enough support.","Usul persendirian "+decreeCopy(d).title+" jatuh tanpa sokongan yang cukup.");
 }
}
function startDecreeVote(){
 const signed=decreeBag().filter(d=>!d.legacy&&d.status==="signed");
 if(!signed.length){toast(B("Sign a decree first.","Tandatangani dekri dahulu."));return}
 if(playerBloc()==="gov"){
  const sum=signed.reduce((a,d)=>a+(d.cost||0),0);
  if(S.lv.money<sum){toast(B("Not enough funds (need RM","Dana tak cukup (perlu RM")+sum+"m)");return}
 }
 const cap=signed.reduce((a,d)=>a+(d.cap||3),0);
 if(S.res.cap<cap){toast(B("Not enough political capital (need ","Modal politik tak cukup (perlu ")+cap+" ★)");return}
 S.res.cap-=cap;
 signed.forEach(d=>{d.status="voting"});
 window.__dvote={active:1,ids:signed.map(d=>d.id),at:0,results:[],painting:0,doneOne:0};
 cur="dash";dview="policies";render();
}
function decreeVoteView(){
 const v=window.__dvote,d=decreeById(v.ids[v.at]);
 if(!d)return `<p>${B("The division list is empty.","Senarai pembahagian kosong.")}</p>`;
 const pos=hemiPos(S.seats.length),ord=elOrder();
 const dots=ord.map((o,k)=>`<circle class="dvseat" data-i="${o.i}" cx="${pos[k].x.toFixed(1)}" cy="${pos[k].y.toFixed(1)}" r="${S.seats.length>90?8:11}" fill="#c3c9d4"/>`).join("");
 return `<div class="decvote card"><p class="mu">${B("Division","Pembahagian")} ${v.at+1} / ${v.ids.length}</p><h3>${esc(decreeCopy(d).title)}</h3>
 <svg class="ch elh" id="decreeHemi" viewBox="0 -25 600 345" role="img" aria-label="${B("Decree division","Pembahagian dekri")}">${dots}<text x="300" y="300" text-anchor="middle" font-size="14" fill="#1b2433">${B("Majority","Majoriti")} ${maj()}</text></svg>
 <div class="tally"><div><b id="dvAye">0</b><span>${B("Ayes","Setuju")}</span></div><div><b id="dvNo">0</b><span>${B("Noes","Tidak")}</span></div><div><b id="dvAbs">0</b><span>${B("Abstain","Berkecuali")}</span></div><div><b id="dvNeed">${maj()}</b><span>${B("Majority","Majoriti")}</span></div></div>
 <p class="mu" id="dvSide">${B("Government ayes","Setuju kerajaan")} 0 · ${B("Opposition ayes","Setuju pembangkang")} 0</p>
 <div class="row"><button type="button" class="btn" data-dec="skip">${B("Skip to result","Langkau ke keputusan")}</button></div>
 <div id="dvResult"></div></div>`;
}
function paintDecreeSeat(i,partyId){
 const el=document.querySelector('#decreeHemi [data-i="'+i+'"]');if(!el)return;
 const p=P(partyId),col=p?(typeof uiColor==="function"?uiColor(p.color):p.color):"#ccc";
 el.setAttribute("fill",col);
}
function finishDecreeOne(skip){
 const v=window.__dvote;if(!v||v.doneOne)return;
 const d=decreeById(v.ids[v.at]);if(!d)return;
 const ballot=v.ballot||decreeBallot(d,"free");
 ballot.votes.forEach(x=>paintDecreeSeat(x.i,x.party));
 const set=(id,n)=>{const el=document.getElementById(id);if(el)el.textContent=n};
 set("dvAye",ballot.aye);set("dvNo",ballot.no);set("dvAbs",ballot.abs);
 const side=document.getElementById("dvSide");if(side)side.textContent=B("Government ayes","Setuju kerajaan")+" "+ballot.govAye+" · "+B("Opposition ayes","Setuju pembangkang")+" "+ballot.oppAye;
 if(ballot.pass)applyDecreePass(d,ballot);else applyDecreeFail(d,ballot);
 v.results.push({title:decreeCopy(d).title,pass:ballot.pass,aye:ballot.aye,no:ballot.no,abs:ballot.abs});
 v.doneOne=1;v.painting=0;
 const box=document.getElementById("dvResult");
 if(box)box.innerHTML=`<p><b>${ballot.pass?B("Carried","Diluluskan"):B("Not carried","Tidak diluluskan")}</b> · ${ballot.aye}–${ballot.no}–${ballot.abs}</p><div class="row"><button type="button" class="btn p" data-dec="next">${v.at+1<v.ids.length?B("Next decree","Dekri berikut"):B("Division summary","Ringkasan pembahagian")}</button></div>`;
 if(skip)return;
}
function runDecreeReveal(){
 const v=window.__dvote;if(!v||!v.active||v.painting||v.doneOne)return;
 const d=decreeById(v.ids[v.at]);if(!d||!document.getElementById("decreeHemi"))return;
 v.ballot=decreeBallot(d,"free");v.painting=1;
 if(!motionOK()){finishDecreeOne(true);return}
 let k=0,aye=0,no=0,abs=0,govAye=0,oppAye=0;
 const step=()=>{
  if(!window.__dvote||window.__dvote!==v||v.doneOne)return;
  if(k>=v.ballot.votes.length){finishDecreeOne(false);return}
  const x=v.ballot.votes[elOrder()[k].i]||v.ballot.votes[k];
  const seat=v.ballot.votes.find(z=>z.i===elOrder()[k].i);
  paintDecreeSeat(seat.i,seat.party);
  if(seat.v==="aye"){aye++;if(seat.gov)govAye++;else oppAye++}else if(seat.v==="no")no++;else abs++;
  const set=(id,n)=>{const el=document.getElementById(id);if(el)el.textContent=n};
  set("dvAye",aye);set("dvNo",no);set("dvAbs",abs);
  const side=document.getElementById("dvSide");if(side)side.textContent=B("Government ayes","Setuju kerajaan")+" "+govAye+" · "+B("Opposition ayes","Setuju pembangkang")+" "+oppAye;
  k++;
  v.timer=setTimeout(step,S.seats.length>90?18:28);
 };
 step();
}
function nextDecreeVote(){
 const v=window.__dvote;if(!v)return;
 if(v.timer)clearTimeout(v.timer);
 if(v.at+1<v.ids.length){v.at++;v.doneOne=0;v.painting=0;v.ballot=null;render();return}
 const rows=v.results.map(r=>`<div class="item"><b>${esc(r.title)}</b> · ${r.pass?B("Carried","Diluluskan"):B("Not carried","Tidak diluluskan")} · ${r.aye}–${r.no}</div>`).join("");
 window.__dvote=null;
 const o=$("#modal");o.hidden=false;
 o.innerHTML=`<div class="dlg wide" role="dialog"><h3>${B("Division summary","Ringkasan pembahagian")}</h3>${rows}<div class="row"><button type="button" class="btn p" id="ok">${t("close")}</button></div></div>`;
 render();
}

V.policies=function(){return decreeDesk()};
(function(){
 const laws0=lawsCard;
 lawsCard=function(){
  const act=S.policies.filter(p=>String(p.status)==="2"),imp=S.policies.filter(p=>String(p.status)==="1"),r=polFx();
  return `<div class="card sp" data-go="policies" style="cursor:pointer"><h3>§ ${B("Decrees in force","Dekri berkuat kuasa")}</h3><div class="row" style="margin:0"><span><b>${act.length}</b> ${B("in force","berkuat kuasa")}</span><span><b>${imp.length}</b> ${B("being built","sedang dibina")}</span><span>RM<b>${polUpkeep()}</b>m/${B("mo upkeep","bln penyelenggaraan")}</span></div><div style="margin-top:8px">${act.length?fxChips(r.out):`<span class="mu">${B("Sign a decree at the decree desk.","Tandatangani dekri di meja dekri.")}</span>`}</div></div>`;
 };
 const journal0=V.journal;
 V.journal=function(){
  const extra=(S.game.decJournal||[]).slice().reverse().map(x=>`<div class="item"><span class="mu">${B("Week","Minggu")} ${(x.wk||0)+1}</span><br>${esc(L()?x.ms:x.en)}</div>`).join("");
  return journal0()+`<div class="card"><h3>${B("Decree record","Rekod dekri")}</h3>${extra||`<p class="mu">${B("No decree has closed yet.","Belum ada dekri yang ditutup.")}</p>`}</div>`;
 };
 const lab0=labModal;
 labModal=function(){toast(B("The Policy Lab is closed. Use the decree desk.","Makmal Polisi ditutup. Guna meja dekri."));dview="policies";cur="dash";render()};
 const hold0=weekHolds;
 weekHolds=function(){if(window.__dvote&&window.__dvote.active)return B("A decree division is still open. Finish it, then end the week.","Pembahagian dekri masih terbuka. Habiskannya, kemudian tamatkan minggu.");return hold0()};
 const end0=endWeek;
 endWeek=function(){end0();if(S&&S.game&&!S.game.over){decreeEnsure();save()}};
 const render0=render;
 render=function(){if(S&&S.game&&!document.body.classList.contains("pre"))decreeEnsure();const out=render0();if(window.__dvote&&window.__dvote.active)setTimeout(runDecreeReveal,30);return out};
})();

document.addEventListener("click",e=>{
 const el=e.target.closest("[data-dec]");if(!el)return;
 const act=el.dataset.dec,id=el.dataset.id;
 if(act==="open")openDecreeSheet(id);
 else if(act==="sign")signDecree(id);
 else if(act==="shadow")publishShadow(id);
 else if(act==="second")secondMotion(id,el.dataset.party);
 else if(act==="vote")startDecreeVote();
 else if(act==="skip"){const v=window.__dvote;if(v&&v.timer)clearTimeout(v.timer);finishDecreeOne(true)}
 else if(act==="next")nextDecreeVote();
});
document.addEventListener("keydown",e=>{
 if(e.key!=="Enter"&&e.key!==" ")return;
 const el=e.target.closest&&e.target.closest("[data-dec=sign]");
 if(!el)return;
 e.preventDefault();signDecree(el.dataset.id);
});
