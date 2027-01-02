const $=s=>document.querySelector(s);
const initialQuestions=[
{id:"pk001",topic:"Bilangan",level:"Dasar",prompt:"Jika 3x + 5 = 20, nilai x adalah ....",options:["3","4","5","6","7"],answer:"C",explanation:"3x + 5 = 20, sehingga 3x = 15 dan x = 5."},
{id:"pk002",topic:"Aljabar",level:"Menengah",prompt:"Jika a + b = 12 dan ab = 32, nilai a² + b² adalah ....",options:["64","72","80","96","112"],answer:"C",explanation:"a²+b²=(a+b)²−2ab=144−64=80."},
{id:"pk003",topic:"Perbandingan",level:"Dasar",prompt:"Perbandingan banyak buku Ani dan Budi adalah 3:5. Jika jumlahnya 40 buku, banyak buku Budi adalah ....",options:["15","20","24","25","30"],answer:"D",explanation:"Total bagian 8. Satu bagian 40/8=5, jadi Budi memiliki 5×5=25 buku."},
{id:"pk004",topic:"Aritmetika Sosial",level:"Menengah",prompt:"Sebuah barang berharga Rp200.000 mendapat diskon 15%. Harga setelah diskon adalah ....",options:["Rp160.000","Rp165.000","Rp170.000","Rp175.000","Rp180.000"],answer:"C",explanation:"Diskon 15% × 200.000 = 30.000. Harga akhir Rp170.000."},
{id:"pk005",topic:"Geometri",level:"Dasar",prompt:"Luas persegi panjang dengan panjang 12 cm dan lebar 7 cm adalah ....",options:["19 cm²","38 cm²","72 cm²","84 cm²","96 cm²"],answer:"D",explanation:"Luas = panjang × lebar = 12 × 7 = 84 cm²."},
{id:"pk006",topic:"Statistika dan Peluang",level:"Menengah",prompt:"Rata-rata lima bilangan adalah 8. Jika empat bilangan berjumlah 29, bilangan kelima adalah ....",options:["7","8","9","10","11"],answer:"E",explanation:"Jumlah lima bilangan = 5×8=40. Bilangan kelima = 40−29=11, sehingga jawabannya E."}
];
let questions=[...initialQuestions],answers=[],flags=[],index=0,seconds=1800,clock=null,mode="simulation";
const topics=["Bilangan","Aljabar","Perbandingan","Aritmetika Sosial","Geometri","Statistika dan Peluang","Fungsi","Lainnya"];
function escapeHtml(s){return String(s).replace(/[&<>\"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'\"':"&quot;","'":"&#39;"}[c]));}

// Format pecahan dan akar secara matematis agar garis akar mencakup seluruh radikan.
function mathHTML(value){
  let s=escapeHtml(value);
  s=s.replace(/√\s*\(([^()]*)\)/g,
    (_,radicand)=>'\\(\\sqrt{'+radicand.trim()+'}\\)');
  s=s.replace(/√\s*(\d+(?:\.\d+)?)/g,
    (_,radicand)=>'\\(\\sqrt{'+radicand+'}\\)');
  s=s.replace(/\(([^()]+)\)\s*\/\s*\(([^()]+)\)/g,
    (_,a,b)=>'\\(\\frac{'+a.trim()+'}{'+b.trim()+'}\\)');
  s=s.replace(/\((\d+)\s*\/\s*(\d+)\)/g,
    (_,a,b)=>'\\(\\frac{'+a+'}{'+b+'}\\)');
  return s;
}
let mathJaxReady=null;
function loadMathJax(){
  if(window.MathJax?.typesetPromise) return Promise.resolve();
  if(mathJaxReady) return mathJaxReady;
  window.MathJax={tex:{inlineMath:[['\\(','\\)']]},options:{skipHtmlTags:['script','noscript','style','textarea','pre','code']}};
  mathJaxReady=new Promise((resolve,reject)=>{
    const script=document.createElement("script");
    script.src="https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-chtml.js";
    script.async=true;
    script.onload=resolve;
    script.onerror=()=>reject(new Error("MathJax gagal dimuat"));
    document.head.appendChild(script);
  });
  return mathJaxReady;
}
function typesetMath(element){
  loadMathJax().then(()=>window.MathJax.typesetPromise([element])).catch(error=>console.error(error));
}
async function load(){
  try{
    const r=await fetch("./data/questions.json?version=latihan1-2027");
    if(r.ok){
      const x=await r.json();
      if(Array.isArray(x)){
        questions=x;
        localStorage.setItem("pkbery_questions_version","latihan1-v1");
        render();
        return;
      }
    }
  }catch(error){console.error("Gagal memuat bank soal:",error);}
  try{
    const x=JSON.parse(localStorage.getItem("pkbery_questions"));
    if(Array.isArray(x))questions=x;
  }catch{}
}
function persist(){localStorage.setItem("pkbery_questions",JSON.stringify(questions));render();}
function render(){
  const cards=$("#topic-grid");
  if(cards)cards.innerHTML=[1,2,3].map(n=>n===1
    ? '<article class="locked-practice-card available-practice-card" data-practice="1" tabindex="0" role="button" aria-label="Mulai Latihan 1"><span class="locked-practice-free">FREE</span><div class="locked-practice-lock" aria-hidden="true">①</div><h3>Latihan 1</h3><p>10 soal · 20 menit</p><span class="practice-start-label">MULAI LATIHAN →</span></article>'
    : `<article class="locked-practice-card premium-practice-card" aria-label="Latihan ${n}, Premium Access"><span class="locked-practice-free premium-access-label">PREMIUM ACCESS</span><div class="locked-practice-lock" aria-hidden="true">🔒</div><h3>Latihan ${n}</h3><p>Khusus anggota PKbery Premium</p></article>`).join("");
  const adminList=$("#admin-list");
  if(adminList)adminList.innerHTML=questions.map(q=>`<tr><td>${escapeHtml(q.id)}</td><td>${escapeHtml(q.topic)}</td><td>${escapeHtml(q.prompt.slice(0,70))}${q.prompt.length>70?"…":""}</td><td>${escapeHtml(q.level)}</td><td><button class="btn btn-outline" data-edit="${q.id}">Edit</button><button class="btn btn-quiet" data-delete="${q.id}">Hapus</button></td></tr>`).join("");
}
if($("#topic-grid")){
  $("#topic-grid").addEventListener("click",e=>{
    if(e.target.closest("[data-practice='1']"))openPractice(questions.filter(q=>q.set==="latihan1"));
  });
  $("#topic-grid").addEventListener("keydown",e=>{
    if((e.key==="Enter"||e.key===" ")&&e.target.closest("[data-practice='1']")){e.preventDefault();openPractice(questions.filter(q=>q.set==="latihan1"));}
  });
}
function openQuestion(q){$("#question-dialog").showModal();$("#dialog-title").textContent=q?"Edit soal":"Tambah soal";$("#q-id").value=q?.id||"";$("#q-topic").value=q?.topic||"Bilangan";$("#q-level").value=q?.level||"Dasar";$("#q-prompt").value=q?.prompt||"";["a","b","c","d","e"].forEach((k,i)=>$("#q-"+k).value=q?.options?.[i]||"");$("#q-answer").value=q?.answer||"A";$("#q-explanation").value=q?.explanation||"";$("#q-image").value=q?.image||"";}
$("#add-question")?.addEventListener("click",()=>openQuestion());
$("#question-form")?.addEventListener("submit",e=>{if(e.submitter?.id!=="save-question")return;e.preventDefault();const id=$("#q-id").value||"pk"+Date.now();const image=$("#q-image").value.trim();if(image&&!/^(https:\/\/|http:\/\/|\.\.\/|\.\/|assets\/)/i.test(image)){alert("Alamat gambar harus berupa URL http(s) atau lokasi file relatif di folder website.");return;}const q={id,topic:$("#q-topic").value,level:$("#q-level").value,prompt:$("#q-prompt").value.trim(),image,options:["a","b","c","d","e"].map(k=>$("#q-"+k).value.trim()),answer:$("#q-answer").value,explanation:$("#q-explanation").value.trim()};if(!q.prompt||q.options.some(x=>!x)){alert("Pertanyaan dan semua opsi harus diisi.");return;}const i=questions.findIndex(x=>x.id===id);if(i>=0)questions[i]=q;else questions.push(q);persist();$("#question-dialog").close();});
$("#admin-list")?.addEventListener("click",e=>{const edit=e.target.dataset.edit,del=e.target.dataset.delete;if(edit){openQuestion(questions.find(q=>q.id===edit));}if(del&&confirm("Hapus soal ini?")){questions=questions.filter(q=>q.id!==del);persist();}});
$("#export-json")?.addEventListener("click",()=>download("questions.json",JSON.stringify(questions,null,2),"application/json"));
$("#import-json")?.addEventListener("change",async e=>{const f=e.target.files[0];if(!f)return;try{const data=JSON.parse(await f.text());if(!Array.isArray(data)||data.some(q=>!q.id||!q.prompt||!Array.isArray(q.options)||q.options.length!==5||!["A","B","C","D","E"].includes(q.answer)))throw Error("Format soal tidak valid");if(confirm("Ganti seluruh bank soal dengan "+data.length+" soal dari file?")){questions=data;persist();}}catch(err){alert("Gagal mengimpor: "+err.message);}e.target.value="";});
$("#reset-data")?.addEventListener("click",()=>{if(confirm("Pulihkan bank soal awal? Perubahan lokal akan hilang.")){questions=[...initialQuestions];persist();}});
function download(name,data,type){const a=document.createElement("a"),url=URL.createObjectURL(new Blob([data],{type}));a.href=url;a.download=name;a.click();URL.revokeObjectURL(url);}
function openPractice(list){if(!list.length){alert("Belum ada soal untuk materi ini.");return;}startExam(list,20*60,"practice");}

let examWarnings=0,examActive=false;
const EXAM_VIOLATION_KEY="pkbery_exam_disqualified_v1";
const EXAM_WARNING_KEY="pkbery_exam_warning_count_v1";
const EXAM_ACTIVE_KEY="pkbery_exam_active_v1";
function showPendingExamViolation(){
  try{
    const record=localStorage.getItem(EXAM_VIOLATION_KEY);
    if(!record)return;
    localStorage.removeItem(EXAM_VIOLATION_KEY);
    JSON.parse(record);
    alert("ANDA TERKENA 3 KALI PERINGATAN\n\nSesi ujian sebelumnya dihentikan karena terdeteksi tiga kali meninggalkan layar ujian atau berpindah tab. Jawaban pada sesi tersebut tidak dihitung sebagai hasil ujian.\n\nMohon kerjakan dengan jujur dan tetap berada di halaman ujian. Dengan begitu, skor PKbery dapat mencerminkan kemampuanmu secara maksimal. Terima kasih telah menjaga integritas ujian.");
    return;
  }catch(error){console.error("Gagal membaca status pelanggaran ujian:",error);}
  if(localStorage.getItem(EXAM_ACTIVE_KEY)==="1"){
    const count=Number(localStorage.getItem(EXAM_WARNING_KEY)||0);
    alert("SESI UJIAN SEBELUMNYA TERPUTUS\n\nSistem mendeteksi halaman ujian pernah ditinggalkan atau dimuat ulang. Peringatan yang tercatat: "+count+"/3. Jika melanjutkan ujian, jumlah peringatan akan tetap diperhitungkan.\n\nTetaplah di halaman ujian dan kerjakan dengan jujur agar skor PKbery mencerminkan kemampuanmu.");
  }
}
function updateExamWarning(){
  const nav=$("#number-grid")?.parentElement;
  if(!nav)return;
  let warning=$("#exam-warning");
  if(!warning){
    warning=document.createElement("div");
    warning.id="exam-warning";
    warning.className="exam-warning";
    $("#number-grid").insertAdjacentElement("beforebegin",warning);
  }
  warning.textContent="PERINGATAN: "+examWarnings+"/3";
  warning.setAttribute("aria-live","assertive");
  warning.classList.toggle("exam-warning-danger",examWarnings>=2);
}
function disqualifyExam(){
  if(!examActive)return;
  examActive=false;
  clearInterval(clock);
  localStorage.setItem(EXAM_VIOLATION_KEY,JSON.stringify({at:new Date().toISOString(),warnings:examWarnings}));
  localStorage.removeItem(EXAM_ACTIVE_KEY);
  localStorage.removeItem(EXAM_WARNING_KEY);
  const dialog=$("#exam-dialog");
  if(dialog?.open)dialog.close();
  alert("UJIAN DIHENTIKAN\n\nKamu telah menerima 3 kali peringatan karena meninggalkan layar ujian atau berpindah tab. Sesi ini dinyatakan tidak sah. Saat membuka PKbery kembali, kamu akan menerima pemberitahuan mengenai penghentian ujian.");
}
function recordExamWarning(reason){
  if(!examActive)return;
  examWarnings=Math.min(3,examWarnings+1);
  localStorage.setItem(EXAM_WARNING_KEY,String(examWarnings));
  updateExamWarning();
  if(examWarnings>=3){disqualifyExam();return;}
  const warning=$("#exam-warning");
  if(warning)warning.textContent="PERINGATAN "+examWarnings+"/3 — "+reason+". Tetap di halaman ujian.";
}
function startExam(list,duration,kind){
  activeList=[...list];
  if(!list.length){alert("Bank soal masih kosong.");return;}
  mode=kind;answers=Array(list.length).fill(null);flags=Array(list.length).fill(false);
  index=0;seconds=duration;
  const previousExamWasInterrupted=localStorage.getItem(EXAM_ACTIVE_KEY)==="1";
  examWarnings=previousExamWasInterrupted?Math.min(3,Number(localStorage.getItem(EXAM_WARNING_KEY)||0)+1):0;
  examActive=true;
  localStorage.removeItem(EXAM_VIOLATION_KEY);
  localStorage.setItem(EXAM_ACTIVE_KEY,"1");
  localStorage.setItem(EXAM_WARNING_KEY,String(examWarnings));
  updateExamWarning();
  if(examWarnings>=3){disqualifyExam();return;}
  $("#exam-dialog").showModal();drawExam();
  clearInterval(clock);
  clock=setInterval(()=>{seconds--;$("#timer").textContent=formatTime(seconds);if(seconds<=0)finishExam(true);},1000);
}
document.addEventListener("visibilitychange",()=>{
  if(examActive&&document.visibilityState==="hidden")recordExamWarning("Terdeteksi berpindah tab atau meninggalkan halaman");
});
window.addEventListener("beforeunload",event=>{
  if(!examActive)return;
  recordExamWarning("Mencoba meninggalkan halaman ujian");
  if(examActive){event.preventDefault();event.returnValue="";}
});
document.addEventListener("keydown",event=>{
  if(!examActive)return;
  const key=event.key.toLowerCase();
  if(key==="escape"&&$("#exam-dialog")?.open){event.preventDefault();recordExamWarning("Mencoba menutup layar ujian");}
  if((event.ctrlKey||event.metaKey)&&["r","w","l"].includes(key)){event.preventDefault();recordExamWarning("Mencoba menggunakan pintasan untuk meninggalkan ujian");}
  if(event.altKey&&key==="arrowleft"){event.preventDefault();recordExamWarning("Mencoba kembali dari halaman ujian");}
});
$("#exam-dialog")?.addEventListener("cancel",event=>{
  if(examActive){event.preventDefault();recordExamWarning("Mencoba menutup layar ujian");}
});
$("#exam-dialog")?.addEventListener("click",event=>{
  if(examActive&&event.target===$("#exam-dialog"))recordExamWarning("Mencoba keluar dari layar ujian");
});
showPendingExamViolation();
function hasAnswer(a){return Array.isArray(a)?a.some(Boolean):a!==null&&a!==undefined&&String(a).trim()!=="";}
function formatTime(s){return Math.floor(Math.max(0,s)/60).toString().padStart(2,"0")+":"+Math.max(0,s%60).toString().padStart(2,"0");}
let activeList=[];
function drawExam(){
 const q=activeList[index];
 $("#exam-progress").textContent=`Soal ${index+1} dari ${activeList.length}`;
 $("#timer").textContent=formatTime(seconds);
 $("#exam-topic").textContent=q.topic;
 $("#exam-level").textContent=q.type==="text"?"ISIAN SINGKAT":q.type==="truefalse"?"BENAR / SALAH":"PILIHAN GANDA";
 $("#exam-prompt").innerHTML=mathHTML(q.prompt);
 let imageBox=$("#exam-question-image");
 if(!imageBox){imageBox=document.createElement("img");imageBox.id="exam-question-image";imageBox.className="exam-question-image";imageBox.alt="Gambar pendukung soal";$("#exam-prompt").insertAdjacentElement("afterend",imageBox);}
 if(q.image){imageBox.src=q.image;imageBox.hidden=false;imageBox.onerror=()=>{imageBox.hidden=true;};}else{imageBox.removeAttribute("src");imageBox.hidden=true;}
 const box=$("#exam-options");
 if(q.type==="text"){
   box.innerHTML=`<label class="short-answer-label" for="short-answer">Jawaban</label><input id="short-answer" class="short-answer-input" type="text" autocomplete="off" placeholder="Ketik jawabanmu di sini" value="${escapeHtml(answers[index]||"")}">`;
 }else if(q.type==="truefalse"){
   const selected=Array.isArray(answers[index])?answers[index]:[];
   box.innerHTML=`<div class="truefalse-table"><table><thead><tr><th>Pernyataan</th><th>BENAR</th><th>SALAH</th></tr></thead><tbody>${q.statements.map((s,i)=>`<tr><td>${i+1}. ${mathHTML(s)}</td><td><label class="circle-choice"><input type="radio" name="tf-${index}-${i}" value="B" ${selected[i]==="B"?"checked":""}><span></span></label></td><td><label class="circle-choice"><input type="radio" name="tf-${index}-${i}" value="S" ${selected[i]==="S"?"checked":""}><span></span></label></td></tr>`).join("")}</tbody></table></div>`;
 }else{
   box.innerHTML=(q.options||[]).map((o,i)=>`<button class="exam-option ${answers[index]===String.fromCharCode(65+i)?"selected":""}" data-answer="${String.fromCharCode(65+i)}"><strong>${String.fromCharCode(65+i)}.</strong>${mathHTML(o)}</button>`).join("");
 }
 typesetMath($("#exam-options"));
 typesetMath($("#exam-prompt"));
 $("#number-grid").innerHTML=activeList.map((q,i)=>`<button class="number-btn ${answers[i]!==null&&answers[i]!==undefined&&answers[i]!==""?"answered":""} ${flags[i]?"flagged":""} ${i===index?"current":""}" data-index="${i}">${i+1}</button>`).join("");
 $("#flag-question").textContent=flags[index]?"★ Ditandai":"☆ Tandai ragu";
 $("#prev-question").disabled=index===0;
 $("#next-question").textContent=index===activeList.length-1?"Tinjau akhir":"Selanjutnya →";
}
$("#exam-options").onclick=e=>{const a=e.target.closest("[data-answer]")?.dataset.answer;if(a){answers[index]=a;drawExam();}};
$("#exam-options").oninput=e=>{if(e.target.id==="short-answer"){answers[index]=e.target.value;$("#number-grid").querySelectorAll(".number-btn")[index]?.classList.toggle("answered",!!e.target.value.trim());}};
$("#exam-options").onchange=e=>{if(e.target.matches('input[type="radio"]')){const row=+e.target.name.split("-").pop();const values=Array.isArray(answers[index])?[...answers[index]]:[];values[row]=e.target.value;answers[index]=values;$("#number-grid").querySelectorAll(".number-btn")[index]?.classList.toggle("answered",values.some(Boolean));}};
$("#number-grid").onclick=e=>{const n=e.target.closest("[data-index]");if(n){index=+n.dataset.index;drawExam();}};
$("#prev-question").onclick=()=>{if(index>0){index--;drawExam();}};
$("#next-question").onclick=()=>{if(index<activeList.length-1){index++;drawExam();}else{const unanswered=answers.filter(x=>!hasAnswer(x)).length;if(confirm(`Masih ada ${unanswered} soal belum dijawab. Kembali ke nomor yang belum dijawab?`)){const n=answers.findIndex(x=>!x);if(n>=0){index=n;drawExam();}}else finishExam(false);}};
$("#flag-question").onclick=()=>{flags[index]=!flags[index];drawExam();};

// Panel pengelolaan soal hanya ditampilkan untuk akun admin.
async function revealAdminPanel(){
  const panel=$("#admin");
  if(!panel||!supabaseClient)return;
  try{
    const {data:{user},error}=await supabaseClient.auth.getUser();
    if(error||!user)return;
    const metadata=user.app_metadata||{};
    if(metadata.role==="admin"||metadata.is_admin===true)panel.hidden=false;
  }catch(error){console.error("Gagal memeriksa akses panel admin:",error);}
}
revealAdminPanel();
const startSimButton=$("#start-sim");
if(startSimButton){
  startSimButton.onclick=()=>{
    alert("Tiga paket Simulasi PKbery Premium masih Coming Soon!");
  };
}
$("#finish-exam").onclick=()=>{if(confirm("Akhiri simulasi sekarang?"))finishExam(false);};
async function savePracticeProgress() {
  if (!supabaseClient) {
    return "Supabase belum terhubung.";
  }

  const { data: { user }, error: authError } =
    await supabaseClient.auth.getUser();

  if (authError) throw authError;

  if (!user) {
    return "Login untuk menyimpan progres latihan.";
  }

  const progressByTopic = {};

  activeList.forEach((q, i) => {
    if (!answers[i] || q.answer == null) return;

    if (!progressByTopic[q.topic]) {
      progressByTopic[q.topic] = {
        attempted: 0,
        correct: 0
      };
    }

    progressByTopic[q.topic].attempted++;

    if (answers[i] === q.answer) {
      progressByTopic[q.topic].correct++;
    }
  });

  for (const [topic, progress] of Object.entries(progressByTopic)) {
    const { data: oldData, error: readError } =
      await supabaseClient
        .from("user_progress")
        .select("attempted, correct")
        .eq("user_id", user.id)
        .eq("topic", topic)
        .maybeSingle();

    if (readError) throw readError;

    const { error: saveError } = await supabaseClient
      .from("user_progress")
      .upsert({
        user_id: user.id,
        topic,
        attempted: (oldData?.attempted || 0) + progress.attempted,
        correct: (oldData?.correct || 0) + progress.correct,
        updated_at: new Date().toISOString()
      }, {
        onConflict: "user_id,topic"
      });

    if (saveError) throw saveError;
  }

  return "Progres latihan berhasil disimpan!";
}

async function saveSimulationResult(correct) {
  if (!supabaseClient) {
    return "Supabase belum terhubung.";
  }

  const {
    data: { user },
    error: authError
  } = await supabaseClient.auth.getUser();

  if (authError) throw authError;

  if (!user) {
    return "Login untuk menyimpan riwayat simulasi.";
  }

  const totalQuestions = activeList.length;

  const answersData = activeList.map((q, i) => ({
    question_id: q.id,
    topic: q.topic,
    selected_answer: answers[i] || null,
    correct_answer: q.answer,
    is_correct: answers[i] === q.answer
  }));

  const durationSeconds = Math.max(0, 1800 - seconds);

  const { error: saveError } = await supabaseClient
    .from("simulation_results")
    .insert({
      user_id: user.id,
      score: totalQuestions > 0
        ? Math.round((correct / totalQuestions) * 100)
        : 0,
      total_questions: totalQuestions,
      correct_answers: correct,
      duration_seconds: durationSeconds,
      answers: answersData
    });

  if (saveError) throw saveError;

  return "Hasil simulasi berhasil disimpan!";
}

async function finishExam(auto) {
  examActive=false;
  localStorage.removeItem(EXAM_ACTIVE_KEY);
  localStorage.removeItem(EXAM_WARNING_KEY);
  clearInterval(clock);
  $("#exam-dialog").close();

  let correct = 0;

  activeList.forEach((q, i) => {
    if (q.answer != null && !Array.isArray(q.answer) && answers[i] === q.answer) correct++;
  });

  let saveStatus = "";

  if (mode === "practice") {
    try {
      saveStatus = await savePracticeProgress();
    } catch (error) {
      console.error("Gagal menyimpan progres:", error);
      saveStatus = "Gagal menyimpan progres: " + error.message;
    }
  }

  if (mode === "simulation") {
    try {
      saveStatus = await saveSimulationResult(correct);
    } catch (error) {
      console.error("Gagal menyimpan simulasi:", error);
      saveStatus = "Gagal menyimpan simulasi: " + error.message;
    }
  }

  const gradedCount=activeList.filter(q=>q.answer!=null&&!Array.isArray(q.answer)).length;
  $("#result-score").textContent = gradedCount ? `${correct} / ${gradedCount}` : "Terkirim";

  $("#result-detail").textContent =
    `Terkirim ${answers.filter(hasAnswer).length} · Kunci jawaban belum tersedia untuk penilaian otomatis${auto ? " · Waktu habis" : ""}${saveStatus ? " · " + saveStatus : ""}`;

  $("#result-review").innerHTML = activeList.map((q, i) =>
    `<p><b>${i + 1}. ${mathHTML(q.prompt)}</b><br>
    Jawabanmu: ${Array.isArray(answers[i])?answers[i].map((v,j)=>v?`${j+1}. ${v==="B"?"Benar":"Salah"}`:"").filter(Boolean).join(" · "):(answers[i] || "Kosong")}<br>
    ${mathHTML(q.explanation || "Pembahasan belum tersedia.")}</p>`
  ).join("");

  $("#result-dialog").showModal();
  typesetMath($("#result-review"));
}


async function loadSimulationHistory() {
  const list = $("#history-list");

  if (!list) return;

  if (!supabaseClient) {
    list.textContent = "Supabase belum terhubung.";
    return;
  }

  list.textContent = "Memuat riwayat...";

  try {
    const {
      data: { user },
      error: authError
    } = await supabaseClient.auth.getUser();

    if (authError) throw authError;

    if (!user) {
      $("#history-total").textContent = "0";
      $("#history-average").textContent = "0";
      $("#history-best").textContent = "0";
      list.textContent = "Login untuk melihat riwayat simulasi.";
      return;
    }

    const { data, error } = await supabaseClient
      .from("simulation_results")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) throw error;

    const results = data || [];

    $("#history-total").textContent = results.length;

    $("#history-average").textContent = results.length
      ? Math.round(
          results.reduce((sum, item) => sum + Number(item.score || 0), 0)
          / results.length
        )
      : "0";

    $("#history-best").textContent = results.length
      ? Math.max(...results.map(item => Number(item.score || 0)))
      : "0";

    if (!results.length) {
      list.textContent = "Belum ada riwayat simulasi.";
      return;
    }

    list.innerHTML = results.map((item, index) => `
      <div class="history-item">
        <div>
          <strong>Simulasi ${results.length - index}</strong>
          <small>
            ${new Date(item.created_at).toLocaleString("id-ID")}
          </small>
          <small>
            ${item.correct_answers}/${item.total_questions} benar
          </small>
        </div>
        <div class="history-score">
          ${Number(item.score) || 0}/100
        </div>
      </div>
    `).join("");

  } catch (error) {
    console.error("Gagal memuat riwayat:", error);
    list.textContent = "Gagal memuat riwayat: " + error.message;
  }
}


async function loadDashboard() {
const chart = $("#dashboard-chart");
const topicsBox = $("#dashboard-topics");
const weaknessBox = $("#weakness-analysis");

  if (!chart || !topicsBox) return;

  if (!supabaseClient) {
    chart.textContent = "Supabase belum terhubung.";
    topicsBox.textContent = "Supabase belum terhubung.";
    return;
  }

  chart.textContent = "Memuat data...";
  topicsBox.textContent = "Memuat data...";

  try {
    const {
      data: { user },
      error: authError
    } = await supabaseClient.auth.getUser();

    if (authError) throw authError;

    if (!user) {
      $("#dashboard-attempted").textContent = "0";
      $("#dashboard-correct").textContent = "0";
      $("#dashboard-accuracy").textContent = "0%";
      chart.textContent = "Login untuk melihat perkembangan nilai.";
      topicsBox.textContent = "Login untuk melihat performa materi.";
      return;
    }

    const { data: progress, error: progressError } =
      await supabaseClient
        .from("user_progress")
        .select("topic, attempted, correct")
        .eq("user_id", user.id);

    if (progressError) throw progressError;

    const { data: simulations, error: simulationError } =
      await supabaseClient
        .from("simulation_results")
        .select("score, answers, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: true });

    if (simulationError) throw simulationError;

    let attempted = 0;
    let correct = 0;

    const topicStats = {};

    (progress || []).forEach(item => {
      attempted += Number(item.attempted || 0);
      correct += Number(item.correct || 0);

      if (!topicStats[item.topic]) {
        topicStats[item.topic] = { attempted: 0, correct: 0 };
      }

      topicStats[item.topic].attempted += Number(item.attempted || 0);
      topicStats[item.topic].correct += Number(item.correct || 0);
    });

    (simulations || []).forEach(simulation => {
      (simulation.answers || []).forEach(answer => {
        if (!answer.selected_answer) return;

        attempted++;

        if (answer.is_correct) correct++;

        const topic = answer.topic || "Lainnya";

        if (!topicStats[topic]) {
          topicStats[topic] = { attempted: 0, correct: 0 };
        }

        topicStats[topic].attempted++;

        if (answer.is_correct) {
          topicStats[topic].correct++;
        }
      });
    });

    const accuracy = attempted
      ? Math.round((correct / attempted) * 100)
      : 0;

    $("#dashboard-attempted").textContent = attempted;
    $("#dashboard-correct").textContent = correct;
    $("#dashboard-accuracy").textContent = accuracy + "%";

    if (!simulations || !simulations.length) {
      chart.textContent = "Belum ada hasil simulasi.";
    } else {
      chart.innerHTML = `
        <div style="display:flex;align-items:flex-end;gap:12px;min-height:180px;overflow-x:auto;padding:15px 5px;">
          ${simulations.map((item, index) => `
            <div style="min-width:48px;text-align:center;">
              <strong>${Number(item.score) || 0}</strong>
              <div style="height:${Math.max(5, Number(item.score) || 0)}px;background:var(--blue);border-radius:5px 5px 0 0;margin:8px auto 5px;width:28px;"></div>
              <small>Sim ${index + 1}</small>
            </div>
          `).join("")}
        </div>
      `;
    }

    const topicNames = Object.keys(topicStats);

    if (!topicNames.length) {
      topicsBox.textContent = "Belum ada data latihan.";
      return;
    }

    
topicsBox.innerHTML = topicNames.map(topic => {
  const item = topicStats[topic];

  const percentage = item.attempted
    ? Math.round((item.correct / item.attempted) * 100)
    : 0;

  let status = "";
  let statusColor = "";

  if (item.attempted < 3) {
    status = "Data belum cukup";
    statusColor = "#64748b";
  } else if (percentage >= 85) {
    status = "Sangat baik";
    statusColor = "#16a34a";
  } else if (percentage >= 70) {
    status = "Cukup baik";
    statusColor = "#2563eb";
  } else {
    status = "Perlu latihan";
    statusColor = "#d97706";
  }

  return `
    <div style="margin:18px 0;">
      <div style="display:flex;justify-content:space-between;gap:10px;">
        <strong>${escapeHtml(topic)}</strong>
        <strong>${percentage}%</strong>
      </div>

      <div style="height:8px;background:var(--line);border-radius:10px;margin-top:8px;overflow:hidden;">
        <div style="height:100%;width:${percentage}%;background:var(--blue);border-radius:10px;"></div>
      </div>

      <div style="display:flex;justify-content:space-between;gap:10px;margin-top:8px;flex-wrap:wrap;">
        <small>${item.correct} benar dari ${item.attempted} soal</small>
        <strong style="color:${statusColor};font-size:12px;">
          ${status}
        </strong>
      </div>
    </div>
  `;
}).join("");

const rankedTopics = topicNames
  .map(topic => {
    const item = topicStats[topic];

    return {
      topic,
      attempted: item.attempted,
      correct: item.correct,
      accuracy: item.attempted
        ? Math.round((item.correct / item.attempted) * 100)
        : 0
    };
  })
  .sort((a, b) => a.accuracy - b.accuracy);

const priorities = rankedTopics.filter(
  item => item.attempted >= 3 && item.accuracy < 70
);

if (!rankedTopics.length) {
  weaknessBox.textContent = "Belum ada data untuk dianalisis.";
} else if (!priorities.length) {
  weaknessBox.innerHTML = `
    <p>Belum ditemukan materi dengan kelemahan yang cukup konsisten.</p>
    <p class="muted">
      Terus berlatih agar analisis semakin akurat.
    </p>
  `;
} else {
  weaknessBox.innerHTML = priorities.map(item => `
    <div style="margin:15px 0;">
      <strong>${escapeHtml(item.topic)}</strong>
      <span style="float:right;color:#d97706;">
        ${item.accuracy}%
      </span>
      <p class="muted">
        ${item.correct} benar dari ${item.attempted} soal.
      </p>
      <p>
  <strong>Rekomendasi:</strong>
  Prioritaskan latihan materi ini.
</p>

<button
  class="btn btn-primary"
  data-recommend-topic="${escapeHtml(item.topic)}"
  style="margin-top:8px;"
>
  Latihan materi ini →
</button>
    </div>
  `).join("");
}


  } catch (error) {
    console.error("Gagal memuat dashboard:", error);
    chart.textContent = "Gagal memuat dashboard: " + error.message;
    topicsBox.textContent = "Periksa koneksi dan izin database.";
  }
}

$("#refresh-dashboard")?.addEventListener("click", loadDashboard);
$("#weakness-analysis")?.addEventListener("click", e => {
  const button = e.target.closest("[data-recommend-topic]");

  if (!button) return;

  const topic = button.dataset.recommendTopic;

  const recommendedQuestions = questions.filter(
    q => q.topic === topic
  );

  openPractice(recommendedQuestions);
});

$("#refresh-history")?.addEventListener("click", loadSimulationHistory);

let supabaseClient = null;

if (
  window.APP_CONFIG?.SUPABASE_URL &&
  window.APP_CONFIG?.SUPABASE_ANON_KEY &&
  window.supabase
) {
  supabaseClient = window.supabase.createClient(
    APP_CONFIG.SUPABASE_URL,
    APP_CONFIG.SUPABASE_ANON_KEY
  );

  supabaseClient.auth.getSession().then(({ data }) =>
    setUser(data.session?.user)
  );

  supabaseClient.auth.onAuthStateChange((_e, session) =>
    setUser(session?.user)
  );
}

function setUser(user) {
  const userLabel = $("#user-label");
  const authButton = $("#auth-btn");
  if (userLabel) userLabel.textContent = user?.email || "Belum masuk";
  if (authButton) authButton.textContent = "Keluar";

  loadSimulationHistory();
  loadDashboard();
}

$("#sign-in") && ($("#sign-in").onclick = async e => {
  e.preventDefault();
  if (!supabaseClient) {
    $("#auth-message").textContent = "Supabase belum dikonfigurasi.";
    return;
  }

  const { error } = await supabaseClient.auth.signInWithPassword({
    email: $("#auth-email").value,
    password: $("#auth-password").value
  });

  $("#auth-message").textContent = error?.message || "Berhasil masuk.";
});

$("#sign-up") && ($("#sign-up").onclick = async e => {
  e.preventDefault();
  if (!supabaseClient) {
    $("#auth-message").textContent = "Supabase belum dikonfigurasi.";
    return;
  }

  const { error } = await supabaseClient.auth.signUp({
    email: $("#auth-email").value,
    password: $("#auth-password").value
  });

  $("#auth-message").textContent =
    error?.message || "Periksa email untuk konfirmasi akun.";
});

$("#auth-btn")?.addEventListener("click", async () => {
  if (supabaseClient) {
    const { error } = await supabaseClient.auth.signOut();
    if (error) {
      alert("Gagal keluar: " + error.message);
      return;
    }
  }
  window.location.replace("login.html");
});

load().then(render);
// Simulation draws from the currently loaded question bank.
activeList=[...questions];

$("#close-result")?.addEventListener("click", () => {
  $("#result-dialog").close();
  window.location.hash = "#beranda";
});
