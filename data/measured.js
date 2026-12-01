// AutoEq ölçümlerinden otomatik üretildi (tools/build_measured.py). Elle düzenleme.
// o = [60, 230, 910, 3600, 14000 Hz] için yumuşatılmış dB düzeltmesi; src = kaynak model.
const MEASURED = {
  "airpods_pro": {
    "o": [
      0.5,
      -0.5,
      0.0,
      1.0,
      0.0
    ],
    "src": "AutoEq / HypetheSonics: Apple Airpods Pro 2"
  },
  "airpods_max": {
    "o": [
      -1.5,
      -1.0,
      -1.0,
      2.0,
      -2.0
    ],
    "src": "AutoEq / oratory1990: Apple AirPods Max"
  },
  "earpods": {
    "o": [
      3.0,
      0.0,
      0.5,
      0.0,
      -0.5
    ],
    "src": "AutoEq / Rtings: Apple EarPods"
  },
  "beats_pro": {
    "o": [
      0.0,
      1.5,
      0.0,
      -1.0,
      -0.5
    ],
    "src": "AutoEq / Rtings: Beats Studio Pro"
  },
  "beats_buds": {
    "o": [
      0.5,
      1.5,
      -1.5,
      0.0,
      0.5
    ],
    "src": "AutoEq / oratory1990: Beats Studio Buds"
  },
  "sony_xm5": {
    "o": [
      -2.0,
      -2.0,
      1.5,
      0.5,
      2.0
    ],
    "src": "AutoEq / oratory1990: Sony WH-1000XM5"
  },
  "sony_wf": {
    "o": [
      0.0,
      -1.0,
      0.5,
      0.5,
      1.0
    ],
    "src": "AutoEq / oratory1990: Sony WF-1000XM5"
  },
  "sony_budget": {
    "o": [
      -1.5,
      -2.0,
      1.5,
      0.5,
      1.5
    ],
    "src": "AutoEq / Rtings: Sony WH-CH720N"
  },
  "sony_7506": {
    "o": [
      0.5,
      0.5,
      0.5,
      -1.5,
      1.5
    ],
    "src": "AutoEq / oratory1990: Sony MDR-7506"
  },
  "bose_qc": {
    "o": [
      -1.0,
      -0.5,
      0.5,
      -0.5,
      -2.0
    ],
    "src": "AutoEq / oratory1990: Bose QuietComfort 45"
  },
  "bose_buds": {
    "o": [
      -1.5,
      0.0,
      1.0,
      -1.5,
      2.0
    ],
    "src": "AutoEq / Rtings: Bose QuietComfort Earbuds II"
  },
  "sennheiser_m4": {
    "o": [
      -3.5,
      -1.5,
      1.0,
      1.0,
      0.0
    ],
    "src": "AutoEq / oratory1990: Sennheiser Momentum 4 Wireless"
  },
  "sennheiser_tw": {
    "o": [
      -1.0,
      -1.0,
      -0.5,
      1.5,
      -2.0
    ],
    "src": "AutoEq / oratory1990: Sennheiser Momentum True Wireless 3"
  },
  "sennheiser_hd6": {
    "o": [
      1.5,
      0.0,
      -0.5,
      0.0,
      -1.5
    ],
    "src": "AutoEq / oratory1990: Sennheiser HD 560S"
  },
  "samsung_buds": {
    "o": [
      -0.5,
      -0.5,
      0.0,
      0.0,
      -1.5
    ],
    "src": "AutoEq / oratory1990: Samsung Galaxy Buds2 Pro"
  },
  "samsung_buds_fe": {
    "o": [
      -2.5,
      -0.5,
      0.5,
      0.0,
      1.5
    ],
    "src": "AutoEq / Rtings: Samsung Galaxy Buds FE"
  },
  "jbl_hp": {
    "o": [
      -2.0,
      -0.5,
      1.0,
      -0.5,
      -0.5
    ],
    "src": "AutoEq / Rtings: JBL Tune 760NC"
  },
  "jbl_quantum": {
    "o": [
      -1.5,
      -0.5,
      0.0,
      0.5,
      -2.0
    ],
    "src": "AutoEq / Rtings: JBL Quantum 400"
  },
  "anker_q45": {
    "o": [
      -1.0,
      0.5,
      -0.5,
      0.0,
      0.5
    ],
    "src": "AutoEq / Rtings: Anker Soundcore Space Q45"
  },
  "marshall_hp": {
    "o": [
      0.0,
      0.5,
      1.0,
      -1.0,
      -3.0
    ],
    "src": "AutoEq / Rtings: Marshall MID ANC"
  },
  "huawei_buds": {
    "o": [
      0.0,
      0.5,
      -0.5,
      0.0,
      -1.5
    ],
    "src": "AutoEq / oratory1990: Huawei Freebuds Pro 2"
  },
  "nothing_ear": {
    "o": [
      0.0,
      0.5,
      0.5,
      -0.5,
      -2.0
    ],
    "src": "AutoEq / Rtings: Nothing ear (2)"
  },
  "oneplus_buds": {
    "o": [
      -1.5,
      -0.5,
      0.5,
      0.0,
      -2.5
    ],
    "src": "AutoEq / Rtings: OnePlus Buds Pro 2"
  },
  "jabra_elite": {
    "o": [
      -1.5,
      0.0,
      0.5,
      0.0,
      -2.0
    ],
    "src": "AutoEq / Rtings: Jabra Elite 10"
  },
  "skullcandy": {
    "o": [
      -0.5,
      -0.5,
      1.5,
      0.5,
      -3.0
    ],
    "src": "AutoEq / Rtings: Skullcandy Crusher Evo"
  },
  "at_m50x": {
    "o": [
      -0.5,
      -0.5,
      0.0,
      0.5,
      -2.0
    ],
    "src": "AutoEq / oratory1990: Audio-Technica ATH-M50x"
  },
  "beyer_dt": {
    "o": [
      -1.5,
      0.5,
      0.0,
      0.5,
      -2.5
    ],
    "src": "AutoEq / oratory1990: Beyerdynamic DT 770 Pro"
  },
  "akg_k": {
    "o": [
      -0.5,
      -0.5,
      0.0,
      1.0,
      1.0
    ],
    "src": "AutoEq / oratory1990: AKG K371"
  },
  "gaming_hp": {
    "o": [
      -0.5,
      -1.5,
      2.0,
      0.0,
      -0.5
    ],
    "src": "AutoEq / crinacle: Razer BlackShark V2 Pro"
  }
};
