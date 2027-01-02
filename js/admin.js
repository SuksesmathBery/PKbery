(() => {
  const $ = selector => document.querySelector(selector);
  const client = window.supabase.createClient(APP_CONFIG.SUPABASE_URL, APP_CONFIG.SUPABASE_ANON_KEY);
  let questions = [];
  let initialQuestions = [];

  const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, ch => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  })[ch]);

  async function requireAdmin() {
    const result = await client.auth.getUser();
    const user = result.data && result.data.user;
    const meta = user && user.app_metadata || {};
    if (result.error || !user || !(meta.role === "admin" || meta.is_admin === true)) {
      window.location.replace("index.html");
      return false;
    }
    const link = $("#admin-menu-link");
    if (link) link.hidden = false;
    return true;
  }

  async function loadQuestions() {
    const local = localStorage.getItem("pkbery_questions");
    if (local) {
      try { questions = JSON.parse(local); } catch { questions = []; }
    } else {
      const response = await fetch("./data/questions.json");
      questions = response.ok ? await response.json() : [];
    }
    initialQuestions = [...questions];
    render();
  }

  function render() {
    $("#admin-list").innerHTML = questions.map(q =>
      "<tr><td>" + escapeHtml(q.id) + "</td><td>" + escapeHtml(q.topic) +
      "</td><td>" + escapeHtml(String(q.prompt || "").slice(0, 70)) +
      (String(q.prompt || "").length > 70 ? "…" : "") + "</td><td>" +
      escapeHtml(q.level) + "</td><td><button class='btn btn-outline' data-edit='" +
      escapeHtml(q.id) + "'>Edit</button><button class='btn btn-quiet' data-delete='" +
      escapeHtml(q.id) + "'>Hapus</button></td></tr>"
    ).join("");
  }

  function persist() {
    localStorage.setItem("pkbery_questions", JSON.stringify(questions));
    render();
  }

  function openQuestion(q) {
    $("#dialog-title").textContent = q ? "Edit soal" : "Tambah soal";
    $("#q-id").value = q?.id || "";
    $("#q-topic").value = q?.topic || "Bilangan";
    $("#q-level").value = q?.level || "Dasar";
    $("#q-prompt").value = q?.prompt || "";
    ["a","b","c","d","e"].forEach((key, i) => { $("#q-" + key).value = q?.options?.[i] || ""; });
    $("#q-answer").value = q?.answer || "A";
    $("#q-explanation").value = q?.explanation || "";
    $("#q-image").value = q?.image || "";
    $("#question-dialog").showModal();
  }

  $("#add-question").addEventListener("click", () => openQuestion());
  $("#question-form").addEventListener("submit", event => {
    if (event.submitter?.id !== "save-question") return;
    event.preventDefault();
    const image = $("#q-image").value.trim();
    if (image && !/^(https?:\\/\\/|\\.\\.\\/|\\.\\/|assets\\/)/i.test(image)) {
      alert("Alamat gambar harus berupa URL http(s) atau lokasi file relatif di folder website.");
      return;
    }
    const id = $("#q-id").value || "pk" + Date.now();
    const question = {
      id: id,
      topic: $("#q-topic").value,
      level: $("#q-level").value,
      prompt: $("#q-prompt").value.trim(),
      image: image,
      options: ["a","b","c","d","e"].map(key => $("#q-" + key).value.trim()),
      answer: $("#q-answer").value,
      explanation: $("#q-explanation").value.trim()
    };
    if (!question.prompt || question.options.some(value => !value)) {
      alert("Pertanyaan dan semua opsi harus diisi.");
      return;
    }
    const index = questions.findIndex(item => item.id === id);
    if (index >= 0) questions[index] = question;
    else questions.push(question);
    persist();
    $("#question-dialog").close();
  });

  $("#admin-list").addEventListener("click", event => {
    const edit = event.target.closest("[data-edit]")?.dataset.edit;
    const remove = event.target.closest("[data-delete]")?.dataset.delete;
    if (edit) openQuestion(questions.find(q => q.id === edit));
    if (remove && confirm("Hapus soal ini?")) {
      questions = questions.filter(q => q.id !== remove);
      persist();
    }
  });

  $("#export-json").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(questions, null, 2)], {type:"application/json"});
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "questions.json";
    anchor.click();
    URL.revokeObjectURL(url);
  });

  $("#import-json").addEventListener("change", async event => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (!Array.isArray(data) || data.some(q => !q.id || !q.prompt ||
          !Array.isArray(q.options) || q.options.length !== 5 ||
          !["A","B","C","D","E"].includes(q.answer))) {
        throw new Error("Format soal tidak valid.");
      }
      if (confirm("Ganti seluruh bank soal dengan " + data.length + " soal dari file?")) {
        questions = data;
        persist();
      }
    } catch (error) {
      alert("Gagal mengimpor: " + error.message);
    }
    event.target.value = "";
  });

  $("#reset-data").addEventListener("click", () => {
    if (confirm("Pulihkan bank soal awal? Perubahan lokal akan hilang.")) {
      questions = [...initialQuestions];
      persist();
    }
  });

  requireAdmin().then(allowed => {
    if (allowed) loadQuestions().catch(error => alert("Gagal memuat bank soal: " + error.message));
  });
})();