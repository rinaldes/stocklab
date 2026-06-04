import React, { useState, useEffect, useRef, useReducer } from 'react';

// --- GAME DATA & TYPES ---
const SECTOR_ORDER = ['consumer', 'tambang', 'keuangan', 'agrikultur'];
const SECTORS = {
  consumer: { key: 'consumer', name: 'Consumer', color: 'bg-blue-600', text: 'text-white', steps: [1, 2, 3, 4, 5, 6, 7, 8], defaultPrice: 5 },
  tambang: { key: 'tambang', name: 'Tambang', color: 'bg-red-600', text: 'text-white', steps: [2, 3, 5, 6, 8, 9], defaultPrice: 5 },
  keuangan: { key: 'keuangan', name: 'Keuangan', color: 'bg-yellow-500', text: 'text-black', steps: [1, 3, 4, 5, 6, 7, 9], defaultPrice: 5 },
  agrikultur: { key: 'agrikultur', name: 'Agrikultur', color: 'bg-green-600', text: 'text-white', steps: [1, 2, 4, 5, 6, 8, 9], defaultPrice: 5 },
};

let _cardId = 0;
const uid = () => `c_${++_cardId}`;

const SPECIAL_ECONOMIC_CARDS = [
  { type: 'resesi', name: 'Resesi', description: 'Terapkan efek ini sebelum kartu lainnya. Semua saham di atas harga awal turun 1 poin.' },
  { type: 'world_oil', name: 'World Oil Regulation', description: 'Tukar posisi kartu ini dengan kartu ekonomi di sektor Tambang. Saham Tambang naik 1 poin.' },
  { type: 'pajak_jalan', name: 'Pajak Jalan', description: 'Semua pemain membayar koin sesuai nomor urutan yang dimiliki.' },
  { type: 'restrukturisasi', name: 'Restrukturisasi Ekonomi', description: 'Kembalikan semua harga saham ke harga awal. Batalkan efek kartu lain.' },
  { type: 'extra_fee', name: 'Extra Fee', description: 'Semua pemain membayar 1 koin per kartu saham sektor ini yang dimiliki.' },
  { type: 'tax_amnesty', name: 'Tax Amnesty', description: 'Saham sektor ini naik 1 poin. Semua saham sektor lain naik 1 poin.' },
  { type: 'buyback', name: 'Buyback', description: 'Saham naik 1 poin. Semua pemilik harus menjualnya sekarang, lalu harga kembali ke awal.' },
  { type: 'penerbitan_saham', name: 'Penerbitan Saham Baru', description: 'Saham turun 1 poin. Semua pemilik mendapat 1 saham tambahan.' },
  { type: 'merger', name: 'Merger', description: 'Saham sektor ini dipengaruhi oleh kartu ekonomi di sebelah kanannya.' },
  { type: 'stimulus_ekonomi', name: 'Stimulus Ekonomi', description: 'Terapkan efek ini setelah kartu lainnya. Semua saham di bawah harga awal naik 1 poin.' },
];

const NORMAL_ECONOMIC = [
  { type: 'sideways', name: 'Sideways', description: 'Saham sektor ini tidak bergerak.', count: 3, color: 'blue' },
  { type: 'naik', name: 'Naik', description: 'Saham sektor ini naik 1 poin.', count: 5, color: 'green' },
  { type: 'dividen', name: 'Dividen', description: 'Semua pemain mendapat 1 koin per lembar saham ini.', count: 5, color: 'blue' },
  { type: 'melaju', name: 'Melaju', description: 'Saham sektor ini naik 2 poin.', count: 3, color: 'green' },
  { type: 'terjun', name: 'Terjun', description: 'Saham sektor ini turun 2 poin.', count: 4, color: 'red' },
  { type: 'anjlok', name: 'Anjlok', description: 'Saham sektor ini turun 1 poin.', count: 5, color: 'red' },
  { type: 'boom', name: 'Boom', description: 'Saham sektor ini naik 3 poin.', count: 1, color: 'green' },
];

function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildEconomicDecks() {
  const specials = shuffle(SPECIAL_ECONOMIC_CARDS.map(s => ({ id: uid(), ...s, isSpecial: true, color: 'purple' })));
  const normals = [];
  NORMAL_ECONOMIC.forEach(n => {
    for (let i = 0; i < n.count; i++) normals.push({ id: uid(), ...n, isSpecial: false });
  });
  const allNormals = shuffle(normals);

  const decks = { consumer: [], tambang: [], keuangan: [], agrikultur: [] };
  const specialCounts = shuffle([3, 3, 2, 2]); // 10 total distributed

  SECTOR_ORDER.forEach((sec, i) => {
    const sCards = specials.splice(0, specialCounts[i]).map(c => ({ ...c, sector: sec }));
    const nCards = allNormals.splice(0, 6 - specialCounts[i]).map(c => ({ ...c, sector: sec }));
    decks[sec] = shuffle([...sCards, ...nCards]);
  });
  return decks;
}

function buildActionDeck() {
  const cards = [];
  const add = (type, name, sector, desc, count) => {
    for (let i = 0; i < count; i++) cards.push({ id: uid(), type, name, sector, description: desc });
  }

  SECTOR_ORDER.forEach(sec => add('quickbuy', 'Quick Buy', sec, 'Ambil & simpan 2 kartu sekaligus. Giliran berakhir.', 1));
  add('quickbuy', 'Quick Buy', 'reksadana', 'Ambil & simpan 2 kartu sekaligus. Giliran berakhir.', 4);

  SECTOR_ORDER.forEach(sec => add('akuisisi', 'Akuisisi', sec, 'Ambil 1 saham pemain lain. Syarat: Anda punya >= saham tersebut.', 2));
  add('akuisisi', 'Akuisisi', 'reksadana', 'Ambil 1 reksa dana pemain lain.', 2);

  SECTOR_ORDER.forEach(sec => add('trading_fee', 'Trading Fee', sec, 'Bayar 1 koin/lembar, lalu jual semua saham ini.', 2));
  add('trading_fee', 'Trading Fee', 'reksadana', 'Bayar 1 koin/lembar, lalu jual semua reksa dana.', 4);

  SECTOR_ORDER.forEach(sec => add('rumor', 'Rumor', sec, 'Naik/turun saham ini s/d 2 poin (tanpa crash/split).', 3));
  add('rumor', 'Rumor', 'reksadana', 'Naik/turun reksa dana s/d 2 poin.', 2);

  SECTOR_ORDER.forEach(sec => add('info_bursa', 'Info Bursa', sec, 'Lihat kartu ekonomi teratas dari 2 saham, dapat +2 koin.', 4));
  return shuffle(cards);
}

const getReksadanaPrice = (state) => Math.floor((state.stockPrices.tambang + state.stockPrices.keuangan) / 2);

// --- GAME REDUCER ---
function gameReducer(state, action) {
  switch (action.type) {
    case 'START_GAME':
      return {
        phase: 'bidding', round: 1, currentPlayerIndex: 0,
        players: action.names.map((n, i) => ({
          id: i, name: n, coins: 15, orderCard: i + 1, debt: 0,
          stocks: { consumer: 0, tambang: 0, keuangan: 0, agrikultur: 0 }, reksadana: 0
        })),
        stockPrices: { consumer: 5, tambang: 5, keuangan: 5, agrikultur: 5 },
        splitTokens: { consumer: 0, tambang: 0, keuangan: 0, agrikultur: 0 },
        economicDecks: buildEconomicDecks(),
        actionDeck: buildActionDeck(),
        currentActionCards: [], bidding: {}, pendingAction: null,
        log: ['🎮 Permainan dimulai! Masuk ke Fase Bidding.'],
      };

    case 'SUBMIT_BID': {
      let newBidding = { ...state.bidding, [action.playerId]: action.amount };
      let nextIdx = state.currentPlayerIndex + 1;

      if (nextIdx >= state.players.length) {
        let s = { ...state, bidding: newBidding };
        // Sort by Bid DESC, then old Order ASC
        let sorted = [...s.players].sort((a, b) => {
          let bidA = newBidding[a.id] || 0;
          let bidB = newBidding[b.id] || 0;
          if (bidB !== bidA) return bidB - bidA;
          return a.orderCard - b.orderCard;
        });

        sorted.forEach((p, i) => {
          let sp = s.players.find(x => x.id === p.id);
          sp.coins = Math.max(0, sp.coins - (newBidding[p.id] || 0));
          sp.orderCard = i + 1;
        });

        s.players.sort((a, b) => a.orderCard - b.orderCard);
        s.currentActionCards = s.actionDeck.splice(0, s.players.length * 2);
        s.phase = 'action';
        s.currentPlayerIndex = 0;
        s.log.push(`📋 Bidding selesai. ${sorted[0].name} menjadi urutan 1.`);
        return s;
      }
      return { ...state, bidding: newBidding, currentPlayerIndex: nextIdx };
    }

    case 'TAKE_DEBT': {
      let sDebt = { ...state };
      let pDebt = sDebt.players.find(p => p.id === action.playerId);
      pDebt.coins += 10;
      pDebt.debt += 1;
      sDebt.log.push(`💳 ${pDebt.name} mengambil Utang (+10 koin).`);
      return sDebt;
    }

    case 'SELECT_ACTION':
      return { ...state, pendingAction: { step: 'CHOOSE_USE', card: action.card } };

    case 'CANCEL_ACTION':
      return { ...state, pendingAction: null };

    case 'UPDATE_PENDING':
      return { ...state, pendingAction: action.payload };

    case 'SAVE_ACTION': {
      let sSave = { ...state };
      let pSave = sSave.players[sSave.currentPlayerIndex];
      let cSave = action.card;
      if (cSave.sector === 'reksadana') pSave.reksadana++;
      else pSave.stocks[cSave.sector]++;
      sSave.currentActionCards = sSave.currentActionCards.filter(c => c.id !== cSave.id);
      sSave.log.push(`📦 ${pSave.name} menyimpan saham ${cSave.sector}.`);
      sSave.pendingAction = null;
      return advanceActionTurn(sSave);
    }

    case 'ACTIVATE_ACTION': {
      let cAct = action.card;
      const stepMap = {
        'quickbuy': 'QUICKBUY_SELECT', 'akuisisi': 'AKUISISI_FORM',
        'trading_fee': 'TRADING_FEE_FORM', 'rumor': 'RUMOR_FORM', 'info_bursa': 'INFO_BURSA_FORM'
      };
      return { ...state, pendingAction: { step: stepMap[cAct.type], card: cAct, selected: [] } };
    }

    case 'SUBMIT_QUICKBUY': {
      let sQb = { ...state };
      let pQb = sQb.players[sQb.currentPlayerIndex];
      action.selected.forEach(cid => {
        let card = sQb.currentActionCards.find(c => c.id === cid);
        if (card) {
          if (card.sector === 'reksadana') pQb.reksadana++;
          else pQb.stocks[card.sector]++;
          sQb.currentActionCards = sQb.currentActionCards.filter(c => c.id !== cid);
        }
      });
      sQb.currentActionCards = sQb.currentActionCards.filter(c => c.id !== action.card.id);
      sQb.log.push(`⚡ ${pQb.name} Quick Buy: mengambil ${action.selected.length} saham.`);
      sQb.pendingAction = null;
      return advanceActionTurn(sQb);
    }

    case 'SUBMIT_AKUISISI': {
      let sAk = { ...state };
      let pAk = sAk.players[sAk.currentPlayerIndex];
      let tAk = sAk.players.find(p => p.id === action.targetId);
      let secAk = action.sector;

      if (secAk === 'reksadana') {
        tAk.reksadana--; pAk.reksadana++;
        tAk.coins += Math.floor(getReksadanaPrice(sAk) / 2);
      } else {
        tAk.stocks[secAk]--; pAk.stocks[secAk]++;
        tAk.coins += Math.floor(sAk.stockPrices[secAk] / 2);
      }
      sAk.currentActionCards = sAk.currentActionCards.filter(c => c.id !== action.card.id);
      sAk.log.push(`🤝 ${pAk.name} mengakuisisi ${secAk} milik ${tAk.name}.`);
      sAk.pendingAction = null;
      return advanceActionTurn(sAk);
    }

    case 'SUBMIT_TRADING_FEE': {
      let sTf = { ...state };
      let pTf = sTf.players[sTf.currentPlayerIndex];
      let secTf = action.sector;
      let countTf = secTf === 'reksadana' ? pTf.reksadana : pTf.stocks[secTf];

      pTf.coins = Math.max(0, pTf.coins - countTf);
      pTf.coins += countTf * (secTf === 'reksadana' ? getReksadanaPrice(sTf) : sTf.stockPrices[secTf]);

      if (secTf === 'reksadana') pTf.reksadana = 0; else pTf.stocks[secTf] = 0;
      sTf.currentActionCards = sTf.currentActionCards.filter(c => c.id !== action.card.id);
      sTf.log.push(`💸 ${pTf.name} Trading Fee: Jual semua ${secTf}.`);
      sTf.pendingAction = null;
      return advanceActionTurn(sTf);
    }

    case 'SUBMIT_RUMOR': {
      let sRm = { ...state };
      let secRm = action.sector;
      let stepsRm = SECTORS[secRm].steps;
      let newIdx = stepsRm.indexOf(sRm.stockPrices[secRm]) + action.delta;
      sRm.stockPrices[secRm] = stepsRm[newIdx];
      sRm.currentActionCards = sRm.currentActionCards.filter(c => c.id !== action.card.id);
      sRm.log.push(`📢 ${sRm.players[sRm.currentPlayerIndex].name} Rumor: ${secRm} berubah menjadi ${stepsRm[newIdx]}.`);
      sRm.pendingAction = null;
      return advanceActionTurn(sRm);
    }

    case 'SUBMIT_INFO_BURSA': {
      let sIb = { ...state };
      sIb.players[sIb.currentPlayerIndex].coins += 2;
      sIb.currentActionCards = sIb.currentActionCards.filter(c => c.id !== action.card.id);
      sIb.log.push(`🔍 ${sIb.players[sIb.currentPlayerIndex].name} Info Bursa: +2 koin dan bocoran kartu.`);
      sIb.pendingAction = { step: 'INFO_BURSA_REVEAL', cards: action.sectors.map(sec => sIb.economicDecks[sec][0]) };
      return sIb;
    }

    case 'CLOSE_INFO_BURSA':
      return advanceActionTurn({ ...state, pendingAction: null });

    case 'SELL_STOCK': {
      let sSell = { ...state };
      let pSell = sSell.players[sSell.currentPlayerIndex];
      if (action.sector === 'reksadana') {
        pSell.reksadana -= action.amount;
        pSell.coins += action.amount * getReksadanaPrice(sSell);
      } else {
        pSell.stocks[action.sector] -= action.amount;
        pSell.coins += action.amount * sSell.stockPrices[action.sector];
      }
      sSell.log.push(`💰 ${pSell.name} menjual ${action.amount} ${action.sector}.`);
      return advanceSellTurn(sSell);
    }

    case 'PASS_SELL': {
      let sPass = { ...state };
      sPass.log.push(`⏭️ ${sPass.players[sPass.currentPlayerIndex].name} tidak menjual saham.`);
      return advanceSellTurn(sPass);
    }

    case 'PREPARE_ECONOMY': {
      let sEco = { ...state };
      let drawn = [];
      SECTOR_ORDER.forEach(sec => {
        if (sEco.economicDecks[sec].length > 0) {
          drawn.push({ sector: sec, card: sEco.economicDecks[sec].shift() });
        }
      });
      sEco.pendingAction = { step: 'ECONOMY_REVEAL', drawn };
      return sEco;
    }

    case 'APPLY_ECONOMY':
      return applyEconomyEvents(state, action.drawn);

    default: return state;
  }
}

function advanceActionTurn(s) {
  if (s.currentActionCards.length === 0) {
    s.phase = 'sell'; s.currentPlayerIndex = 0; s.log.push('🏪 Fase Aksi selesai. Masuk ke Fase Jual.');
  } else {
    s.currentPlayerIndex = (s.currentPlayerIndex + 1) % s.players.length;
  }
  return s;
}

function advanceSellTurn(s) {
  if (s.currentPlayerIndex >= s.players.length - 1) {
    s.phase = 'economy'; s.log.push('📈 Fase Jual selesai. Masuk ke Fase Ekonomi.');
  } else {
    s.currentPlayerIndex++;
  }
  return s;
}

function applyPriceChange(s, sector, delta) {
  let steps = SECTORS[sector].steps;
  let idx = steps.indexOf(s.stockPrices[sector]);
  let remaining = Math.abs(delta);
  let dir = delta > 0 ? 1 : -1;

  while (remaining > 0) {
    idx += dir;
    if (idx < 0) {
      s.log.push(`💀 CRASH ${SECTORS[sector].name}! Semua kartu kembali ke bank.`);
      s.players.forEach(p => p.stocks[sector] = 0);
      s.stockPrices[sector] = 5;
      idx = steps.indexOf(5);
    } else if (idx >= steps.length) {
      s.log.push(`✂️ SPLIT ${SECTORS[sector].name}! Semua saham digandakan.`);
      s.players.forEach(p => p.stocks[sector] *= 2);
      s.splitTokens[sector] = (s.splitTokens[sector] || 0) + 1;
      s.stockPrices[sector] = 5;
      idx = steps.indexOf(5);
    } else {
      s.stockPrices[sector] = steps[idx];
    }
    remaining--;
  }
}

function applyEcoEffect(s, sector, card) {
  s.log.push(`▶️ ${SECTORS[sector].name}: ${card.name}`);
  switch (card.type) {
    case 'naik': applyPriceChange(s, sector, 1); break;
    case 'melaju': applyPriceChange(s, sector, 2); break;
    case 'boom': applyPriceChange(s, sector, 3); break;
    case 'anjlok': applyPriceChange(s, sector, -1); break;
    case 'terjun': applyPriceChange(s, sector, -2); break;
    case 'dividen':
      s.players.forEach(p => { p.coins += p.stocks[sector]; });
      break;
    case 'extra_fee':
      s.players.forEach(p => { p.coins = Math.max(0, p.coins - p.stocks[sector]); });
      break;
    case 'tax_amnesty':
      applyPriceChange(s, sector, 1);
      SECTOR_ORDER.forEach(sec => { if (sec !== sector) applyPriceChange(s, sec, 1); });
      break;
    case 'buyback':
      applyPriceChange(s, sector, 1);
      s.players.forEach(p => {
        p.coins += p.stocks[sector] * s.stockPrices[sector];
        p.stocks[sector] = 0;
      });
      s.stockPrices[sector] = 5;
      break;
    case 'penerbitan_saham':
      applyPriceChange(s, sector, -1);
      s.players.forEach(p => { if (p.stocks[sector] > 0) p.stocks[sector] += 1; });
      break;
    case 'pajak_jalan':
      s.players.forEach(p => { p.coins = Math.max(0, p.coins - p.orderCard); });
      break;
    default: break; // sideways does nothing
  }
}

function applyEconomyEvents(state, drawn) {
  let s = JSON.parse(JSON.stringify(state));
  s.pendingAction = null;

  let oilIdx = drawn.findIndex(d => d.card.type === 'world_oil');
  if (oilIdx !== -1) {
    let tIdx = drawn.findIndex(d => d.sector === 'tambang');
    if (tIdx !== -1) {
      let temp = drawn[tIdx].card;
      drawn[tIdx].card = drawn[oilIdx].card;
      drawn[oilIdx].card = temp;
      s.log.push(`🛢️ World Oil: Mengambil alih efek kartu sektor Tambang.`);
      applyPriceChange(s, 'tambang', 1);
    }
  }

  if (drawn.some(d => d.card.type === 'resesi')) {
    s.log.push('🔴 Resesi! Semua saham > 5 turun 1 poin.');
    SECTOR_ORDER.forEach(sec => { if (s.stockPrices[sec] > 5) applyPriceChange(s, sec, -1); });
  }

  let rests = drawn.find(d => d.card.type === 'restrukturisasi');
  if (rests) {
    s.log.push('⚖️ Restrukturisasi! Semua harga kembali ke 5 (Batal efek lain).');
    SECTOR_ORDER.forEach(sec => s.stockPrices[sec] = 5);
  } else {
    let merger = drawn.find(d => d.card.type === 'merger');
    if (merger) {
      let mIdx = SECTOR_ORDER.indexOf(merger.sector);
      let nIdx = mIdx === 3 ? 2 : mIdx + 1;
      let nCard = drawn.find(d => d.sector === SECTOR_ORDER[nIdx])?.card;
      if (nCard) {
        s.log.push(`🔀 Merger: Sektor ${merger.sector} meniru efek ${nCard.name}.`);
        applyEcoEffect(s, merger.sector, nCard);
      }
    }
    drawn.forEach(d => {
      if (!['resesi', 'restrukturisasi', 'merger', 'stimulus_ekonomi'].includes(d.card.type)) {
        applyEcoEffect(s, d.sector, d.card);
      }
    });
  }

  if (drawn.some(d => d.card.type === 'stimulus_ekonomi')) {
    s.log.push('🟢 Stimulus! Semua saham < 5 naik 1 poin.');
    SECTOR_ORDER.forEach(sec => { if (s.stockPrices[sec] < 5) applyPriceChange(s, sec, 1); });
  }

  if (SECTOR_ORDER.reduce((acc, sec) => acc + s.economicDecks[sec].length, 0) === 0) {
    s.phase = 'end';
  } else {
    s.phase = 'bidding'; s.round++; s.bidding = {}; s.currentPlayerIndex = 0;
  }
  return s;
}

// --- COMPONENTS ---
const Setup = ({ onStart }) => {
  const [names, setNames] = useState(['Pemain 1', 'Pemain 2', 'Pemain 3']);
  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-4">
      <h1 className="text-6xl font-black mb-8 text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-blue-500">STOCKLAB</h1>
      <div className="bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-2xl max-w-md w-full">
        <h2 className="text-xl mb-6 font-bold text-slate-300">Daftar Pemain ({names.length}/5)</h2>
        {names.map((n, i) => (
          <div key={i} className="flex mb-3">
            <input value={n} onChange={e => { let nn = [...names]; nn[i] = e.target.value; setNames(nn); }} className="flex-1 p-3 rounded-l-lg bg-slate-800 text-white border border-slate-700 outline-none focus:border-blue-500 transition-colors" />
            <button onClick={() => setNames(names.filter((_, idx) => idx !== i))} className="bg-red-500/20 text-red-500 px-4 rounded-r-lg font-bold hover:bg-red-500 hover:text-white transition-colors">✕</button>
          </div>
        ))}
        {names.length < 5 && <button onClick={() => setNames([...names, `Pemain ${names.length + 1}`])} className="w-full mt-2 border border-slate-700 text-slate-400 py-3 rounded-lg hover:bg-slate-800 transition-colors">+ Tambah Pemain</button>}
        <button disabled={names.length < 2} onClick={() => onStart(names)} className="w-full mt-8 bg-gradient-to-r from-green-500 to-emerald-600 py-4 rounded-xl font-bold text-lg hover:from-green-400 hover:to-emerald-500 disabled:opacity-50 transition-all shadow-lg shadow-green-900/50">MULAI PERMAINAN</button>
      </div>
    </div>
  );
};

const SectorCard = ({ sec, state }) => {
  const sDef = SECTORS[sec];
  const price = state.stockPrices[sec];
  return (
    <div className={`p-4 rounded-2xl flex flex-col shadow-xl ${sDef.color} ${sDef.text} relative overflow-hidden`}>
      <div className="flex justify-between items-center mb-4 relative z-10">
        <h3 className="font-bold text-lg uppercase tracking-widest">{sDef.name}</h3>
        {state.splitTokens[sec] > 0 && <span className="bg-yellow-400 text-black text-[10px] px-2 py-1 rounded-full font-bold shadow-md">SPLIT x{state.splitTokens[sec]}</span>}
      </div>
      <div className="flex flex-wrap gap-2 mb-6 relative z-10">
        {sDef.steps.map(s => (
          <div key={s} className={`w-8 h-8 flex items-center justify-center rounded-full text-sm font-bold transition-all duration-300 ${s === price ? 'bg-white text-black ring-4 ring-yellow-400/80 scale-110 shadow-lg' : 'bg-black/20 text-white/80'}`}>
            {s}
          </div>
        ))}
      </div>
      <div className="mt-auto bg-black/20 p-3 rounded-xl text-xs flex justify-between items-center font-medium relative z-10">
        <span>Kartu Ekonomi:</span>
        <span className="font-mono bg-black/40 px-2 py-1 rounded-md">{state.economicDecks[sec].length} sisa</span>
      </div>
    </div>
  );
};

const BiddingView = ({ state, dispatch }) => {
  const p = state.players[state.currentPlayerIndex];
  const [bid, setBid] = useState(1);
  const [ready, setReady] = useState(false);

  if (!ready) return (
    <div className="flex flex-col items-center justify-center p-10 bg-slate-900 rounded-3xl border border-slate-800 shadow-2xl text-center">
      <h2 className="text-3xl mb-4 text-slate-200">Giliran <span className="font-bold text-white">{p.name}</span></h2>
      <p className="text-slate-500 mb-8 max-w-md">Silakan oper perangkat ke {p.name} untuk melakukan bidding rahasia.</p>
      <button className="bg-blue-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-500 transition-colors shadow-lg shadow-blue-900/50" onClick={() => setReady(true)}>Saya {p.name}</button>
    </div>
  );

  const maxBid = Math.max(0, p.coins);
  return (
    <div className="flex flex-col items-center justify-center p-10 bg-slate-900 rounded-3xl border border-slate-800 shadow-2xl">
      <h2 className="text-2xl mb-2 text-slate-300">Lelang Urutan: <span className="font-bold text-white">{p.name}</span></h2>
      <p className="text-slate-400 mb-8">Koin tersedia: <span className="font-bold text-yellow-400">{p.coins} 🪙</span></p>

      <input type="range" min={Math.min(1, maxBid)} max={maxBid} value={bid} onChange={e => setBid(parseInt(e.target.value))} className="w-full max-w-md accent-blue-500 mb-6" />
      <div className="text-6xl font-black mb-10 text-blue-400">{bid} <span className="text-2xl text-slate-500 font-medium">Koin</span></div>

      <button className="bg-green-600 px-10 py-4 rounded-2xl font-bold text-xl hover:bg-green-500 transition-colors shadow-lg shadow-green-900/50" onClick={() => {
        dispatch({ type: 'SUBMIT_BID', playerId: p.id, amount: bid });
        setReady(false); setBid(1);
      }}>Konfirmasi Bid</button>
    </div>
  );
};

const SellPhaseView = ({ state, dispatch }) => {
  const p = state.players[state.currentPlayerIndex];
  const [sec, setSec] = useState('consumer');
  const [amt, setAmt] = useState(0);
  const max = sec === 'reksadana' ? p.reksadana : p.stocks[sec];

  useEffect(() => setAmt(0), [sec]);

  return (
    <div className="bg-slate-900 p-8 rounded-3xl border border-slate-800 shadow-xl flex flex-col gap-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Fase Jual: <span className="text-green-400">{p.name}</span></h2>
        <span className="bg-slate-800 px-4 py-2 rounded-lg font-bold text-yellow-400 shadow-inner">🪙 {p.coins}</span>
      </div>
      <div className="flex flex-col md:flex-row gap-4">
        <select value={sec} onChange={e => setSec(e.target.value)} className="p-4 bg-slate-800 border border-slate-700 rounded-xl text-white flex-1 outline-none focus:border-blue-500 transition-colors appearance-none font-medium">
          {SECTOR_ORDER.map(s => <option key={s} value={s}>{SECTORS[s].name} (Dimiliki: {p.stocks[s]})</option>)}
          <option value="reksadana">Reksadana (Dimiliki: {p.reksadana})</option>
        </select>
        <div className="flex items-center gap-2 bg-slate-800 border border-slate-700 rounded-xl px-4">
          <span className="text-slate-400 text-sm font-medium">Jumlah:</span>
          <input type="number" min="0" max={max} value={amt} onChange={e => setAmt(Math.min(max, Math.max(0, parseInt(e.target.value || 0))))} className="p-2 bg-transparent text-white w-20 text-center font-bold text-xl outline-none" />
        </div>
      </div>
      <div className="flex gap-4 mt-2">
        <button disabled={amt === 0} onClick={() => { dispatch({ type: 'SELL_STOCK', sector: sec, amount: amt }); setAmt(0); }} className="bg-green-600 text-white py-4 rounded-xl flex-1 font-bold text-lg hover:bg-green-500 disabled:opacity-50 disabled:hover:bg-green-600 transition-colors shadow-lg shadow-green-900/30">Jual ({amt * (sec === 'reksadana' ? getReksadanaPrice(state) : state.stockPrices[sec])} Koin)</button>
        <button onClick={() => dispatch({ type: 'PASS_SELL' })} className="bg-slate-700 text-slate-300 py-4 rounded-xl flex-1 font-bold text-lg hover:bg-slate-600 transition-colors">Lewati</button>
      </div>
    </div>
  );
};

const ActionModal = ({ state, dispatch }) => {
  const pa = state.pendingAction;
  if (!pa) return null;

  const ModalShell = ({ children }) => (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 p-8 rounded-3xl max-w-lg w-full border border-slate-700 shadow-2xl flex flex-col items-center text-center">
        {children}
      </div>
    </div>
  );

  if (pa.step === 'CHOOSE_USE') return (
    <ModalShell>
      <h2 className="text-3xl font-black mb-6">Pilih Aksi</h2>
      <div className="w-full bg-slate-800 border border-slate-700 rounded-2xl p-6 mb-8 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-1 h-full bg-blue-500"></div>
        <div className="text-xs font-bold text-blue-400 uppercase tracking-widest mb-1">{pa.card.sector}</div>
        <div className="text-2xl font-bold mb-3">{pa.card.name}</div>
        <div className="text-sm text-slate-400 leading-relaxed">{pa.card.description}</div>
      </div>
      <div className="flex flex-col sm:flex-row gap-4 w-full">
        <button onClick={() => dispatch({ type: 'SAVE_ACTION', card: pa.card })} className="flex-1 bg-green-600 py-4 rounded-xl font-bold hover:bg-green-500 transition-colors shadow-lg shadow-green-900/30 text-lg">Simpan Saja</button>
        <button onClick={() => dispatch({ type: 'ACTIVATE_ACTION', card: pa.card })} className="flex-1 bg-blue-600 py-4 rounded-xl font-bold hover:bg-blue-500 transition-colors shadow-lg shadow-blue-900/30 text-lg">Aktifkan Efek</button>
      </div>
      <button onClick={() => dispatch({ type: 'CANCEL_ACTION' })} className="mt-6 text-slate-500 hover:text-white transition-colors font-medium">Batal</button>
    </ModalShell>
  );

  if (pa.step === 'ECONOMY_REVEAL') return (
    <ModalShell>
      <h3 className="text-3xl font-black text-red-500 mb-2">Pasar Berubah!</h3>
      <p className="text-slate-400 mb-8">Kartu ekonomi ronde ini telah terbuka.</p>
      <div className="grid grid-cols-2 gap-4 w-full mb-8">
        {pa.drawn.map((d, i) => (
          <div key={i} className={`p-4 rounded-xl border-t-4 bg-slate-800 text-left ${d.card.isSpecial ? 'border-purple-500 bg-purple-900/10' : 'border-blue-500'}`}>
            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">{SECTORS[d.sector].name}</div>
            <div className={`font-bold text-lg leading-tight mb-2 ${d.card.isSpecial ? 'text-purple-400' : 'text-slate-200'}`}>{d.card.name}</div>
            <div className="text-xs text-slate-400 leading-relaxed">{d.card.description}</div>
          </div>
        ))}
      </div>
      <button className="w-full bg-red-600 py-4 rounded-xl font-bold text-lg hover:bg-red-500 transition-colors shadow-lg shadow-red-900/30" onClick={() => dispatch({ type: 'APPLY_ECONOMY', drawn: pa.drawn })}>Terapkan & Lanjut</button>
    </ModalShell>
  );

  const FormShell = ({ title, isValid, onSubmit, children }) => (
    <ModalShell>
      <h3 className="text-2xl font-bold mb-6 w-full text-left">{title}</h3>
      <div className="w-full flex flex-col gap-5 text-left mb-8">{children}</div>
      <div className="flex gap-4 w-full">
        <button onClick={() => dispatch({ type: 'CANCEL_ACTION' })} className="flex-1 bg-slate-800 py-3 rounded-xl font-bold text-slate-300 hover:bg-slate-700 transition-colors">Batal</button>
        <button disabled={!isValid} onClick={onSubmit} className="flex-1 bg-blue-600 py-3 rounded-xl font-bold hover:bg-blue-500 disabled:opacity-50 transition-colors">Terapkan</button>
      </div>
    </ModalShell>
  );

  if (pa.step === 'QUICKBUY_SELECT') {
    const avail = state.currentActionCards.filter(c => c.id !== pa.card.id);
    const maxSel = Math.min(2, avail.length);
    const isSel = id => pa.selected.includes(id);
    const toggle = id => {
      let n = [...pa.selected];
      if (isSel(id)) n = n.filter(x => x !== id); else if (n.length < maxSel) n.push(id);
      dispatch({ type: 'UPDATE_PENDING', payload: { ...pa, selected: n } });
    };
    return (
      <FormShell title={`Pilih ${maxSel} Kartu`} isValid={pa.selected.length === maxSel} onSubmit={() => dispatch({ type: 'SUBMIT_QUICKBUY', selected: pa.selected, card: pa.card })}>
        <div className="grid grid-cols-2 gap-3 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
          {avail.map(c => (
            <div key={c.id} onClick={() => toggle(c.id)} className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${isSel(c.id) ? 'border-green-500 bg-green-900/20 shadow-inner' : 'border-slate-700 bg-slate-800/50 hover:bg-slate-800'}`}>
              <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">{c.sector}</div>
              <div className="font-bold text-sm leading-tight text-slate-300">{c.name}</div>
            </div>
          ))}
        </div>
      </FormShell>
    );
  }

  if (pa.step === 'AKUISISI_FORM') {
    const p = state.players[state.currentPlayerIndex];
    const [targetId, setTargetId] = useState(state.players.find(x => x.id !== p.id)?.id);
    const [sec, setSec] = useState('consumer');
    const t = state.players.find(x => x.id === targetId);
    const valid = t && (sec === 'reksadana' ? t.reksadana > 0 : (t.stocks[sec] > 0 && p.stocks[sec] >= t.stocks[sec]));
    return (
      <FormShell title="Akuisisi Saham" isValid={valid} onSubmit={() => dispatch({ type: 'SUBMIT_AKUISISI', targetId, sector: sec, card: pa.card })}>
        <div className="flex flex-col gap-2">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Target Pemain</label>
          <select value={targetId} onChange={e => setTargetId(parseInt(e.target.value))} className="p-3 bg-slate-800 border border-slate-700 rounded-lg text-white font-medium outline-none">
            {state.players.filter(x => x.id !== p.id).map(x => <option key={x.id} value={x.id}>{x.name}</option>)}
          </select>
        </div>
        <div className="flex flex-col gap-2">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Sektor</label>
          <select value={sec} onChange={e => setSec(e.target.value)} className="p-3 bg-slate-800 border border-slate-700 rounded-lg text-white font-medium outline-none">
            {SECTOR_ORDER.map(s => <option key={s} value={s}>{SECTORS[s].name} (Anda punya: {p.stocks[s]})</option>)}
            <option value="reksadana">Reksadana (Anda punya: {p.reksadana})</option>
          </select>
        </div>
        {!valid && <div className="text-xs text-red-400 mt-2 p-3 bg-red-900/20 rounded-lg border border-red-900/50">Syarat gagal: Target tidak punya saham ini, atau saham Anda kurang dari target.</div>}
      </FormShell>
    );
  }

  if (pa.step === 'TRADING_FEE_FORM') {
    const p = state.players[state.currentPlayerIndex];
    const [sec, setSec] = useState('consumer');
    const fee = sec === 'reksadana' ? p.reksadana : p.stocks[sec];
    return (
      <FormShell title="Bayar & Jual Semua" isValid={true} onSubmit={() => dispatch({ type: 'SUBMIT_TRADING_FEE', sector: sec, card: pa.card })}>
        <select value={sec} onChange={e => setSec(e.target.value)} className="p-3 bg-slate-800 border border-slate-700 rounded-lg text-white w-full outline-none">
          {SECTOR_ORDER.map(s => <option key={s} value={s}>{SECTORS[s].name} (Dimiliki: {p.stocks[s]})</option>)}
          <option value="reksadana">Reksadana (Dimiliki: {p.reksadana})</option>
        </select>
        <div className="bg-yellow-900/20 border border-yellow-700/50 p-4 rounded-xl flex justify-between items-center mt-2">
          <span className="text-yellow-500 font-medium text-sm">Fee dibayarkan:</span>
          <span className="font-bold text-yellow-400 text-lg">🪙 {fee}</span>
        </div>
      </FormShell>
    );
  }

  if (pa.step === 'RUMOR_FORM') {
    const [sec, setSec] = useState('consumer');
    const [delta, setDelta] = useState(1);
    const steps = SECTORS[sec]?.steps;
    const valid = steps && steps.indexOf(state.stockPrices[sec]) + delta >= 0 && steps.indexOf(state.stockPrices[sec]) + delta < steps.length;
    return (
      <FormShell title="Sebar Rumor" isValid={valid} onSubmit={() => dispatch({ type: 'SUBMIT_RUMOR', sector: sec, delta, card: pa.card })}>
        <select value={sec} onChange={e => setSec(e.target.value)} className="p-3 bg-slate-800 border border-slate-700 rounded-lg text-white w-full outline-none mb-2">
          {SECTOR_ORDER.map(s => <option key={s} value={s}>{SECTORS[s].name}</option>)}
        </select>
        <div className="grid grid-cols-4 gap-2">
          {[-2, -1, 1, 2].map(v => (
            <button key={v} onClick={() => setDelta(v)} className={`py-3 rounded-lg font-bold border transition-colors ${delta === v ? (v > 0 ? 'bg-green-600/30 border-green-500 text-green-400' : 'bg-red-600/30 border-red-500 text-red-400') : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'}`}>
              {v > 0 ? `+${v}` : v}
            </button>
          ))}
        </div>
        {!valid && <p className="text-xs text-red-400 mt-2">Perubahan ini akan memicu Crash/Split (Dilarang).</p>}
      </FormShell>
    );
  }

  if (pa.step === 'INFO_BURSA_FORM') {
    const [sel, setSel] = useState([]);
    const toggle = s => { if (sel.includes(s)) setSel(sel.filter(x => x !== s)); else if (sel.length < 2) setSel([...sel, s]); };
    return (
      <FormShell title="Info Bursa (+2 Koin)" isValid={sel.length === 2} onSubmit={() => dispatch({ type: 'SUBMIT_INFO_BURSA', sectors: sel, card: pa.card })}>
        <p className="text-sm text-slate-400 mb-2">Pilih 2 sektor untuk diintip kartu ekonominya:</p>
        <div className="grid grid-cols-2 gap-3">
          {SECTOR_ORDER.map(s => (
            <button key={s} onClick={() => toggle(s)} className={`py-3 rounded-lg font-bold border transition-colors ${sel.includes(s) ? 'bg-blue-600/30 border-blue-500 text-blue-400' : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'}`}>
              {SECTORS[s].name}
            </button>
          ))}
        </div>
      </FormShell>
    );
  }

  if (pa.step === 'INFO_BURSA_REVEAL') return (
    <ModalShell>
      <h3 className="text-2xl font-bold mb-2">Bocoran Pasar</h3>
      <p className="text-slate-400 mb-6">Informasi eksklusif hanya untuk Anda.</p>
      <div className="flex gap-4 w-full mb-8">
        {pa.cards.map((c, i) => (
          <div key={i} className={`flex-1 p-5 rounded-xl border-t-4 bg-slate-800 text-left ${c.isSpecial ? 'border-purple-500 bg-purple-900/10' : 'border-slate-500'}`}>
            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">{SECTORS[c.sector].name}</div>
            <div className={`font-bold text-lg leading-tight mb-2 ${c.isSpecial ? 'text-purple-400' : 'text-slate-200'}`}>{c.name}</div>
          </div>
        ))}
      </div>
      <button className="w-full bg-blue-600 py-4 rounded-xl font-bold text-lg hover:bg-blue-500 transition-colors" onClick={() => dispatch({ type: 'CLOSE_INFO_BURSA' })}>Selesai</button>
    </ModalShell>
  );

  return null;
};

export default function App() {
  const [state, dispatch] = useReducer(gameReducer, { phase: 'setup' });

  if (state.phase === 'setup') return <Setup onStart={(names) => dispatch({ type: 'START_GAME', names })} />;

  if (state.phase === 'end') {
    const scores = state.players.map(p => {
      let sc = p.coins + p.reksadana * getReksadanaPrice(state) - p.debt * 13;
      SECTOR_ORDER.forEach(sec => sc += p.stocks[sec] * state.stockPrices[sec]);
      return { ...p, score: sc };
    }).sort((a, b) => b.score - a.score || a.orderCard - b.orderCard);

    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-4">
        <h1 className="text-5xl md:text-7xl font-black mb-12 text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-amber-600">HASIL AKHIR</h1>
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 max-w-2xl w-full shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-yellow-400 to-amber-600"></div>
          {scores.map((s, i) => (
            <div key={s.id} className={`flex justify-between items-center p-5 mb-3 rounded-2xl transition-all ${i === 0 ? 'bg-gradient-to-r from-yellow-500/20 to-amber-600/20 border border-yellow-500/50 scale-105 shadow-lg' : 'bg-slate-800'}`}>
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-xl ${i === 0 ? 'bg-yellow-500 text-yellow-900' : 'bg-slate-700 text-slate-400'}`}>{i + 1}</div>
                <div className="text-2xl font-bold">{s.name}</div>
              </div>
              <div className="text-2xl font-black text-yellow-400">{s.score} <span className="text-sm font-medium text-slate-400">Koin</span></div>
            </div>
          ))}
        </div>
        <button onClick={() => window.location.reload()} className="mt-12 text-slate-400 hover:text-white underline font-medium">Main Ulang</button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col font-sans selection:bg-blue-500/30">
      <header className="bg-slate-900/80 backdrop-blur-md border-b border-slate-800 p-4 flex flex-col md:flex-row md:justify-between items-center sticky top-0 z-20 shadow-xl gap-4">
        <div className="font-black text-2xl text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-blue-500 tracking-wider">STOCKLAB <span className="text-sm text-slate-500 font-bold ml-3 bg-slate-800 px-3 py-1 rounded-full border border-slate-700">Ronde {state.round}</span></div>
        <div className="flex flex-wrap justify-center gap-2 text-xs md:text-sm font-bold uppercase tracking-wider bg-slate-950 px-4 py-2 rounded-xl border border-slate-800">
          <span className={state.phase === 'bidding' ? 'text-blue-400' : 'text-slate-600'}>1. Bidding</span>
          <span className="text-slate-700 mx-1">❯</span>
          <span className={state.phase === 'action' ? 'text-blue-400' : 'text-slate-600'}>2. Aksi</span>
          <span className="text-slate-700 mx-1">❯</span>
          <span className={state.phase === 'sell' ? 'text-blue-400' : 'text-slate-600'}>3. Jual</span>
          <span className="text-slate-700 mx-1">❯</span>
          <span className={state.phase === 'economy' ? 'text-blue-400' : 'text-slate-600'}>4. Ekonomi</span>
        </div>
      </header>

      <div className="flex-1 flex flex-col xl:flex-row p-4 gap-6 overflow-hidden max-w-[1600px] w-full mx-auto">
        {/* LEFT PANEL: BOARD & ACTIONS */}
        <div className="w-full xl:w-8/12 flex flex-col gap-6">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 lg:gap-4">
            {SECTOR_ORDER.slice(0, 2).map(sec => <SectorCard key={sec} sec={sec} state={state} />)}
            <div className="p-4 rounded-2xl flex flex-col bg-gradient-to-br from-cyan-600 to-blue-700 text-white shadow-xl items-center justify-center text-center relative overflow-hidden col-span-2 lg:col-span-1 border border-cyan-500/30">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-16 translate-x-16 blur-2xl"></div>
              <h3 className="font-bold text-lg mb-2 uppercase tracking-widest relative z-10">Reksa Dana</h3>
              <div className="text-6xl font-black mb-2 drop-shadow-md relative z-10">{getReksadanaPrice(state)}</div>
              <div className="text-xs font-medium text-cyan-200 relative z-10 opacity-80">(Tambang + Keuangan) / 2</div>
            </div>
            {SECTOR_ORDER.slice(2, 4).map(sec => <SectorCard key={sec} sec={sec} state={state} />)}
          </div>

          <div className="flex-1 min-h-[300px]">
            {state.phase === 'bidding' && <BiddingView state={state} dispatch={dispatch} />}
            {state.phase === 'action' && (
              <div className="flex flex-col bg-slate-900 border border-slate-800 p-6 rounded-3xl h-full shadow-xl">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold">Fase Aksi</h2>
                  <div className="bg-slate-950 px-5 py-2 rounded-xl text-green-400 font-bold border border-green-900/50 shadow-inner flex items-center gap-3">
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                    Giliran: {state.players[state.currentPlayerIndex].name}
                  </div>
                </div>
                <div className="flex gap-4 overflow-x-auto pb-4 custom-scrollbar flex-1 items-start">
                  {state.currentActionCards.map(c => (
                    <div key={c.id} onClick={() => dispatch({ type: 'SELECT_ACTION', card: c })} className="min-w-[160px] w-[160px] h-[220px] bg-slate-800 border border-slate-700 text-slate-200 rounded-2xl p-4 flex flex-col cursor-pointer shadow-lg hover:-translate-y-2 hover:border-blue-500 hover:shadow-blue-900/20 transition-all shrink-0 group relative overflow-hidden">
                      <div className="absolute top-0 left-0 w-full h-1 bg-blue-500/50 group-hover:bg-blue-400 transition-colors"></div>
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{c.sector}</div>
                      <div className="font-bold text-lg leading-tight pb-3 border-b border-slate-700 mb-3 group-hover:text-blue-300 transition-colors">{c.name}</div>
                      <div className="text-[11px] text-slate-400 leading-relaxed overflow-y-auto custom-scrollbar flex-1">{c.description}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {state.phase === 'sell' && <SellPhaseView state={state} dispatch={dispatch} />}
            {state.phase === 'economy' && (
              <div className="bg-slate-900 border border-slate-800 p-10 rounded-3xl flex flex-col items-center justify-center h-full shadow-xl text-center">
                <h2 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-rose-600 mb-4">Fase Ekonomi</h2>
                <p className="mb-8 text-slate-400 max-w-md">Buka kartu ekonomi untuk melihat pergerakan pasar saham ronde ini.</p>
                <button onClick={() => dispatch({ type: 'PREPARE_ECONOMY' })} className="bg-gradient-to-r from-red-600 to-rose-700 px-10 py-5 rounded-2xl font-bold text-xl shadow-lg shadow-red-900/50 hover:scale-105 hover:from-red-500 hover:to-rose-600 transition-all">BUKA KARTU EKONOMI</button>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANEL: PLAYERS & LOG */}
        <div className="w-full xl:w-4/12 flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            {state.players.map((p, i) => {
              const isTurn = state.currentPlayerIndex === i && state.phase !== 'economy';
              return (
                <div key={p.id} className={`p-5 rounded-2xl border transition-all duration-300 ${isTurn ? 'bg-slate-800 border-green-500 shadow-lg shadow-green-900/10 scale-[1.02]' : 'bg-slate-900 border-slate-800 opacity-90'}`}>
                  <div className="flex justify-between items-center mb-4">
                    <div className="font-bold text-lg flex items-center gap-3">
                      <span className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-black ${isTurn ? 'bg-green-500 text-slate-900' : 'bg-slate-800 text-slate-500'}`}>{p.orderCard}</span>
                      {p.name}
                    </div>
                    <div className="font-black text-xl text-yellow-400 bg-yellow-900/20 px-3 py-1 rounded-lg">🪙 {p.coins}</div>
                  </div>
                  <div className="grid grid-cols-5 gap-2">
                    {[{ k: 'consumer', l: 'CONS', c: 'blue' }, { k: 'tambang', l: 'TAMB', c: 'red' }, { k: 'keuangan', l: 'KEUA', c: 'yellow' }, { k: 'agrikultur', l: 'AGRI', c: 'green' }].map(s => (
                      <div key={s.k} className={`flex flex-col items-center bg-${s.c}-900/20 border border-${s.c}-900/50 py-2 rounded-lg`}>
                        <span className={`text-[9px] font-bold text-${s.c}-400 mb-1`}>{s.l}</span>
                        <span className="font-black text-lg text-slate-200">{p.stocks[s.k]}</span>
                      </div>
                    ))}
                    <div className="flex flex-col items-center bg-cyan-900/20 border border-cyan-900/50 py-2 rounded-lg">
                      <span className="text-[9px] font-bold text-cyan-400 mb-1">REKS</span>
                      <span className="font-black text-lg text-slate-200">{p.reksadana}</span>
                    </div>
                  </div>
                  <div className="mt-4 flex gap-2">
                    {isTurn && state.phase !== 'bidding' && <button onClick={() => dispatch({ type: 'TAKE_DEBT', playerId: p.id })} className="flex-1 text-xs py-2 border border-red-500/30 text-red-400 rounded-lg hover:bg-red-500/10 transition-colors font-bold uppercase tracking-wider">Pinjam 10 Koin (Utang)</button>}
                    {p.debt > 0 && <div className="flex-1 flex items-center justify-center text-xs text-red-400 font-bold bg-red-900/20 border border-red-900/50 rounded-lg py-2 uppercase tracking-wider">💳 Utang: {p.debt}</div>}
                  </div>
                </div>
              )
            })}
          </div>

          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex-1 flex flex-col min-h-[250px] shadow-inner">
            <h3 className="font-bold text-slate-500 mb-3 uppercase text-xs tracking-widest border-b border-slate-800 pb-2">Log Peristiwa</h3>
            <div className="overflow-y-auto flex-1 flex flex-col gap-2 pr-2 custom-scrollbar">
              {state.log.map((l, i) => <div key={i} className="text-sm text-slate-300 py-1">{l}</div>)}
              <div ref={(el) => { el?.scrollIntoView({ behavior: "smooth" }) }} />
            </div>
          </div>
        </div>
      </div>
      <ActionModal state={state} dispatch={dispatch} />

      <style dangerouslySetInnerHTML={{
        __html: `
        .custom-scrollbar::-webkit-scrollbar { width: 6px; height: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: rgba(0,0,0,0.1); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.2); }
      `}} />
    </div>
  );
}