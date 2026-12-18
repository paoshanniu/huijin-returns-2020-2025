/* ==========================================================================
   中央汇金投资收益看板 · 2020—2025
   Source data is transcribed from the six annual reports linked in index.html.
   Values below are in RMB 100 million (亿元), rounded to 2 decimals for display.
   ========================================================================== */
(function () {
  "use strict";

  var DATA = [
    {
      year: 2020, invOrig: 4921.94, invRest: 4922.33, yoyOrig: null, yoyRest: null,
      revOrig: 5240.30, revRest: 5240.30, npOrig: 5032.34, npRest: 5032.34,
      restNote: "2021 年报重述比较数：投资收益调增 0.38 亿元。"
    },
    {
      year: 2021, invOrig: 5537.26, invRest: 5537.26, yoyOrig: 12.50, yoyRest: 12.49,
      revOrig: 5656.54, revRest: 5656.54, npOrig: 5493.23, npRest: 5493.23,
      restNote: ""
    },
    {
      year: 2022, invOrig: 5568.62, invRest: 5591.05, yoyOrig: 0.57, yoyRest: 0.97,
      revOrig: 5524.73, revRest: 5547.16, npOrig: 5387.81, npRest: 5410.24,
      restNote: "2023 年报重述比较数：下属部分控参股机构执行新金融工具准则及新保险合同准则。"
    },
    {
      year: 2023, invOrig: 5759.39, invRest: 5759.39, yoyOrig: 3.43, yoyRest: 3.01,
      revOrig: 5783.51, revRest: 5783.51, npOrig: 5646.72, npRest: 5646.72,
      restNote: ""
    },
    {
      year: 2024, invOrig: 7226.72, invRest: 7226.72, yoyOrig: 25.48, yoyRest: 25.48,
      revOrig: 8459.03, revRest: 8459.03, npOrig: 8187.93, npRest: 8187.93,
      restNote: ""
    },
    {
      year: 2025, invOrig: 8163.96, invRest: 8163.96, yoyOrig: 12.97, yoyRest: 12.97,
      revOrig: 9732.87, revRest: 9732.87, npOrig: 9408.20, npRest: 9408.20,
      restNote: ""
    }
  ];

  var BASIS = {
    restated: {
      label: "重述后口径", shortLabel: "重述后口径", invKey: "invRest", yoyKey: "yoyRest",
      revKey: "revRest", npKey: "npRest",
      total: "37,200.70", growth: "+65.86", cagr: "10.65",
      heroStart: "4,922.33", heroCum: "较 2020 年 +65.86%"
    },
    original: {
      label: "原始披露口径", shortLabel: "原始口径", invKey: "invOrig", yoyKey: "yoyOrig",
      revKey: "revOrig", npKey: "npOrig",
      total: "37,177.88", growth: "+65.87", cagr: "10.65",
      heroStart: "4,921.94", heroCum: "较 2020 年 +65.87%"
    }
  };

  var SERIES_COLORS = {
    inv: "#c69649",
    invBright: "#e0b463",
    invDeep: "#a67730",
    teal: "#2b8084",
    tealDeep: "#1f6e75",
    mint: "#77b9b3",
    pale: "#d8ccb8",
    ink: "#132c37",
    muted: "#87918e",
    grid: "#e9e2d4"
  };

  var basis = "restated";
  var trendChart = null;
  var growthChart = null;
  var mixChart = null;
  var toastTimer = null;
  var resizeTimer = null;
  var wasNarrow = null;

  function $(selector, root) { return (root || document).querySelector(selector); }
  function $all(selector, root) { return Array.prototype.slice.call((root || document).querySelectorAll(selector)); }

  function fmt2(value) {
    return Number(value).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function pct(value) {
    if (value === null || value === undefined) { return "—"; }
    return (value > 0 ? "+" : "") + Number(value).toFixed(2) + "%";
  }

  function isNarrow() { return window.innerWidth < 660; }

  /* ---------- Reveal ---------- */
  function setupReveal() {
    var nodes = $all(".reveal");
    if (!("IntersectionObserver" in window)) {
      nodes.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.04 });
    nodes.forEach(function (el) { observer.observe(el); });
  }

  /* ---------- Toast / copy link ---------- */
  function showToast(message) {
    var toast = $("#toast");
    if (!toast) { return; }
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toast.classList.remove("show"); }, 2400);
  }

  function fallbackCopy(text) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "0";
    area.style.left = "-9999px";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    area.setSelectionRange(0, area.value.length);
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
    area.remove();
    return ok;
  }

  function copyShareLink() {
    var url = window.location.href.split("#")[0];
    var finish = function (ok) {
      showToast(ok ? "链接已复制，可以分享了 ✓" : "复制失败，请手动复制地址栏链接");
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(url).then(function () { finish(true); }, function () { finish(fallbackCopy(url)); });
    } else {
      finish(fallbackCopy(url));
    }
  }

  function setupCopy() {
    $all("[data-copy-link]").forEach(function (button) {
      button.addEventListener("click", copyShareLink);
    });
  }

  /* ---------- Trend chart ---------- */
  function tooltipHTML(d, b) {
    var inv = d[b.invKey];
    var yoy = d[b.yoyKey];
    var note = "";
    if (basis === "restated" && d.restNote) {
      note = '<div class="tt-note">' + d.restNote + "</div>";
    }
    var yoyRow = yoy === null ? "" :
      '<div class="tt-row"><i style="background:' + SERIES_COLORS.teal + '"></i><span>同比增速</span><strong>' + pct(yoy) + "</strong></div>";
    return '<div class="tt-card">' +
      '<div class="tt-year">' + d.year + "<span>" + b.label + "</span></div>" +
      '<div class="tt-row"><i style="background:' + SERIES_COLORS.invBright + '"></i><span>投资收益</span><strong>' + fmt2(inv) + "</strong><em>亿元</em></div>" +
      yoyRow + note + "</div>";
  }

  function trendOption(animate) {
    var b = BASIS[basis];
    var narrow = isNarrow();
    var values = DATA.map(function (d) { return d[b.invKey]; });

    return {
      animation: animate !== false,
      animationDuration: 850,
      animationDurationUpdate: 520,
      animationEasing: "cubicOut",
      textStyle: { fontFamily: '"Noto Sans SC", "Microsoft YaHei", sans-serif' },
      grid: { left: narrow ? 2 : 10, right: narrow ? 8 : 34, top: narrow ? 45 : 55, bottom: narrow ? 2 : 6, containLabel: true },
      tooltip: {
        trigger: "axis",
        confine: true,
        padding: 0,
        backgroundColor: "#0a232f",
        borderColor: "rgba(234,200,141,.24)",
        borderWidth: 1,
        transitionDuration: 0.18,
        extraCssText: "border-radius:14px; box-shadow:0 18px 44px -14px rgba(8,30,40,.55); overflow:hidden;",
        axisPointer: { type: "line", lineStyle: { color: "rgba(183,134,59,.52)", width: 1, type: "dashed" } },
        formatter: function (params) {
          var index = params && params[0] ? params[0].dataIndex : 0;
          return tooltipHTML(DATA[index], BASIS[basis]);
        }
      },
      xAxis: {
        type: "category",
        boundaryGap: true,
        data: DATA.map(function (d) { return String(d.year); }),
        axisLine: { lineStyle: { color: "#d9d0bd" } },
        axisTick: { show: false },
        axisLabel: {
          color: "#6c7b7c", fontFamily: 'Georgia, "Noto Serif SC", serif',
          fontSize: narrow ? 11.5 : 13, fontWeight: 600, margin: narrow ? 11 : 15, interval: 0
        }
      },
      yAxis: {
        type: "value",
        min: 0,
        max: 9000,
        interval: 2000,
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: {
          color: "#90958c", fontSize: narrow ? 10 : 11.5, margin: narrow ? 8 : 12, marginLeft: 0,
          formatter: function (value) { return value === 0 ? "0" : value.toLocaleString("en-US"); }
        },
        splitLine: { lineStyle: { color: SERIES_COLORS.grid, type: [4, 5], width: 1 } }
      },
      series: [{
        name: "投资收益",
        type: "line",
        smooth: 0.32,
        smoothMonotone: "x",
        z: 3,
        lineStyle: {
          color: SERIES_COLORS.inv, width: narrow ? 2.8 : 3.4,
          shadowColor: "rgba(183,134,59,.24)", shadowBlur: 14, shadowOffsetY: 7, shadowOffsetX: 0
        },
        areaStyle: {
          origin: "start",
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: "rgba(212,166,83,.38)" },
            { offset: 0.6, color: "rgba(226,188,118,.16)" },
            { offset: 1, color: "rgba(245,232,205,.02)" }
          ])
        },
        label: {
          show: true,
          position: "top",
          distance: narrow ? 9 : 14,
          color: "#15323e",
          fontWeight: 700,
          fontSize: narrow ? 10.6 : 15,
          fontFamily: '"Noto Serif SC", Georgia, serif',
          formatter: function (p) { return fmt2(p.value); }
        },
        labelLayout: { hideOverlap: false },
        data: values.map(function (value, index) {
          var last = index === values.length - 1;
          return {
            value: value,
            symbolSize: last ? (narrow ? 13 : 16) : (narrow ? 8 : 10),
            itemStyle: last
              ? { color: "#e2b15d", borderColor: "#fff8e6", borderWidth: 3, shadowBlur: 18, shadowColor: "rgba(183,134,59,.46)", shadowOffsetY: 5 }
              : { color: "#fffdf8", borderColor: "#b7863b", borderWidth: 3 },
            label: last ? { color: "#8c5e1d", fontSize: narrow ? 11.2 : 15.5 } : {}
          };
        }),
        emphasis: {
          scale: true,
          itemStyle: { borderWidth: 4, shadowBlur: 22, shadowColor: "rgba(183,134,59,.5)" },
          label: { fontWeight: 700 }
        }
      }]
    };
  }

  /* ---------- YoY growth bars ---------- */
  function growthOption(animate) {
    var b = BASIS[basis];
    var narrow = isNarrow();
    var rows = DATA.slice(1).map(function (d) { return { year: String(d.year), value: d[b.yoyKey] }; });

    return {
      animation: animate !== false,
      animationDuration: 800,
      animationDurationUpdate: 500,
      animationEasing: "cubicOut",
      textStyle: { fontFamily: '"Noto Sans SC", "Microsoft YaHei", sans-serif' },
      grid: { left: narrow ? 2 : 10, right: narrow ? 8 : 34, top: narrow ? 27 : 30, bottom: 2, containLabel: true },
      tooltip: {
        trigger: "axis",
        confine: true,
        padding: 0,
        backgroundColor: "#0a232f",
        borderColor: "rgba(234,200,141,.24)",
        borderWidth: 1,
        transitionDuration: 0.18,
        extraCssText: "border-radius:14px; box-shadow:0 18px 44px -14px rgba(8,30,40,.55); overflow:hidden;",
        axisPointer: { type: "shadow", shadowStyle: { color: "rgba(18,55,64,.045)" } },
        formatter: function (params) {
          var row = rows[params[0].dataIndex];
          return '<div class="tt-card"><div class="tt-year">' + row.year + "<span>" + b.label + "</span></div>" +
            '<div class="tt-row"><i style="background:#4ea3a1"></i><span>投资收益同比</span><strong>' + pct(row.value) + "</strong></div></div>";
        }
      },
      xAxis: {
        type: "category",
        data: rows.map(function (d) { return d.year; }),
        axisLine: { lineStyle: { color: "#dcd3c2" } },
        axisTick: { show: false },
        axisLabel: { color: "#7c8887", fontSize: narrow ? 10.5 : 12, fontFamily: 'Georgia, "Noto Serif SC", serif', fontWeight: 600, margin: narrow ? 8 : 11, interval: 0 }
      },
      yAxis: {
        type: "value", min: 0, max: 30, interval: 10,
        axisLine: { show: false }, axisTick: { show: false },
        axisLabel: { color: "#9aa095", fontSize: narrow ? 9.5 : 11, formatter: "{value}%", margin: narrow ? 7 : 10 },
        splitLine: { lineStyle: { color: "#ece5d8", type: [4, 5], width: 1 } }
      },
      series: [{
        name: "同比增速",
        type: "bar",
        barWidth: narrow ? "33%" : "32%",
        data: rows.map(function (d) {
          var hot = d.value >= 20;
          return {
            value: d.value,
            itemStyle: {
              borderRadius: [6, 6, 2, 2],
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, hot
                ? [{ offset: 0, color: "#e7c078" }, { offset: 1, color: "#c38f3d" }]
                : [{ offset: 0, color: "#5ca9a7" }, { offset: 1, color: "#27777c" }])
            }
          };
        }),
        label: {
          show: true, position: "top", distance: narrow ? 5 : 7,
          color: "#38565e", fontSize: narrow ? 10.5 : 12, fontWeight: 700,
          formatter: function (p) { return pct(p.value); }
        },
        emphasis: { itemStyle: { shadowBlur: 16, shadowColor: "rgba(31,110,117,.24)", shadowOffsetY: 4 } }
      }]
    };
  }

  /* ---------- 2025 revenue mix ---------- */
  function mixOption() {
    var slices = [
      { name: "投资收益", value: 8163.9577, color: "#c69649" },
      { name: "公允价值变动收益", value: 1376.963427, color: "#1f6e75" },
      { name: "利息收入", value: 191.753999, color: "#82b8b1" },
      { name: "汇兑收益", value: 0.190491, color: "#d2c5b0" }
    ];
    return {
      animation: true,
      animationDuration: 950,
      animationEasing: "cubicOut",
      tooltip: {
        trigger: "item",
        confine: true,
        padding: 0,
        backgroundColor: "#0a232f",
        borderColor: "rgba(234,200,141,.24)",
        borderWidth: 1,
        transitionDuration: 0.18,
        extraCssText: "border-radius:14px; box-shadow:0 18px 44px -14px rgba(8,30,40,.55); overflow:hidden;",
        formatter: function (p) {
          var pctText = p.percent < 0.01 ? "<0.01%" : p.percent.toFixed(2) + "%";
          return '<div class="tt-card"><div class="tt-year">2025<span>营业总收入构成</span></div>' +
            '<div class="tt-row"><i style="background:' + p.color + '"></i><span>' + p.name + "</span></div>" +
            '<div class="tt-row"><span style="padding-left:14px">金额</span><strong>' + fmt2(p.value) + "</strong><em>亿元</em></div>" +
            '<div class="tt-row"><span style="padding-left:14px">占比</span><strong>' + pctText + "</strong></div></div>";
        }
      },
      series: [{
        name: "2025年营业总收入构成",
        type: "pie",
        radius: ["65%", "86%"],
        center: ["50%", "50%"],
        startAngle: 90,
        clockwise: true,
        avoidLabelOverlap: false,
        padAngle: 1.6,
        itemStyle: { borderRadius: 6, borderColor: "#fffdf8", borderWidth: 3 },
        label: { show: false },
        labelLine: { show: false },
        emphasis: { scale: true, scaleSize: 5, itemStyle: { shadowBlur: 22, shadowColor: "rgba(15,45,55,.22)", shadowOffsetY: 4 } },
        data: slices.map(function (s) { return { name: s.name, value: s.value, itemStyle: { color: s.color } }; })
      }]
    };
  }

  function initCharts() {
    if (typeof window.echarts === "undefined") { return; }
    trendChart = window.echarts.init($("#trendChart"), null, { renderer: "canvas" });
    growthChart = window.echarts.init($("#growthChart"), null, { renderer: "canvas" });
    mixChart = window.echarts.init($("#mixChart"), null, { renderer: "canvas" });
    mixChart.setOption(mixOption());
    wasNarrow = isNarrow();
    window.addEventListener("resize", function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () {
        if (!trendChart) { return; }
        var nowNarrow = isNarrow();
        trendChart.resize();
        growthChart.resize();
        mixChart.resize();
        if (nowNarrow !== wasNarrow) {
          wasNarrow = nowNarrow;
          trendChart.setOption(trendOption(false), { notMerge: true });
          growthChart.setOption(growthOption(false), { notMerge: true });
        }
      }, 130);
    });
  }

  /* ---------- UI state / basis toggle ---------- */
  function updateTable(b) {
    $all("#returnsTable tbody tr").forEach(function (row) {
      var year = Number(row.getAttribute("data-year"));
      var d = DATA.filter(function (x) { return x.year === year; })[0];
      if (!d) { return; }
      var yoyCell = $('[data-field="yoy"]', row);
      var revCell = $('[data-field="rev"]', row);
      var npCell = $('[data-field="np"]', row);
      if (yoyCell) { yoyCell.textContent = pct(d[b.yoyKey]); }
      if (revCell) { revCell.textContent = fmt2(d[b.revKey]); }
      if (npCell) { npCell.textContent = fmt2(d[b.npKey]); }
    });
    $all(".inv-col").forEach(function (cell) {
      cell.classList.toggle("col-active", basis === "restated" ? cell.classList.contains("col-rest") : cell.classList.contains("col-orig"));
    });
    var sub = $("#yoyHeadSub");
    if (sub) { sub.textContent = b.shortLabel; }
  }

  function applyBasis(next, animate) {
    if (!BASIS[next]) { return; }
    basis = next;
    var b = BASIS[basis];

    $all(".basis-toggle button").forEach(function (button) {
      var on = button.getAttribute("data-basis") === basis;
      button.classList.toggle("is-active", on);
      button.setAttribute("aria-pressed", on ? "true" : "false");
    });

    var setText = function (id, text) { var el = document.getElementById(id); if (el) { el.textContent = text; } };
    setText("kpiTotal", b.total);
    setText("kpiGrowth", b.growth);
    setText("kpiCagr", b.cagr);
    setText("heroStart", b.heroStart);
    setText("heroCumTag", b.heroCum);
    setText("heroBasisTag", b.label);

    updateTable(b);

    var note = $("#basisNote");
    if (note) {
      note.innerHTML = basis === "restated"
        ? "当前为<strong>重述后口径</strong>：2020、2022 采用后续年报比较数；同比按同口径计算。"
        : "当前为<strong>原始披露口径</strong>：各年采用当年年报首次披露值；2022 年与重述后差异较大，详见明细表脚注。";
    }
    document.documentElement.setAttribute("data-basis", basis);

    if (trendChart) {
      trendChart.setOption(trendOption(animate !== false), { notMerge: true });
      growthChart.setOption(growthOption(animate !== false), { notMerge: true });
    }
  }

  function setupToggles() {
    $all(".basis-toggle button").forEach(function (button) {
      button.addEventListener("click", function () {
        var next = button.getAttribute("data-basis");
        if (next !== basis) { applyBasis(next, true); }
      });
    });
  }

  /* ---------- Boot ---------- */
  function boot() {
    document.documentElement.classList.remove("no-js");
    setupReveal();
    setupCopy();
    setupToggles();
    var start = function () {
      initCharts();
      applyBasis("restated", false);
    };
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(start).catch(start);
    } else {
      start();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
