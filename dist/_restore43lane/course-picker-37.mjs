const info=Object.freeze({
 bayfront:Object.freeze({name:'ベイフロント',cup:'BAYFRONT CUP',code:'01',tag:'湾岸サーキット'}),
 quarry:Object.freeze({name:'クラウン・クォーリー',cup:'CROWN CUP',code:'02',tag:'採石場サーキット'}),
 lumina:Object.freeze({name:'ルミナ・セントラル',cup:'LUMINA CENTRAL',code:'03',tag:'都市環状サーキット'}),
 storm:Object.freeze({name:'ストーム・リレイ',cup:'STORM RELAY',code:'04',tag:'上級サーキット'}),
 verdant:Object.freeze({name:'ヴァーダント・クラウン',cup:'VERDANT CROWN',code:'05',tag:'空中温室サーキット'}),
 mirrorLake441:Object.freeze({name:'ミラーレイク・リレー',cup:'MIRROR LAKE RELAY',code:'06',tag:'塩湖観測サーキット'})
});
export const courseId37=id=>typeof id==='string'&&Object.hasOwn(info,id)?id:'bayfront';
export const courseInfo37=id=>info[courseId37(id)];
const cards=selected=>Object.entries(info).map(([id,c])=>`<button type="button" class="c37-card" data-course37="${id}" aria-pressed="${id===selected}"><span class="c37-visual" aria-hidden="true"><i></i><i></i><i></i><b>${c.code}</b></span><span class="c37-cardMeta"><small>${c.cup}</small><strong>${c.name}</strong><span>${c.tag}　·　8機・2周</span></span></button>`).join('');
export const coursePicker37=(selected,combat,valid=true)=>`<div class="c37-picker"><div class="c37-cards" role="group" aria-label="コース">${cards(selected)}</div><div class="c37-footer"><div class="c37-modes" role="group" aria-label="レース形式"><button type="button" data-mode37="combat" aria-pressed="${combat}">戦闘あり</button><button type="button" data-mode37="flight" aria-pressed="${!combat}">飛行のみ</button></div><button type="button" class="primary c37-launch" data-launch37 ${valid?'':'disabled'}>${valid?'出走する':'積載上限を超えています'}</button></div><p class="c37-choice" aria-live="polite">${courseInfo37(selected).name} ／ 8機・2周 ／ ${combat?'戦闘あり':'飛行のみ'}</p></div>`;
