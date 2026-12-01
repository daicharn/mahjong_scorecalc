import { BlockDivider, DiscardDetail, Hai, Hais, Meld, PlayerContext, PlayerHand, ScoreResolver, ScoreResult, TILE, YakuChecker, YakuContext, YakuDetails } from "mahjong_engine";
import styles from "./UkeireResultView.module.css";
import { Fragment } from "react/jsx-runtime";

type TypeUkeireResult = { hais: Hais, melds: Meld[], ukeireDetails: DiscardDetail[], allTiles: Hai[], setshowUkeireResult: (isShow: boolean) => void }

function calcScore(hais: Hais, melds: Meld[], haiNum: number): ScoreResult {
    const haisUkeire = [...hais, new Hai(haiNum)];
    const hand = new PlayerHand(haisUkeire, melds);
    const ctx = new PlayerContext({ agariHai: new Hai(haiNum), isTsumo: false, playerWind: TILE.WIND.EAST, roundWind: TILE.WIND.EAST });
    const blocks = new BlockDivider(haisUkeire).divide();
    let contextMax: YakuContext = new YakuContext(hand, ctx, blocks[0]!);
    let detailsMax: YakuDetails = new YakuChecker(contextMax).check();
    let scoreResultMax: ScoreResult = new ScoreResolver(contextMax, detailsMax).resolve();;
    for (let i = 1; i < blocks.length; i++) {
        const context = new YakuContext(hand, ctx, blocks[i]);
        const yakuMap = new YakuChecker(context).check();
        const scoreResult = new ScoreResolver(context, yakuMap).resolve();

        const isHighHan = scoreResultMax.han < scoreResult.han;
        const isSameHan = scoreResultMax.han === scoreResult.han;
        const isHighFu = scoreResultMax.fuBasic < scoreResult.fuBasic;
        if (isHighHan || (isSameHan && isHighFu)) {
            contextMax = context;
            detailsMax = yakuMap;
            scoreResultMax = scoreResult;
        }
    }

    return scoreResultMax;
}

export default function UkeireResultView(props: TypeUkeireResult) {
    const minShanten = Math.min(...props.ukeireDetails.map(d => d.shanten));
    let prevShanten = minShanten;
    return (
        <>
            <div className={styles.overlay}></div>
            <div className={styles.ukeire_result_view}>
                <div className={styles.close_btn} onClick={() => props.setshowUkeireResult(false)}>
                    <span></span><span></span>
                </div>
                <table className={`${styles.ukeire_result_table}`}>
                    <thead>
                        <tr className={styles.tr_header}>
                            <th>打牌</th>
                            <th>向聴</th>
                            <th>受け入れ</th>
                            <th>有効牌</th>
                        </tr>
                    </thead>
                    <tbody>
                        {props.ukeireDetails.map((discardDetail, index) => {
                            const haisAfterDiscard = new Hais(props.hais.ids);
                            haisAfterDiscard.remove(discardDetail.haiId);
                            const sameShanten = prevShanten === discardDetail.shanten;
                            prevShanten = discardDetail.shanten;
                            return (
                                <Fragment key={index}>
                                    {sameShanten ? "" : <tr><th colSpan={4} className={styles.th_return}>シャンテン戻し</th></tr>}
                                    <tr>
                                        <td><img className={styles.hai_image} src={"images/" + props.allTiles[discardDetail.haiId - 1].imageUrl}></img></td>
                                        <td>{discardDetail.shanten === 0 ? "聴牌" : discardDetail.shanten}</td>
                                        <td>{discardDetail.ukeireCount}</td>
                                        <td className={styles.td_yuukouhai}>
                                            {discardDetail.ukeireDetails.map((ukeireDetail, index) => {
                                                if (discardDetail.shanten >= 1) {
                                                    return (
                                                        <div key={index}>
                                                            <img className={styles.hai_image} src={"images/" + props.allTiles[ukeireDetail.hai - 1].imageUrl}></img>
                                                            <p>{ukeireDetail.count}</p>
                                                        </div>
                                                    )
                                                }
                                                const scoreResult = calcScore(haisAfterDiscard, props.melds, ukeireDetail.hai);
                                                return (
                                                    <div key={index}>
                                                        <img className={styles.hai_image} src={"images/" + props.allTiles[ukeireDetail.hai - 1].imageUrl}></img>
                                                        <p>{ukeireDetail.count}</p>
                                                        {discardDetail.shanten <= 0 ? <p>{scoreResult.han}翻</p> : ""}
                                                    </div>
                                                )
                                            })}
                                        </td>
                                    </tr>
                                </Fragment>
                            )
                        })}
                    </tbody>
                </table>
            </div>
        </>
    );
}