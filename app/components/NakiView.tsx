import { Hai, Melds, PAI_TYPE_NUM, TILE } from "mahjong_engine";
import { MeldType } from 'mahjong_engine';
import style from './NakiView.module.css';

type TypeNakiBlock = { hais: Hai[], allTiles: Hai[], isResult: boolean, isRotate: boolean };
type TypeAnkanBlock = { hais: Hai[], allTiles: Hai[], isResult: boolean };

function getImageUrl(hai: Hai, allTiles: Hai[]) {
  if (hai.getId() === TILE.BACK) {
    return allTiles[PAI_TYPE_NUM].imageUrl;
  } else {
    return allTiles[hai.getId() - 1].imageUrl;
  }
}

export function NakiBlock(props: TypeNakiBlock) {
  const name = props.isResult ? style.hai_image_result : style.hai_image;
  return (
    <>
      {props.hais.map((h, i) => (
        (i === 0)
          ? <img key={i} className={`${name} ${props.isRotate && style.rotate90}`} src={"images/" + getImageUrl(h, props.allTiles)}></img>
          : <img key={i} className={name} src={"images/" + getImageUrl(h, props.allTiles)}></img>
      ))}
    </>
  )
}

export function AnkanBlock(props: TypeAnkanBlock) {
  const name = props.isResult ? style.hai_image_result : style.hai_image;
  return (
    <>
      {props.hais.map((h, i) => (
        (i === 0 || i === 3)
          ? <img key={i} className={name} src={"images/" + getImageUrl(new Hai(TILE.BACK), props.allTiles)}></img>
          : <img key={i} className={name} src={"images/" + getImageUrl(h, props.allTiles)}></img>
      ))}
    </>
  )
}

export function NakiViewResult({ melds, allTiles }: { melds: Melds, allTiles: Hai[] }) {
  return (
    <div className={style.naki_list_result}>
      {melds.toArray().map((m, i) => (
        <div key={i} className={style.naki_block}>
          {m.getType() === MeldType.ANKAN
            ? <AnkanBlock hais={m.getHais()} allTiles={allTiles} isResult={true} />
            : <NakiBlock hais={m.getHais()} allTiles={allTiles} isResult={true} isRotate={true} />
          }
        </div>
      ))}
    </div>
  )
}

export default function NakiView({ melds, allTiles, removeMelds }: { melds: Melds, allTiles: Hai[], removeMelds: (index: number) => void }) {
  return (
    <div className={style.naki_list}>
      {melds.toArray().map((m, i) => (
        <div key={i} className={style.naki_block} onClick={() => removeMelds(i)}>
          {m.getType() === MeldType.ANKAN
            ? <AnkanBlock hais={m.getHais()} allTiles={allTiles} isResult={false} />
            : <NakiBlock hais={m.getHais()} allTiles={allTiles} isResult={false} isRotate={true} />
          }
        </div>
      ))}
    </div>
  )
}