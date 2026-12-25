/* Nickname hiện trên bảng xếp hạng. Đăng nhập lần đầu thì hỏi một lần; chọn "Dùng tên thật" cũng tính là đã trả lời.
   Câu trả lời nằm trong users/{uid}.nick (firebase-sync.js) nên đổi máy cũng không hỏi lại:
   chưa có field = chưa hỏi, "" = dùng tên thật. Đổi lại ở trang cá nhân (#profileWho). */
(function () {
  var MIN = 2, MAX = 20, asked = false;
  function api() { return window.__hskNick; }
  function clean(s) { return s.normalize("NFC").replace(/[\p{Cc}\p{Cf}]/gu, "").replace(/\s+/g, " ").trim(); }
  function busy() { return document.querySelector(".modal-overlay.show, .notice-panel, .g3") || /^#\/mock-exam\/live/.test(location.hash); }

  function open(first) {
    if (document.getElementById("nickModal") || !api()) return;
    var back = document.activeElement, m = document.createElement("div");
    m.className = "modal-overlay show"; m.id = "nickModal";
    m.innerHTML =
      '<form class="modal nick-modal" role="dialog" aria-modal="true" aria-labelledby="nickTitle" novalidate>' +
        '<h3 id="nickTitle">' + (first ? "Đặt nickname của bạn" : "Đổi nickname") + "</h3>" +
        "<p>Nickname này sẽ hiện trên bảng xếp hạng giờ học, cùng ảnh Google của bạn.</p>" +
        '<label for="nickInput">Nickname</label>' +
        '<input id="nickInput" type="text" maxlength="' + MAX + '" autocomplete="nickname" aria-describedby="nickHint nickErr">' +
        '<p class="nick-hint" id="nickHint"></p><p class="nick-err" id="nickErr" role="alert"></p>' +
        '<button type="submit" class="btn btn-primary">Lưu nickname</button>' +
        '<button type="button" class="btn btn-ghost" data-real>' + (first ? "Bỏ qua, dùng tên thật" : "Dùng tên thật") + "</button>" +
        (first ? "" : '<button type="button" class="nick-cancel" data-cancel>Hủy</button>') +
      "</form>";
    var form = m.firstChild, input = m.querySelector("input"), err = m.querySelector(".nick-err"), buttons = m.querySelectorAll("button");
    input.value = api().value() || "";
    m.querySelector(".nick-hint").textContent = "Từ " + MIN + " đến " + MAX + " ký tự." + (first ? " Bỏ qua thì bảng xếp hạng dùng tên thật: " + api().real() + ". Bạn đổi lại được ở Trang cá nhân." : "");

    function close() { document.removeEventListener("keydown", key); m.remove(); if (back && back.isConnected) back.focus({ preventScroll: true }); }
    function save(v) {
      buttons.forEach(function (b) { b.disabled = true; });
      err.textContent = "";
      api().save(v).then(close, function (e) {
        console.warn("Không lưu được nickname:", e);
        buttons.forEach(function (b) { b.disabled = false; });
        err.textContent = "Chưa lưu được. Kiểm tra mạng rồi thử lại.";
        if (first && !v) close(); // bỏ qua mà mất mạng thì không giữ người dùng lại, lần sau hỏi tiếp
      });
    }
    function key(e) { if (e.key === "Escape") { if (first) save(""); else close(); } }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = clean(input.value), n = Array.from(v).length;
      if (n < MIN || n > MAX) { err.textContent = "Nickname cần từ " + MIN + " đến " + MAX + " ký tự."; input.focus(); return; }
      save(v);
    });
    m.addEventListener("click", function (e) {
      if (e.target.closest("[data-real]")) save("");
      else if (e.target.closest("[data-cancel]") || (e.target === m && !first)) close();
    });
    document.addEventListener("keydown", key);
    document.body.appendChild(m);
    input.focus({ preventScroll: true });
  }

  // Có popup khác, đang chơi hoặc đang thi thì đợi xong mới hỏi.
  function ask() {
    if (!api() || api().value() !== undefined) return;
    if (busy()) { setTimeout(ask, 600); return; }
    open(true);
  }

  // Trang cá nhân: Tên thật (nickname)
  function drawWho() {
    var box = document.getElementById("profileWho"), user = window.__hskAuthUser;
    if (!box || !user || !api()) return;
    var nick = api().value(), h = document.createElement("h1"), p = document.createElement("p"), b = document.createElement("button"), cover = document.createElement("div"), ava = document.createElement("span");
    [api().real(), nick && "(" + nick + ")"].filter(Boolean).forEach(function (t, i) { var part = document.createElement("span"); part.textContent = t; h.append(i ? " " : "", part); });
    p.textContent = "Tên trên bảng xếp hạng: " + (nick || api().real());
    b.type = "button"; b.className = "btn btn-ghost"; b.textContent = nick ? "Đổi nickname" : "Đặt nickname";
    b.onclick = function () { open(false); };
    cover.className = "profile-cover";
    ava.className = "profile-ava";
    ava.textContent = Array.from(api().real())[0].toUpperCase();
    if (user.photoURL) {
      var img = document.createElement("img");
      img.alt = ""; img.referrerPolicy = "no-referrer";
      img.onerror = function () { // bản to không tải được thì dùng bản gốc, vẫn không được thì còn chữ cái
        if (img.src !== user.photoURL) img.src = user.photoURL; else img.remove();
      };
      img.src = user.photoURL.replace(/=s\d+(-c)?$/, "=s320-c"); // ảnh Google mặc định chỉ 96px
      ava.appendChild(img);
    }
    box.replaceChildren(cover, ava, h, p, b);
    box.hidden = false;
  }

  window.addEventListener("hsk:cloud-synced", function () { drawWho(); if (!asked) { asked = true; setTimeout(ask, 300); } });
  window.addEventListener("hsk:nick", drawWho);
})();
