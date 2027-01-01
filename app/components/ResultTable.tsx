import { BlockHais, BlockType, Hai, MachiType, Meld, MeldType, TILE } from "mahjong_engine";
import { fuDetailObj, scoreRes } from "../modules/TypeDefs";
import { AnkanBlock, NakiBlock } from "./NakiView";
import { MachiUtils } from "../modules/MachiUtils";
import styles from "./ResultTable.module.css";

type TypeHonsuu = {scoreResult: scoreRes, yakuArray: [string, number][], allTiles: Hai[] };
type TypeFusuu = {fuCeiled: number, fuBasic: number, fuDetail: fuDetailObj[], allTiles: Hai[] };

function hideHaisFromMachiType(hais: Hai[], machiType: MachiType | undefined, minHaiId: number): Hai[]{
  const index = MachiUtils.calcMachiIndex(hais, machiType, minHaiId);
  return index === -1 ? hais : hais.toSpliced(index, 1, new Hai(TILE.BACK));
}

function makeHaisFromMentsuType(minHaiId: number, mentsuType: BlockType | MeldType, machiType: MachiType | undefined): Hai[]{
  switch(mentsuType){
    case BlockType.JANTO:
      return hideHaisFromMachiType(BlockHais.fromHaiId(minHaiId, BlockType.JANTO).getHais(), machiType, minHaiId);
    case BlockType.SHUNTSU:
      return hideHaisFromMachiType(BlockHais.fromHaiId(minHaiId, BlockType.SHUNTSU).getHais(), machiType, minHaiId);
    case BlockType.KOTSU:
    case MeldType.PON:
      return BlockHais.fromHaiId(minHaiId, BlockType.KOTSU).getHais();
    case MeldType.MINKAN:
    case MeldType.ANKAN:
      return Meld.fromHaiId(minHaiId, MeldType.ANKAN).getHais();
    default:
      return [];
  }
}

export function ResultTableHonsuu(props : TypeHonsuu){
  const hanNameText = props.scoreResult.hanName !== "" ? `(${props.scoreResult.hanName})` : "";
  return (
    <table className={`${styles.result_table}`}>
      <thead>
        <tr><th colSpan={2}>{`${props.scoreResult.han}翻${hanNameText}`}</th></tr>
      </thead>
      <tbody>
        {props.yakuArray.map(([name, han], index) => (
          <tr key={index}>
            <td>{`${han}翻`}</td>
            <td>{name}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export function ResultTableFusuu(props: TypeFusuu){
  return (
    <table className={`${styles.result_table}`}>
      <thead>
        <tr><th colSpan={2}>{`${props.fuCeiled}符(${props.fuBasic})`}</th></tr>
      </thead>
      <tbody>
        {props.fuDetail.map((detail, index) => {
          const isAnkan = detail.mentsuType === MeldType.ANKAN;
          const hasHai = detail.minHaiId === undefined ? false : true;
          const block = hasHai
          ? isAnkan
            ? <AnkanBlock
                hais={makeHaisFromMentsuType(detail.minHaiId!, detail.mentsuType!, detail.machiType)}
                allTiles={props.allTiles} isResult={false}
              />
            : <NakiBlock
                hais={makeHaisFromMentsuType(detail.minHaiId!, detail.mentsuType!, detail.machiType)}
                allTiles={props.allTiles} isResult={false} isRotate={false} 
              />
            : null;
          return(
            <tr key={index}>
              <td>{`${detail.fu}符`}</td>
              <td><p>{detail.name}</p>
                {block}
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}