/* Nút nổi "lên đầu trang" - hiện ở mọi trang khi đã cuộn xuống, bấm để cuộn
   mượt lên đầu trang. Độc lập với app.js nên chạy được trên mọi trang (kể
   cả index.html/profile.html không nạp app.js).

   Các trang HSK1-4 (hsk1, hsk2, hsk3, hsk4, hsk4-2) dùng layout .app với
   chiều cao cố định bằng viewport, và #main là vùng cuộn thật sự bên trong
   đó - window không cuộn ở các trang này.
   index.html/profile.html thì cuộn document/window bình thường. Phải tự dò
   đúng phần tử cuộn của từng trang thay vì luôn giả định là window. */
(function () {
  var SHOW_AFTER_PX = 240;

  function build() {
    var scrollEl = document.querySelector(".main"); // null -> dùng window
    var target = scrollEl || window;

    var btn = document.createElement("button");
    btn.type = "button";
    btn.id = "backToTopBtn";
    btn.className = "back-to-top";
    btn.setAttribute("aria-label", "Lên đầu trang");
    btn.innerHTML =
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 5.3 5.3 12.5l1.55 1.45L11 9.35V18.7h2V9.35l4.15 4.6 1.55-1.45Z"/></svg>';
    document.body.appendChild(btn);

    btn.addEventListener("click", function () {
      (scrollEl || window).scrollTo({ top: 0, behavior: "smooth" });
    });

    function onScroll() {
      var y = scrollEl ? scrollEl.scrollTop : window.scrollY;
      btn.classList.toggle("show", y > SHOW_AFTER_PX);
    }
    target.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", build);
  } else {
    build();
  }
})();
