# Weave Circle v2.4

Weave Circle は、働く人が希望を整理し、職場と支援の条件を話し合い、それぞれが確認できた学びを持ち帰るための架空事例デモです。技術基盤は HACI です。

## 3分で確認する

1. `/?model=enterprise` を開き、日本語または English を選びます。「ご相談から学びを持ち帰るまで」を開くと、任意の相談から学習シートまでの10工程が分かります。
2. 「使い方を見る」で3人の相談例と職場・人事の役割を確認します。「自分で操作してみる」では、面談の見送りや共有範囲も選択できます。ガイドは必要なときに開けます。
3. 「12週間の調整を見る」で時系列の場面へ移動し、研修の目標と本人・職場が記録した値を確認します。目標を変更した週は分母も変わります。未観測は空白のまま、実数の0回は0回として表示します。
4. 最後の場面で本人・職場・人事を切り替え、項目をプレビューしてからPDFを作成してください。本人と職場のシートでは確認可能な情報から目的・調整・経過を読み取れます。人事は独立した架空の組織集計を扱います。手動版では、その役割と実際の選択に応じて保存できる内容が決まります。

## English walkthrough

Open `/?model=enterprise` and choose English. **Take a guided tour** introduces the people involved. **Explore a case yourself** lets you decide whether to consult, discuss arrangements and share. **Follow a 12-week example** shows how expectations and reported activity changed. At the final stage, preview the role’s record, confirm the content, generate the one-page sheet and request a download. The application records that request. The recipient controls the resulting file.

## 検証と再現

- ブランチ `alter/circle-model` で `npm ci`、`npm run build`、`npm run preview` を実行し、表示されたURLに `?model=enterprise` を付けます。
- `npm test` と `npm run test:e2e` でドメインとブラウザの回帰試験を実行します。必要なChromiumを用意するコマンドは `npx playwright install chromium` です。
- 旧版の検証記録は [v2.3の報告](enterprise-v2.3.md) にあります。今回の文言台帳、日英の比較画像、実PDF、受入表、CIの結果と再取得した実体のハッシュは、版別の非公開納品物にまとめています。
- 初見者による日英の理解確認、実端末・支援技術での検品、現場での効果は未検証です。個別ケースからHR集計への動的移転は未実装です。未取得の旧研究原本に依存する照合は引き続き保留です。R3の合成データの来歴は [R3報告](phase-b-r3.md) で確認できます。
