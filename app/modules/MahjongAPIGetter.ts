import { Hais, Melds, PlayerContext } from "mahjong_engine";
import { resType } from "./TypeDefs";

export class MahjongAPIGetter{
    private url: string;
    private hais: Hais;
    private melds: Melds;
    private ctx: PlayerContext;
    constructor(url: string, hais: Hais, melds: Melds, ctx: PlayerContext){
        this.url = url;
        this.hais = hais;
        this.melds = melds;
        this.ctx = ctx;
    }

    async get(){
      const res = await fetch(this.url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          haiIds: this.hais.toArray().map(h => h.getId()),
          melds: this.melds.toArray().map(m => ({
            type: m.getType(),
            hais: m.getHais().map(h => h.getId())
          })),
          agariHaiId: this.ctx.agariHai.getId(),
          isTsumo: this.ctx.isTsumo,
          playerWind: this.ctx.playerWind,
          roundWind: this.ctx.roundWind,
          riichi: this.ctx.riichi,
          daburii: this.ctx.daburii,
          ippatsu: this.ctx.ippatsu,
          kuitan: this.ctx.kuitan,
          event: this.ctx.event,
          dora: this.ctx.dora
        })
      });
    
      const data: resType = await res.json();
      return data;
    }
}