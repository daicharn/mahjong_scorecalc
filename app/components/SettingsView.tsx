import { useState } from "react";
import styles from './SettingsView.module.css';
import { AgariVal, BoolVal, CalcModeVal, OtherVal, Radio, RiichiVal, Settings, WindVal } from "../modules/TypeDefs";
import SettingRadioBtn from "./SettingsRadioBtn";
import SettingsStepper from "./SettingsStepper";

type Tab = "score" | "select";
type SettingsProps = {isMenzen: boolean, hasKantsu: boolean, haiLength: number, haiNum: number, settings: Settings, showSettings: boolean, setShowSettings: (isShow: boolean) => void, setSettings: (name: string, value: string | number) => void};

export default function SettingsView(props: SettingsProps){
    const [activeTab, setActiveTab] = useState<Tab>("score");

    const isTsumo = props.settings.agari === AgariVal.Tsumo;
    const isRon = props.settings.agari === AgariVal.Ron;
    
    const agariButtons: Radio[] = [
        {
        label: "ロン",
        value: AgariVal.Ron,
        disable: false
        },
        {
        label: "ツモ",
        value: AgariVal.Tsumo,
        disable: false
        }
    ]

    const riichiButtons: Radio[] = [
        {
            label: "なし",
            value: RiichiVal.None,
            disable: false
        },
        {
            label: "立直",
            value: RiichiVal.Riichi,
            disable: !props.isMenzen
        },
        {
            label: "ダブル立直",
            value: RiichiVal.Daburii,
            disable: !props.isMenzen
        }
    ]

    const ippatsuButtons: Radio[] = [
        {
            label: "なし",
            value: BoolVal.False,
            disable: false
        },
        {
            label: "あり",
            value: BoolVal.True,
            disable: false
        }
    ]

    const windButtons: Radio[] = [
        {
            label: "東",
            value: WindVal.EAST,
            disable: false
        },
        {
            label: "南",
            value: WindVal.SOUTH,
            disable: false
        },
        {
            label: "西",
            value: WindVal.WEST,
            disable: false
        },
        {
            label: "北",
            value: WindVal.NORTH,
            disable: false
        }
    ]
    
    const OtherButtons: Radio[] = [
        {
            label: "なし",
            value: OtherVal.None,
            disable: false
        },
        {
            label: "天和",
            value: OtherVal.Tenho,
            disable: isRon
        },
        {
            label: "地和",
            value: OtherVal.Chiho,
            disable: isRon
        },
        {
            label: "嶺上開花",
            value: OtherVal.Rinshan,
            disable: isRon || !props.hasKantsu
        },
        {
            label: "槍槓",
            value: OtherVal.chankan,
            disable: isTsumo
        },
        {
            label: "海底",
            value: OtherVal.haitei,
            disable: isRon
        },
        {
            label: "河底",
            value: OtherVal.houtei,
            disable: isTsumo
        }
    ]

    const CalcModeButtons: Radio[] = [
        {
            label: "点数",
            value: CalcModeVal.Tensuu,
            disable: false
        },
        {
            label: "受け入れ",
            value: CalcModeVal.Ukeire,
            disable: false
        }
    ]

    return (
      <div className={`${styles.settings_view} ${props.showSettings ? styles.open : ""}`}>
        <div className={styles.settings_panel}>
          <div>
            <div className={styles.tablist}>
              <button className={activeTab === "score" ? styles.active : ""} onClick={() => setActiveTab("score")}>点数計算詳細</button>
              <button className={activeTab === "select" ? styles.active : ""} onClick={() => setActiveTab("select")}>モード選択</button>
            </div>
            <div className={styles.radioList} style={activeTab === "score" ? {display: "block"} : {display: "none"}}>
              <SettingRadioBtn label={"アガリ"} name={"agari"} radio={agariButtons} onChange={props.setSettings} />
              <SettingRadioBtn label={"立直"} name={"riichi"} radio={riichiButtons} onChange={props.setSettings} />
              <SettingRadioBtn label={"一発"} name={"ippatsu"} radio={ippatsuButtons} hidden={props.settings.riichi === RiichiVal.None} onChange={props.setSettings} />
              <SettingRadioBtn label={"自風"} name={"playerwind"} radio={windButtons} onChange={props.setSettings} />
              <SettingRadioBtn label={"場風"} name={"roundwind"} radio={windButtons} onChange={props.setSettings} />
              <SettingRadioBtn label={"特殊役"} name={"other"} radio={OtherButtons} onChange={props.setSettings} />
              <SettingsStepper label={"ドラ"} name={"dora"} start={0} min={0} max={52} onChange={props.setSettings} />
            </div>
            <div className={styles.radioList} style={activeTab === "select" ? {display: "block"} : {display: "none"}}>
              <SettingRadioBtn label={"モード"} name={"calcmode"} radio={CalcModeButtons} onChange={props.setSettings} isLocked={props.haiNum - props.haiLength <= 1}/>
            </div>
          </div>
        </div>
        <div className={styles.settings_tab} onClick={() => props.setShowSettings(!props.showSettings)}>
        </div>
      </div>
    );
}