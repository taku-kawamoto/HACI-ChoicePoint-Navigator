# Phase B — 出典・主張・要件の対応
2026-12-17 JST｜要件定義時の重点確認（網羅的レビューではない）。今回のDeep Research成果物は原本未取得。下記は以前の研究報告と今回原典を確認した範囲。合成会話は逐語録ではない。直接性はHACI全体の効果ではなく、個別構成要素との関係を示す。

| ID | 出典・URL | 確認箇所と内容 | 要件・適用限界 |
|---|---|---|---|
| E01 | WHO (2022), [Guidelines on mental health at work](https://www.who.int/publications/i/item/9789240053052); [Recommendations, Rec. 11](https://www.ncbi.nlm.nih.gov/books/NBK586381/) | 復職時の仕事に向けた支援とエビデンスに基づく臨床支援、または臨床支援を考慮する条件付き推奨（低確実性）。労働者・使用者・医療等の関係者調整と本人の希望を尊重。 | B01–06、B06-03。HACI単体・12週最適・負荷自動増加の根拠でない。 |
| E02 | NICE (2019), [NG146, Recommendations](https://www.nice.org.uk/guidance/ng146/chapter/recommendations) | 1.4.1–1.4.3：職場調整の情報共有に関する同意、合意した調整・期間の記録、双方の必要に合うか定期的に見直す。 | B02–06/B08。英国の指針であり日本の法的要件の代用でない。 |
| E03 | van Oostrom et al. (2010), [A workplace intervention for sick-listed employees with distress: results of a randomised controlled trial](https://pubmed.ncbi.nlm.nih.gov/20363809/), DOI 10.1136/oem.2009.050849 | Abstract: 休業2–8週の145人（73/72）、本人と上司が障害を特定し計画を合意、12か月追跡。全体の持続復職 HR 0.99 (95% CI 0.70–1.39) で効果確認なし。復職意思別に結果が異なる。 | B02/B03/B06の構成要素。非同期AIや面談生成の有効性を示さない。本人に復職を促す根拠にしない。 |
| E04 | Sakuraya et al. (2023), [A proposed definition of participatory organizational interventions](https://doi.org/10.1002/1348-9585.12386) | Results 3.3：労働条件に直接働きかけ、計画・実施・評価・見直しに労働者が参加する概念。 | B04–07。定義提案で効果量なし。 |
| E05 | Sakuraya et al. (2026), [Effects of participatory organizational interventions on mental health and work performance](https://doi.org/10.1093/joccuh/uiag024) | Abstract/Results：14クラスターRCT、8件統合。精神健康のSMD -0.04 (95% CI -0.10–0.03)、仕事成果も有意でない。 | B04–07/B10。参加型施策だけで効果を保証しない。履行、負担、欠測、比較研究が必要。 |
| E06 | アルー (2026-07-14), [GROWモデルとは？1on1で使える質問例と会話フロー設計まで解説](https://service.alue.co.jp/blog/grow-model) | GROWの四要素と柔軟な往復、上司の適応課題、管理職育成事例の自己/他者回答。商業実務記事（査読研究でない）。 | B01–03/B05–07。GROWを単なる誘導型と決めつけない。事前折衝や心理抵抗減少はHACIの設計仮説。 |
| E07 | [2026-12-15 産業保健面談後の現状と課題](https://docs.google.com/document/d/1IZleqSuWdKyx8pfOY0GmEaOk4EGxBMVt/edit) | 既存HACI研究報告 p.3（2週試行の架空例）、p.4–6（個人と部署のループ、30日施策確認、6–12週の観測、4条件比較）。 | B04/05/07/10。プロジェクトの研究計画であって14日×6周期を実証した研究ではない。 |
| E08 | Murono et al. (2026), [Factors influencing collaboration between occupational health nurses and human resources personnel in supporting the return to work of employees with mental health problems](https://doi.org/10.1093/joccuh/uiag039) | 既存12/15報告 p.2、横断研究（産業看護職の回答）。今回書誌照合、原典の結果本文は再取得できず、数値の新規採用なし。 | B01/03/権限分離の背景。因果や全職場の普及率を示さない。 |
| H01 | 依頼者の構想（12/16〜17 JST）：非同期の事前折衝で本音を伝えやすくし、面談で再合意 | 設計判断。 | B01–03。心理的抵抗は任意の前後回答等で検証。 |
| H02 | 依頼者の構想：双方の目標評価とリフレーミング、組織の調整能力を資産化 | 設計判断。 | B04–08。個人査定・配置自動決定をしない。 |
| H03 | 依頼者の構想：類似ケースの選択統計を選択肢に併記 | 将来の改善モデル。 | B09。実データなし、選択頻度と効果を区別。 |

会話例の前後比較は、同じ架空背景から異なる調整過程を設計したもので、実験群/対照群の観測結果ではない。元のDeep Research表が入手されたら、文献の結果・適用限界を再確認し、既存IDを壊さず別のsource_id・pair_idを追記する。Phase Bの実装着手自体はその未入手資料を架空補完する必要はないが、研究根拠の網羅確認は未了。

## 2026-12-17 追補　Phase B / R2 原典照合

28人の開示判断を扱った質的研究の引用は **Toth et al. (2022)**、[DOI 10.1080/09638288.2021.1998667](https://doi.org/10.1080/09638288.2021.1998667)、[PMID 34762548](https://pubmed.ncbi.nlm.nih.gov/34762548/)。筆頭著者はKate E. Toth。先行オンライン公開は2021年。van Oostromらの[合意解決策の実現割合](https://pubmed.ncbi.nlm.nih.gov/19308708/)とE03の持続的復職の試験を別に扱い、E03とE05の有意な全体効果を認めなかった結果を維持する。

[原典照合記録・既存データ検証・未取得項目](research/r2-audit/README.md)と[要件から根拠をたどる表](research/r2-audit/traceability.csv)を追記した。研究報告の回収本文とデータ原本の取得状況を区別した。既存IDは変更していない。
