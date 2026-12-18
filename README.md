# にっぽん ちり・れきし すごろく

47都道府県（または長崎県21市町）をめぐる、1〜4人用のブラウザゲームです。`index.html` を Web サーバーに置くだけで動きます（ビルド不要）。

## なかみ
| ファイル | 内容 |
|---|---|
| `js/data.js` | 県・市町ごとの解説、クイズ、しかけ、コイン、土地の値段、地図の形 |
| `js/core.js` | 共通部品、乗り物アイコン、音、サイコロ |
| `js/map.js` | 地図パズル |
| `js/mini.js` | ミニゲーム20種 |
| `js/game.js` | すごろくの進行、しかけ、景気、土地、結果発表 |
| `js/main.js` | メニュー、設定、ずかん |
| `img/1.jpg`〜`47.jpg`、`img/ng/1.jpg`〜`21.jpg` | 写真（同じ名前で置きかえられます） |

名前・アイコン画像・記録は、遊んでいる端末のブラウザ内だけに保存されます。

## 地図データの出典
- 日本地図: [@svg-maps/japan](https://www.npmjs.com/package/@svg-maps/japan)（MapSVG）CC BY 4.0 を加工
- 長崎県の市町: [jpn-atlas](https://github.com/biskwikman/jpn-atlas)（BSD-3-Clause、国土地理院「地球地図日本」を基に作成）を加工。ライセンス全文は `LICENSE-jpn-atlas.txt`

小さな島は省き、沖縄・対馬・壱岐は別枠に移して描いています。
