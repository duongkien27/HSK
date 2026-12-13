/* Áp theme toàn site (mặc định/Noel/Tết) + hiệu ứng động tương ứng. Đọc
   theme qua sự kiện "hsk:theme-changed" do firebase-sync.js bắn ra (đã
   onSnapshot Firestore collection "config/theme", public read, chỉ admin
   được ghi — xem firestore.rules). File này KHÔNG phụ thuộc Firebase,
   chỉ phản ứng với sự kiện, nên dùng được trên mọi trang (kể cả nếu
   firebase-sync.js tải chậm/lỗi mạng — khi đó theme đơn giản là giữ mặc
   định, trang vẫn hoạt động bình thường).

   Ảnh minh hoạ hero (cây thông/cành mai) được TẠO BẰNG JS mỗi lần áp theme
   (thay vì 1 SVG tĩnh vẽ tay cố định) — cây thông dùng các tầng lá hình
   răng cưa (jagged) rải ngẫu nhiên, cành mai dùng thuật toán phân nhánh đệ
   quy (random branching) rồi gắn hoa/lì xì vào đầu mỗi nhánh — cho ra hình
   phức tạp, tự nhiên và mỗi lần tải trang một khác, thay vì vài hình cố
   định lặp lại y hệt nhau. */
(function () {
  var PARTICLE_CONFIG = {
    noel: { emoji: ["❄️"], count: 26, durationRange: [9, 16], sizeRange: [14, 24] },
    // Hoa đào (đào phai, cánh hồng) — không phải hoa mai (vàng), nên chỉ
    // dùng 🌸 (trông hồng) cho cả hạt rơi lẫn hoa trên cây.
    tet: { emoji: ["🌸"], count: 20, durationRange: [10, 18], sizeRange: [16, 26] },
  };

  var activeTheme = null;
  var particleContainer = null;

  function clearParticles() {
    if (particleContainer) {
      particleContainer.remove();
      particleContainer = null;
    }
  }

  function spawnParticles(theme) {
    clearParticles();
    var cfg = PARTICLE_CONFIG[theme];
    if (!cfg) return;
    // Chỉ rơi trong khu vực hero (nền cam/theo theme) ở TRANG CHỦ — không
    // phải toàn trang — nên gắn vào chính .home-hero (position:relative,
    // overflow:hidden sẵn có) thay vì document.body. Các trang khác (HSK1-4,
    // trang cá nhân) không có .home-hero nên tự nhiên không có hiệu ứng rơi,
    // đúng yêu cầu "tuyết/hoa chỉ rơi ở trang chọn cấp độ".
    var hero = document.querySelector(".home-hero");
    if (!hero) return;
    particleContainer = document.createElement("div");
    particleContainer.className = "theme-particles";
    particleContainer.setAttribute("aria-hidden", "true");
    for (var i = 0; i < cfg.count; i++) {
      var el = document.createElement("span");
      el.className = "theme-particle";
      el.textContent = cfg.emoji[Math.floor(Math.random() * cfg.emoji.length)];
      var size = cfg.sizeRange[0] + Math.random() * (cfg.sizeRange[1] - cfg.sizeRange[0]);
      var duration = cfg.durationRange[0] + Math.random() * (cfg.durationRange[1] - cfg.durationRange[0]);
      var delay = Math.random() * duration;
      var leftPercent = Math.random() * 100;
      var driftPx = Math.round(Math.random() * 80 - 40);
      el.style.cssText =
        "left:" + leftPercent.toFixed(1) + "%;" +
        "font-size:" + size.toFixed(0) + "px;" +
        "animation-duration:" + duration.toFixed(1) + "s;" +
        "animation-delay:-" + delay.toFixed(1) + "s;" +
        "--drift:" + driftPx + "px;";
      particleContainer.appendChild(el);
    }
    hero.appendChild(particleContainer);
  }

  // ===== Tạo hình minh hoạ bằng JS =====

  function starPath(cx, cy, r) {
    var pts = [];
    for (var i = 0; i < 10; i++) {
      var angle = Math.PI / 2 + (i * Math.PI) / 5;
      var radius = i % 2 === 0 ? r : r * 0.45;
      var x = cx + Math.cos(angle) * radius;
      var y = cy - Math.sin(angle) * radius;
      pts.push((i === 0 ? "M" : "L") + x.toFixed(1) + " " + y.toFixed(1));
    }
    return pts.join(" ") + " Z";
  }

  // Viền răng cưa (jagged) thay vì tam giác phẳng — mỗi tầng lá thông zigzag
  // vào/ra xen kẽ dọc 2 cạnh, giống tán lá thông thật hơn tam giác trơn.
  function jaggedTierPoints(cx, topY, baseY, topW, baseW) {
    var steps = 6;
    var left = [], right = [];
    for (var i = 0; i <= steps; i++) {
      var f = i / steps;
      var y = topY + (baseY - topY) * f;
      var halfW = (topW + (baseW - topW) * f) / 2;
      var jag = i % 2 === 0 ? 1 : 0.72 + Math.random() * 0.1;
      left.push((cx - halfW * jag).toFixed(1) + "," + y.toFixed(1));
      right.unshift((cx + halfW * jag).toFixed(1) + "," + y.toFixed(1));
    }
    return left.concat(right).join(" ");
  }

  function garlandWavePath(cx, topY, bottomY, waves, amp) {
    var steps = waves * 10;
    var pts = [];
    for (var i = 0; i <= steps; i++) {
      var f = i / steps;
      var y = topY + (bottomY - topY) * f;
      var x = cx + Math.sin(f * Math.PI * waves) * amp * (0.25 + f * 0.9);
      pts.push((i === 0 ? "M" : "L") + x.toFixed(1) + " " + y.toFixed(1));
    }
    return pts.join(" ");
  }

  // Vài chỏm tuyết nhỏ đọng trên đỉnh răng cưa của mỗi tầng lá — chỉ đặt ở
  // NHỮNG ĐIỂM NHÔ RA (jag=1, do jaggedTierPoints tính) để trông như tuyết
  // thật sự nằm trên các mép lá, không phải rải ngẫu nhiên vô nghĩa.
  function snowCapsSvg(cx, topY, baseY, topW, baseW) {
    var steps = 6;
    var caps = "";
    for (var i = 0; i <= steps; i += 2) {
      var f = i / steps;
      var y = topY + (baseY - topY) * f;
      var halfW = (topW + (baseW - topW) * f) / 2;
      var w = 5 + f * 3;
      caps += '<ellipse cx="' + (cx - halfW).toFixed(1) + '" cy="' + (y - 1.5).toFixed(1) + '" rx="' + w.toFixed(1) + '" ry="2.6" fill="rgba(255,255,255,0.88)"/>';
      caps += '<ellipse cx="' + (cx + halfW).toFixed(1) + '" cy="' + (y - 1.5).toFixed(1) + '" rx="' + w.toFixed(1) + '" ry="2.6" fill="rgba(255,255,255,0.88)"/>';
    }
    return caps;
  }

  function presentBoxSvg(x, y, size, boxColor, ribbonColor) {
    var half = size / 2;
    return (
      '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + size + '" height="' + size + '" rx="2" fill="' + boxColor + '"/>' +
      '<rect x="' + (x + half - 2).toFixed(1) + '" y="' + y.toFixed(1) + '" width="4" height="' + size + '" fill="' + ribbonColor + '"/>' +
      '<rect x="' + x.toFixed(1) + '" y="' + (y + half - 2).toFixed(1) + '" width="' + size + '" height="4" fill="' + ribbonColor + '"/>' +
      '<path d="M' + (x + half - 7) + ' ' + y + ' Q ' + (x + half) + ' ' + (y - 10) + ' ' + (x + half + 7) + ' ' + y + '" fill="none" stroke="' + ribbonColor + '" stroke-width="3"/>'
    );
  }

  function buildNoelSVG() {
    var cx = 80;
    var tiers = [
      { topY: 8, baseY: 78, topW: 8, baseW: 86 },
      { topY: 48, baseY: 122, topW: 8, baseW: 102 },
      { topY: 90, baseY: 164, topW: 8, baseW: 120 },
    ];
    var greens = ["#1f7a40", "#239149", "#2aa855"];
    var tierSvg = tiers
      .map(function (t, i) {
        return (
          '<polygon points="' + jaggedTierPoints(cx, t.topY, t.baseY, t.topW, t.baseW) + '" fill="' + greens[i] + '"/>' +
          snowCapsSvg(cx, t.topY, t.baseY, t.topW, t.baseW)
        );
      })
      .join("");
    var trunk = '<rect x="' + (cx - 10) + '" y="168" width="20" height="28" rx="3" fill="#6b4226"/>';
    // Ụ tuyết dưới gốc cây, gắn 2 hộp quà bên cạnh — giống hình ông già Noel
    // vác quà làm tham khảo (bao, hộp quà, cây thông) dù không copy nguyên hình.
    var snowGround = '<ellipse cx="' + cx + '" cy="198" rx="78" ry="8" fill="rgba(255,255,255,0.9)"/>';
    var gifts = presentBoxSvg(cx - 34, 180, 20, "#d9273a", "#ffd35c") + presentBoxSvg(cx + 16, 184, 17, "#2a6fd1", "#ffffff");
    var star = '<path d="' + starPath(cx, 2, 11) + '" fill="#ffd35c"/>';
    var garland =
      '<path d="' + garlandWavePath(cx, 22, 162, 4, 40) + '" fill="none" stroke="#ffd35c" stroke-width="2" opacity="0.85"/>';
    var ornColors = ["#ffcf4d", "#e24b3c", "#ffffff"];
    var orns = "";
    var lights = "";
    for (var i = 0; i < 10; i++) {
      var tier = tiers[Math.floor(Math.random() * tiers.length)];
      var f = 0.28 + Math.random() * 0.68;
      var y = tier.topY + (tier.baseY - tier.topY) * f;
      var halfW = (tier.topW + (tier.baseW - tier.topW) * f) / 2;
      var x = cx + (Math.random() * 2 - 1) * halfW * 0.78;
      orns +=
        '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="4.3" fill="' + ornColors[i % ornColors.length] + '"/>';
    }
    // Đèn nháy nhỏ dọc theo dây đèn (garland) — thêm chi tiết lấp lánh ngoài
    // các quả châu tròn, giống dây đèn LED quấn quanh cây thật.
    for (var j = 1; j < 9; j++) {
      var fl = j / 9;
      var ly = 22 + (162 - 22) * fl;
      var lx = cx + Math.sin(fl * Math.PI * 4) * 40 * (0.25 + fl * 0.9);
      lights += '<circle cx="' + lx.toFixed(1) + '" cy="' + ly.toFixed(1) + '" r="2.1" fill="#fff4c2"/>';
    }
    return (
      '<svg viewBox="0 0 160 200" xmlns="http://www.w3.org/2000/svg">' +
      snowGround + gifts + trunk + tierSvg + garland + lights + orns + star +
      "</svg>"
    );
  }

  // Hoa đào (đào phai) — cánh hồng, nhuỵ vàng cam, KHÔNG phải hoa mai vàng.
  var PETAL_COLORS = ["#f4a0bd", "#f28fb0", "#f7b4cc"];
  function blossomFlower(cx, cy, r, rotationDeg) {
    var petalColor = PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)];
    var petals = "";
    for (var i = 0; i < 5; i++) {
      var rad = ((rotationDeg + i * 72) * Math.PI) / 180;
      var px = cx + Math.cos(rad) * r;
      var py = cy + Math.sin(rad) * r;
      petals += '<circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="' + (r * 0.62).toFixed(1) + '" fill="' + petalColor + '"/>';
    }
    petals += '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="' + (r * 0.4).toFixed(1) + '" fill="#ffb627"/>';
    // Vài tua nhuỵ nhỏ quanh tâm — chi tiết thường thấy ở hoa đào thật.
    for (var s = 0; s < 4; s++) {
      var srad = ((rotationDeg + s * 90 + 20) * Math.PI) / 180;
      var sx = cx + Math.cos(srad) * r * 0.5;
      var sy = cy + Math.sin(srad) * r * 0.5;
      petals += '<circle cx="' + sx.toFixed(1) + '" cy="' + sy.toFixed(1) + '" r="0.9" fill="#d9273a"/>';
    }
    return "<g>" + petals + "</g>";
  }

  // Nụ hoa chưa nở — hình giọt nước nhỏ, rải thêm cho cành đầy đặn hơn mà
  // không tốn 5 cánh đầy đủ.
  function blossomBud(cx, cy, r) {
    return '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="' + r.toFixed(1) + '" fill="#f7c4d8"/>';
  }

  // Lá non — hình oval thon, gắn lệch khỏi 1 điểm trên cành theo 1 góc ngẫu
  // nhiên, điểm xuyết thêm màu xanh giữa rừng hoa hồng cho đỡ đơn điệu.
  function leafShape(x, y, angleDeg, len) {
    var rad = (angleDeg * Math.PI) / 180;
    var mx = x + Math.cos(rad) * (len / 2);
    var my = y - Math.sin(rad) * (len / 2);
    return (
      '<ellipse cx="' + mx.toFixed(1) + '" cy="' + my.toFixed(1) + '" rx="' + (len / 2).toFixed(1) + '" ry="2.6" ' +
      'fill="#4a9a5a" transform="rotate(' + (-angleDeg).toFixed(1) + ' ' + mx.toFixed(1) + ' ' + my.toFixed(1) + ')"/>'
    );
  }

  function liXiEnvelope(x, topY) {
    var boxY = topY + 8;
    return (
      '<line x1="' + x.toFixed(1) + '" y1="' + topY.toFixed(1) + '" x2="' + x.toFixed(1) + '" y2="' + boxY.toFixed(1) + '" stroke="#8a6d1f" stroke-width="1.2"/>' +
      '<rect x="' + (x - 7).toFixed(1) + '" y="' + boxY.toFixed(1) + '" width="14" height="18" rx="2.5" fill="#d9273a" stroke="#e8b923" stroke-width="1.5"/>' +
      '<circle cx="' + x.toFixed(1) + '" cy="' + (boxY + 9).toFixed(1) + '" r="3.4" fill="none" stroke="#e8b923" stroke-width="1.3"/>'
    );
  }

  // Phân nhánh đệ quy (random branching) — mỗi lần gọi tự rẽ 1-2 nhánh con
  // với góc/độ dài ngẫu nhiên, dừng khi quá sâu hoặc nhánh quá ngắn (điểm
  // dừng = đầu cành, nơi gắn hoa). Cho ra dáng cây tự nhiên, không đối xứng
  // cứng nhắc như vẽ tay, và khác nhau mỗi lần tải trang.
  function growBranches(x, y, angle, length, depth, branches, terminals) {
    if (depth <= 0 || length < 10) {
      terminals.push({ x: x, y: y });
      return;
    }
    var rad = (angle * Math.PI) / 180;
    var x2 = x + Math.cos(rad) * length;
    var y2 = y - Math.sin(rad) * length;
    branches.push({ x1: x, y1: y, x2: x2, y2: y2, depth: depth });
    var nChildren = depth >= 4 ? 2 : Math.random() < 0.55 ? 2 : 1;
    for (var i = 0; i < nChildren; i++) {
      var spread = 16 + Math.random() * 24;
      var newAngle = angle + (i === 0 ? spread : -spread) * (0.6 + Math.random() * 0.6);
      growBranches(x2, y2, newAngle, length * (0.6 + Math.random() * 0.16), depth - 1, branches, terminals);
    }
  }

  function buildTetSVG() {
    var branches = [];
    var terminals = [];
    growBranches(26, 196, 60, 58, 5, branches, terminals);

    var branchSvg = branches
      .map(function (b) {
        var w = Math.max(1.3, b.depth * 1.1);
        return (
          '<line x1="' + b.x1.toFixed(1) + '" y1="' + b.y1.toFixed(1) + '" x2="' + b.x2.toFixed(1) + '" y2="' + b.y2.toFixed(1) +
          '" stroke="#6b4226" stroke-width="' + w.toFixed(1) + '" stroke-linecap="round"/>'
        );
      })
      .join("");

    var flowers = terminals
      .map(function (t) {
        return blossomFlower(t.x, t.y, 6.5 + Math.random() * 3, Math.random() * 360);
      })
      .join("");
    var midFlowers = branches
      .filter(function (_, i) {
        return i % 3 === 0;
      })
      .map(function (b) {
        return blossomFlower((b.x1 + b.x2) / 2, (b.y1 + b.y2) / 2, 5.5 + Math.random() * 2, Math.random() * 360);
      })
      .join("");

    // Nụ hoa rải thêm ở vài điểm giữa cành khác (không trùng midFlowers) —
    // cành đầy đặn hơn mà không phải chỗ nào cũng là hoa nở trọn 5 cánh.
    var buds = branches
      .filter(function (_, i) {
        return i % 4 === 1;
      })
      .map(function (b) {
        return blossomBud((b.x1 + b.x2) / 2 + (Math.random() * 6 - 3), (b.y1 + b.y2) / 2 + (Math.random() * 6 - 3), 2.4 + Math.random() * 1.6);
      })
      .join("");

    // Vài lá non điểm xuyết — gắn lệch khỏi những nhánh sâu nhất (đầu cành),
    // 1 góc ngẫu nhiên khác hướng cành, cho đỡ đơn điệu toàn hoa.
    var leaves = branches
      .filter(function (b) {
        return b.depth <= 2 && Math.random() < 0.5;
      })
      .map(function (b) {
        return leafShape(b.x2, b.y2, Math.random() * 360, 10 + Math.random() * 6);
      })
      .join("");

    var lixiSvg = "";
    var candidates = branches.filter(function (b) {
      return b.depth >= 2 && b.depth <= 3;
    });
    for (var k = 0; k < 2 && candidates.length; k++) {
      var idx = Math.floor(Math.random() * candidates.length);
      var b = candidates.splice(idx, 1)[0];
      lixiSvg += liXiEnvelope(b.x2, b.y2);
    }

    return (
      '<svg viewBox="0 0 160 200" xmlns="http://www.w3.org/2000/svg">' +
      branchSvg + leaves + buds + midFlowers + flowers + lixiSvg +
      "</svg>"
    );
  }

  var DECO_BUILDERS = { noel: buildNoelSVG, tet: buildTetSVG };

  function renderHeroDeco(theme) {
    var container = document.getElementById("homeHeroDeco");
    if (!container) return;
    var builder = DECO_BUILDERS[theme];
    container.innerHTML = builder ? builder() : "";
  }

  function applyTheme(theme) {
    if (theme === activeTheme) return;
    activeTheme = theme;
    if (theme && theme !== "default") {
      document.documentElement.setAttribute("data-theme", theme);
      spawnParticles(theme);
      renderHeroDeco(theme);
    } else {
      document.documentElement.removeAttribute("data-theme");
      clearParticles();
      renderHeroDeco(null);
    }
  }

  window.addEventListener("hsk:theme-changed", function (e) {
    applyTheme(e.detail && e.detail.theme);
  });
  // Phòng trường hợp firebase-sync.js (module) đã nhận theme và set
  // window.__hskTheme TRƯỚC KHI script này (thường, không phải module, nên
  // chạy sớm hơn) kịp gắn listener ở trên — kiểm tra luôn giá trị có sẵn.
  if (window.__hskTheme) applyTheme(window.__hskTheme);
})();
