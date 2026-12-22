// Figure data. Sources: lions_pitch_value reports/qa_report.md, notes/day1_log.md, notes/day4_log.md, README;
// MSc dissertation Tables 3 and 7–9.
(() => {
  const c1 = Charts.css("--series-1"), c2 = Charts.css("--series-2"), cn = Charts.css("--neutral-mark");
  const pct = (v) => v.toFixed(2);
  const r3 = (v) => v.toFixed(3);

  Charts.bars(document.getElementById("fig-missing"), {
    series: [{ name: "MLB 2026", color: c1 }, { name: "트리플A 2026", color: c2 }],
    rows: [
      { label: "구종", values: [0.37, 0.35] },
      { label: "구속", values: [0.37, 0.34] },
      { label: "회전수", values: [0.53, 1.61] },
      { label: "회전축", values: [0.52, 1.61] },
      { label: "수평 무브먼트", values: [0.37, 0.35] },
      { label: "수직 무브먼트", values: [0.37, 0.35] },
      { label: "익스텐션", values: [0.44, 0.65] },
      { label: "팔 각도", values: [0.66, 1.33] },
      { label: "홈플레이트 위치", values: [0.37, 0.35] },
    ],
    max: 2, fmt: pct, tickFmt: (v) => v.toFixed(1) + "%", unit: "%", barH: 11, rowGap: 12,
  });

  Charts.rangeDots(document.getElementById("fig-park"), {
    rows: [
      { label: "멕시코시티 (MLB 2경기)", lo: -2.7, hi: -2.7, note: "임시 설치 장비의 측정 차이도 의심" },
      { label: "쿠어스 필드 (덴버)", lo: -1.0, hi: -1.0, note: "투수·구장 동시 추정 시 −1.34 ~ −1.46" },
      { label: "앨버커키 (트리플A)", lo: -0.7, hi: -0.7 },
      { label: "솔트레이크 (트리플A)", lo: -0.65, hi: -0.5 },
      { label: "리노 (트리플A)", lo: -0.5, hi: -0.5 },
      { label: "새크라멘토 (트리플A)", lo: 0.56, hi: 0.56, note: "원인 미확인" },
      { label: "타코마 (트리플A)", lo: 0.6, hi: 0.7, note: "원인 미확인" },
    ],
    min: -3, max: 1, unit: "인치", ticks: [-3, -2, -1, 0, 1],
  });

  Charts.bars(document.getElementById("fig-bug"), {
    series: [{ name: "상관", color: c1 }],
    rows: [
      { label: "줄 순서로 붙였을 때", values: [0.396] },
      { label: "키로 병합한 뒤", values: [0.239] },
    ],
    max: 0.5, fmt: r3, ticks: 5, tickFmt: (v) => v.toFixed(1), labelW: 150, barH: 16,
  });

  Charts.bars(document.getElementById("fig-rel"), {
    series: [
      { name: "스피드건 수준 모델", color: cn },
      { name: "트래킹 모델", color: c1 },
      { name: "실제 결과 평균", color: c2 },
    ],
    rows: [
      { label: "MLB", values: [0.85, 0.90, 0.33] },
      { label: "트리플A", values: [0.84, 0.87, 0.27] },
    ],
    max: 1, fmt: (v) => v.toFixed(2), tickFmt: (v) => v.toFixed(2), labelW: 90, barH: 14,
  });

  Charts.forest(document.getElementById("fig-forest"), {
    rows: [
      { label: "처음 모델, K-BB%, MLB", est: 0.128, lo: 0.044, hi: 0.221, sig: true },
      { label: "처음 모델, K-BB%, 트리플A", est: 0.113, lo: 0.051, hi: 0.173, sig: true },
      { label: "처음 모델, 득점가치, MLB", est: 0.037, lo: -0.058, hi: 0.130, sig: false },
      { label: "처음 모델, 득점가치, 트리플A", est: 0.119, lo: 0.055, hi: 0.187, sig: true },
      { label: "개선 모델*, K-BB%, MLB", est: 0.154, lo: 0.088, hi: 0.218, sig: true },
      { label: "개선 모델*, K-BB%, 트리플A", est: 0.151, lo: 0.083, hi: 0.220, sig: true },
      { label: "개선 모델*, 득점가치, MLB", est: 0.099, lo: 0.026, hi: 0.171, sig: true },
      { label: "개선 모델*, 득점가치, 트리플A", est: 0.154, lo: 0.079, hi: 0.234, sig: true },
    ],
    min: -0.1, max: 0.3, labelW: 230,
  });

  Charts.bars(document.getElementById("fig-abs"), {
    series: [{ name: "순위 상관", color: c1 }],
    rows: [
      { label: "위치 습관 지표", values: [0.360] },
      { label: "지난 시즌 실제 득실", values: [0.212] },
    ],
    max: 0.5, fmt: r3, ticks: 5, tickFmt: (v) => v.toFixed(1), labelW: 150, barH: 16,
  });

  Charts.bars(document.getElementById("fig-logloss"), {
    series: [{ name: "득점 모델", color: c1 }, { name: "실점 모델", color: c2 }],
    rows: [
      { label: "CatBoost (선택)", values: [0.0481, 0.0148] },
      { label: "로지스틱 회귀 (기준선)", values: [0.0574, 0.0151] },
      { label: "XGBoost", values: [0.0707, 0.0217] },
    ],
    max: 0.08, fmt: (v) => v.toFixed(4), tickFmt: (v) => v.toFixed(2), labelW: 170, barH: 13,
  });

  Charts.dumbbell(document.getElementById("fig-ablation"), {
    aName: "트래킹 특성 없음", bName: "트래킹 특성 포함",
    rows: [
      { label: "유로 2020, 득점", a: 0.7998, b: 0.8005 },
      { label: "유로 2020, 실점", a: 0.8307, b: 0.8326 },
      { label: "월드컵 2022, 득점", a: 0.8430, b: 0.8468 },
      { label: "월드컵 2022, 실점", a: 0.8116, b: 0.8116 },
    ],
    min: 0.79, max: 0.85, ticks: [0.79, 0.80, 0.81, 0.82, 0.83, 0.84, 0.85],
  });
})();
