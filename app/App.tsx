"use client";

import { Hai, Meld, PlayerHand, ShantenCalculator, TILE, DiscardEvaluator, DiscardDetail, Melds } from 'mahjong_engine';
import { Hais } from 'mahjong_engine';
import { MachiCalculator } from 'mahjong_engine';
import { useState } from 'react';
import { useMemo } from 'react';

import './App.css';
import NakiButtons from './components/NakiButtons';
import TehaiView from './components/TehaiView';
import TehaiInputView from './components/TehaiInputView';
import ResultView from './components/ResultView';
import NakiView from './components/NakiView';
import SettingsView from './components/SettingsView';

import { AgariVal, BoolVal, Mode, CalcModeVal, OtherVal, resType, RiichiVal, Settings, WindVal } from './modules/TypeDefs';
import { MahjongAPIGetter } from './modules/MahjongAPIGetter';
import { MeldUtils } from './modules/MeldUtils';
import { MapSettingsToContext } from './modules/MapSettingsToContext';
import NoYakuModal from './components/NoYakuModal';
import NotenModal from './components/NotenModal';
import UkeireModal from './components/UkeireModal';
import UkeireResultView from './components/UkeireResultView';

function App() {
  const [hais, setHais] = useState<Hais>(new Hais());
  const [melds, setMelds] = useState<Melds>(new Melds());
  const [machiHais, setmachiHais] = useState<Hai[]>([]);
  const [result, setResult] = useState<resType>();
  const [loading, setLoading] = useState(false);
  const [showResult, setShowResult] = useState<boolean>(false);
  const [showUkeireResult, setshowUkeireResult] = useState<boolean>(false);
  const [ukeireDetails, setukeireDetails] = useState<DiscardDetail[]>([]);
  const [mode, setMode] = useState<Mode>(Mode.Normal);
  const [showSettings, setShowSettings] = useState(false);
  const [isMenzen, setIsMenzen] = useState<boolean>(true);
  const [hasKantsu, setHasKantsu] = useState<boolean>(false);
  const [agariHai, setAgariHai] = useState<Hai>(new Hai(TILE.BACK));
  const [nakiMode, setNakiMode] = useState({
    none: true,
    chi: false,
    pon: false,
    minkan: false,
    ankan: false
  });
  const [settings, setSettings] = useState<Settings>({
    agari: AgariVal.Ron,
    riichi: RiichiVal.None,
    ippatsu: BoolVal.False,
    playerwind: WindVal.EAST,
    roundwind: WindVal.EAST,
    other: OtherVal.None,
    dora: 0,
    calcmode: CalcModeVal.Tensuu
  });

  const HaiNum = 14 - (melds.length * 3);
  const canNaki = HaiNum - hais.length > 4;

  const allTiles = useMemo(() => {
    return [...Array.from({ length: 34 }, (_, i) => new Hai(i + 1)), new Hai(TILE.BACK)];
  }, []);

  const updateTensuuMode = (newHais: Hais) => {
    if (newHais.length === HaiNum) {
      setMode(Mode.Agari);
      return;
    }

    if (mode === Mode.Agari || mode === Mode.Noten) {
      setMode(Mode.Normal);
      setResult(undefined);
    }
  };

  const updateUkeireMode = (newHais: Hais) => {
    if (newHais.length === HaiNum) {
      setMode(Mode.Ukeire);
      return;
    }

    if (mode === Mode.Ukeire) {
      setMode(Mode.Normal);
    }
  }

  const updateMachiAndShanten = (newHais: Hais) => {
    if (newHais.length === HaiNum - 1) {
      const machiHais = new MachiCalculator(newHais)
        .calculate();

      setmachiHais(machiHais);

      if (machiHais.length === 0) {
        const shanten = new ShantenCalculator(newHais).calculate();
        if (shanten >= 1) setMode(Mode.Noten);
      }
    }
    else {
      setmachiHais([]);
    }
  }

  const updateHais = async (newHais: Hais) => {
    const sortedNewHais = newHais.sorted();

    if (settings.calcmode == CalcModeVal.Tensuu) {
      updateTensuuMode(sortedNewHais);
      updateMachiAndShanten(sortedNewHais);
    }
    else if (settings.calcmode == CalcModeVal.Ukeire) {
      updateUkeireMode(sortedNewHais);
    }
    setHais(sortedNewHais);
  };

  const showResultView = async (agariHaiId: number) => {
    setLoading(true);
    try {
      const agariHai = new Hai(agariHaiId);
      const ctx = new MapSettingsToContext(agariHai, settings).toContext();
      const data = await new MahjongAPIGetter("https://mahjong-api.daicharn.deno.net/calc", hais, melds, ctx).get();
      setResult(data);
      setShowResult(true);
      setAgariHai(agariHai);
    }
    finally {
      setLoading(false);
    }
  };

  const addMelds = (id: number) => {
    const newMeld: Meld = Meld.fromHaiId(id, MeldUtils.getMeldType(nakiMode));
    const nextMelds: Melds = Melds.fromMeld([...melds.toArray(), newMeld]);
    setMelds(nextMelds);
    setIsMenzen(new PlayerHand(hais, nextMelds).isMenzen());
    setHasKantsu(nextMelds.toArray().some(m => m.isKantsu()));

    const nextHaiNum = HaiNum - 3;
    const nextCanNaki = nextHaiNum - hais.length > 4;
    if (!nextCanNaki) {
      setMode(Mode.Normal);
      resetNakiMode();
    }
  };

  const removeMelds = (index: number) => {
    const nextMelds: Melds = new Melds(melds.toArray().toSpliced(index, 1));
    setMode(Mode.Normal);
    resetNakiMode();
    setResult(undefined);
    setmachiHais([]);
    setMelds(nextMelds);
    setIsMenzen(new PlayerHand(hais, nextMelds).isMenzen());
    setHasKantsu(nextMelds.toArray().some(m => m.isKantsu()));
  };

  const addHai = (id: number) => updateHais(hais.add(new Hai(id)));
  const removeHai = (id: number) => updateHais(hais.removeAt(new Hai(id)));

  const resetNakiMode = () => setNakiMode({
    none: true,
    chi: false,
    pon: false,
    minkan: false,
    ankan: false,
  });

  const resetAll = () => {
    setMode(Mode.Normal);
    resetNakiMode();
    setResult(undefined);
    setHais(new Hais());
    setMelds(new Melds());
    setmachiHais([]);
    setIsMenzen(true);
    setHasKantsu(false);
  };

  const updateSetting = (name: string, value: string | number) => {
    setSettings(prev => ({ ...prev, [name]: value }));
  };

  const setAndShowUkeire = (includeSpecial: boolean) => {
    const ukeire = new DiscardEvaluator(hais, includeSpecial).evaluate();
    ukeire.sort((a, b) => a.shanten - b.shanten);
    setukeireDetails(ukeire);
    setshowUkeireResult(true);
  }

  return (
    <div className="App">
      <TehaiView hais={hais} haiNum={HaiNum} onRemoveHai={removeHai} />
      <div className='input_items'>
        <TehaiInputView hais={hais} melds={melds} allTiles={allTiles} machiHais={machiHais} nakiMode={nakiMode} mode={mode} onAddHai={addHai} addMelds={addMelds} showResultView={showResultView} />
        <NakiButtons canNaki={canNaki} haiLength={hais.length} nakiMode={nakiMode} setMode={setMode} setNakiMode={setNakiMode} />
      </div>
      <NakiView melds={melds} allTiles={allTiles} removeMelds={removeMelds} />
      <SettingsView isMenzen={isMenzen} hasKantsu={hasKantsu} haiLength={hais.length} haiNum={HaiNum} settings={settings} showSettings={showSettings} setShowSettings={setShowSettings} setSettings={updateSetting} />
      <NotenModal hais={hais} mode={mode} />
      <NoYakuModal result={result} />
      <UkeireModal hais={hais} mode={mode} setAndShowUkeire={setAndShowUkeire} />
      <div className='reset_btn btn_item' onClick={() => resetAll()}><p>リセット</p></div>
      {showResult && <ResultView result={result} melds={melds} agariHai={agariHai} allTiles={allTiles} settings={settings} setShowResult={setShowResult} setMode={setMode} />}
      {(loading || showSettings) && <div className="overlay" onClick={() => setShowSettings(false)}></div>}
      {loading && <div className='loader'><div className="loader_icon"></div><p className='loader_text'>表示までしばらくお待ちください...</p></div>}
      {showUkeireResult && <UkeireResultView hais={hais} melds={melds} ukeireDetails={ukeireDetails} allTiles={allTiles} setshowUkeireResult={setshowUkeireResult} />}
      <div className={`hamburger ${showSettings && "open"}`} onClick={() => setShowSettings(!showSettings)}>
        <span></span><span></span><span></span>
      </div>
    </div>
  );
}

export default App;
