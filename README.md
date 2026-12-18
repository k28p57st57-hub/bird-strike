# BIRD STRIKE / 27番ピット　第1.6段階
公開: https://bird-strike.rightwood1.chatgpt.site

第1.5のアクセル、ファルコン、姿勢制御、操作を継承した海上試走版。第2段階（レース・対戦・追加パーツ）には進んでいません。射撃は橙と白のデモ標的に対するゲーム内演出です。

## 起動
- 単体HTMLは、JavaScriptを実行できるブラウザで開いてください。外部通信・インストールは不要です。
- ソースを起動する場合は dist/ を静的配信。例: python3 -m http.server 8080 -d dist
- WebGL 2を推奨。利用できない場合はCanvas 3D代替描画で同じ3Dメッシュを表示します。
- 飛行開始後、パッドで操縦、メインは短押しで単発・長押しで連射。橙白の標的で「捕捉」が出たらサブの試射ができます。試験項目から練習OFF、射撃診断、側面リプレイ、描画機数、計測を選べます。
- 旧版は同梱 legacy/BIRD-STRIKE-stage1.5-original.html、元ソースコミット 15963b47771bf135f8ff23961807495dd1604e31。

## ソース
- dist/flight-core.mjs — 飛行・熱・連射イベント。dist/flight.js、flight-speed.mjs — 追従画角と海上目印。
- dist/rig.js — 造形、姿勢、可動銃架。dist/range.js — 架空の練習標的、曳光、捕捉と着弾の演出・判定。
- dist/main.js、style.css — 操作、HUD、射撃診断、音、描画測定。
- dist/vendor — Three.js r170（MIT）。tools/standalone.sh — ESBUILDを指定して単体HTMLを再生成。
- テスト: node flight-core-test.mjs / node shot-core-test.mjs / node flight-motion-test.mjs / node flight-speed-test.mjs / node rig-pose-test.mjs / node range-test.mjs
