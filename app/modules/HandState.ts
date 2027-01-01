import { Hai, Hais, Meld, Melds, MeldType, TILE } from "mahjong_engine";
import { Mode, NakiMode } from "./TypeDefs";

export class HandState{
    private hais: Hais;
    private melds: Melds;
    private fourIds: Set<number>;
    constructor(hais: Hais, melds: Melds){
        this.hais = hais;
        this.melds = melds;
        this.fourIds = this.getFourIds();
    }

    private getFourIds(): Set<number>{
        return new Set(this.getUsedLimitHais(0).map(h => h.getId()));
    }

    private getNumNaki(hai: Hai): number{
      let nakiCount = 0;
      this.melds.toArray().forEach(meld => {
        const haiId = hai.getId();
        const minId = meld.minHai.getId();
        switch(meld.getType()){
          case MeldType.CHI:
            if(haiId >= minId && haiId <= minId + 2) nakiCount++;
            break;
          case MeldType.PON:
            if(haiId === minId) nakiCount += 3;
            break;
          case MeldType.MINKAN:
          case MeldType.ANKAN:
            if(haiId === minId) nakiCount += 4;
            break;
        }
      });
      
      return nakiCount;
    }
    
    private getUsedMeldHais(meld: Meld): Hai[]{
      const minId = meld.minHai.getId();
    
      switch(meld.getType()){
        case MeldType.CHI:
          return [new Hai(minId), new Hai(minId + 1), new Hai(minId + 2)];
        case MeldType.PON:
        case MeldType.MINKAN:
        case MeldType.ANKAN:
          return [new Hai(minId)];
        default:
          return [];
      }
    }
    
    public getUsedLimitHais(value: number): Hai[]{
      const usedHais = this.hais.toArray().filter(h => {
        const countInHand = this.hais.count(h);
        return countInHand >= 4 - value;
      });
      
      const usedMelds = this.melds.toArray()
        .flatMap(m => this.getUsedMeldHais(m))
        .filter(h => {
          const countInHand = this.hais.count(h);
          const countInNaki = this.getNumNaki(h);
          return countInNaki + countInHand >= 4 - value
        });
    
      return [...usedHais, ...usedMelds];
    }
    
    private isNotChiLimit(haiId: number): boolean{
      const chiRange = Array.from({length: 3} , (_, i) => haiId + i);
      const isNotFour = chiRange.every(n => !this.fourIds.has(n));
      const isShuntsuHai = ((haiId - 1) % 9 < 7) && haiId < TILE.JIHAI[0]
    
      return isNotFour && isShuntsuHai;
    }
    
    private isNotPonLimit(haiId: number): boolean{
      const limitHais = this.getUsedLimitHais(2).map(h => h.getId());
      return !limitHais.includes(haiId);
    }
    
    private isNotKanLimit(haiId: number): boolean{
      const limitHais = this.getUsedLimitHais(3).map(h => h.getId());
      return !limitHais.includes(haiId);
    }
    
    private isNotNakiLimit(haiId: number, nakiMode: NakiMode): boolean{
      if(nakiMode.chi) return this.isNotChiLimit(haiId);
      else if(nakiMode.pon) return this.isNotPonLimit(haiId);
      else if(nakiMode.minkan || nakiMode.ankan) return this.isNotKanLimit(haiId);
      return true;
    }
    
    public canShowTile(hai: Hai, machiIds: Set<number>, hais: Hais, mode: Mode, nakiMode: NakiMode): boolean {
      const isMachi = machiIds.size === 0 || machiIds.has(hai.getId());
      const isNotFour = !this.fourIds.has(hai.getId());
    
      if(mode === Mode.Normal) return isMachi && isNotFour;
      if(mode === Mode.Naki) return this.isNotNakiLimit(hai.getId(), nakiMode);
      if(mode === Mode.Agari) return hais.toArray().map(h => h.getId()).includes(hai.getId());
      if(mode === Mode.Noten || mode === Mode.Ukeire) return false;

      return false;
    }
}