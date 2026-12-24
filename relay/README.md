# コート目線バドミントンの中継所

オンライン対戦の通信を中継する、小さなサーバーです。参加者は全員ここにだけつながるので、**参加者同士でIPアドレスが見えなくなります**。Cloudflareの無料プランで動きます。

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/oKome52874302/261224/tree/main/relay)

## 設置のしかた

1. 上のボタンを押し、Cloudflareにサインインする（なければ無料で作る）。
2. 名前は `court-me-relay` のまま、設置する。
3. 出てきた住所（`https://court-me-relay.○○.workers.dev`）を開き、「動いています」と出れば完了。
4. ゲームの `config.js` にある `GAME_RELAY` の行の先頭の `//` を外し、`https://` を `wss://` に変えた住所を書く。

## 知っておくこと

- 試合の内容もIPアドレスも、保存や記録をしません。ただし、通信はCloudflareを通るので、CloudflareにはIPアドレスが伝わります。
- `wrangler.jsonc` の `ALLOWED_ORIGINS` に書いたページからしか使えません。ゲームの住所を変えたら、ここも変えます。
- 無料の範囲を超えると、その日は対戦できなくなります。
