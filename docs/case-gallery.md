# Case gallery / ケースギャラリー

[English](#english) · [日本語](#日本語) · [Demo](https://taku-kawamoto.github.io/HACI-ChoicePoint-Navigator/)

## English

The gallery publishes 36 bilingual explanations for fictional research candidates, with stable IDs from UC-001 through UC-036. The representative monthly-reporting case in the guided and hands-on routes has its own conditions and live state. UC-001 retains the 30-minute slot proposed in the research register.

| Register measure | Count |
| --- | ---: |
| Candidates and readable explanations | 36 / 36 |
| First-pass case-to-source reviews | 36 / 36 |
| Source records, reviewed source links, search records | 31 / 44 / 74 |
| Complete case literature and claim gates | 0 / 36 |
| Ready to plot | 0 / 36 |
| Coordinates on hold | 36 / 36 |

The 36 first-pass verdicts are 13 direct evidence gaps, seven design requirements, 11 cases with indirect support, and five with mixed or nonsignificant findings. A covered component may differ from the fictional case in setting, population, method or outcome. Source records can belong to the same study family. Each card identifies the scope of access, citation location, what can be taken from the source and a remaining question. Each card keeps proposed work and resources separate from any observed outcome.

### Register crosswalk

The original workbook `HACI_UseCase_Research_Register_v0.1.xlsx` and its six sheets were kept as supplied. The workbook SHA-256 in the handoff manifest is `5cbb960a9e7f615e2c4edd2bb739cc0b5ca793b7dd2b67e3a1e5a0f328206ae2`. The implementation checked the workbook ID and link pairs against the supplied JSON. The public record below is the explanation edition of that register. [Static gallery data](../src/demo/galleryData.json)

| Workbook sheet | Join and published fields |
| --- | --- |
| ケース一覧 (Candidates) | Rows 9–44, `caseId` UC-001–UC-036. Card title, context and priorities. |
| 介入とフォロー (Intervention and follow-up) | Rows 9–44, same `caseId`. Intervention, resources, artifact, actions, hold/decline and follow-up. |
| 文献台帳 (Source register) | `sourceId` joins the 31 records. The public registry carries titles, years and official links. For the background sources and their checked scope, see [Why HACI follows up](why.md). |
| 根拠対応 (Evidence mapping) | `caseId` + `sourceId` joins the 44 first-pass links. The locator distinguishes two links about different results from the same source in UC-026 and UC-029. Earlier claim-seeding rows have a historical role. |
| 3D準備 (3D preparation) | Rows 9–44, same `caseId`. Frame compatibility is unmapped and item assessments are pending. X, Y and Z stay unknown and each card shows a next check. |
| 調査項目 (Research tasks) | The supplied merged archive contains 74 searches. The public card carries the next research gap keyed by `caseId`. Search logs are retained in the handoff. |

For each ID, `case_authoring_index.json` supplied the population and story context and `case_reviews_merged.json` supplied the controlling research verdict, boundaries and source links. The earlier `case_candidates.json` supplied the candidate identity. The 36 first-pass verdicts remained as reviewed on 2026-12-15. This keeps early screening records and current conclusions traceable through the same IDs.

### Explanation review

For content edition `why-explanations-v0.5`, Codex authored the English explanation and original two-turn Japanese and English dialogue for each ID. The explanation review checked the Japanese source context, limits of the English rendering, participant and resource conditions, branch outcomes, checked source scope, absence of copied study dialogue or scales, and public links. The gallery records `explanation_reviewed` separately from `fullCaseClaimGateClosed` and `plotReady`. This editorial review and the automated checks cover content and data consistency. Human first-time comprehension, case-specific frame compatibility, element-level evidence grading and effects in actual workplaces remain open. [Validation](validation.md) · [Automated gallery tests](../tests/domain/gallery.test.ts)

## 日本語

UC-001からUC-036までの安定IDで、研究から着想した架空の調査候補36件を日英で閲覧できます。ガイドとハンズオンの代表例「月次集計の見える化」には別の条件と操作状態があります。台帳のUC-001は勤務内30分という元の資源案を引き継いでいます。

| 台帳の集計 | 件数 |
| --- | ---: |
| 候補／説明を閲覧できる候補 | 36件／36件 |
| 一次文献照合済み | 36／36件 |
| 文献資料／照合対応／検索記録 | 31資料／44対応／74件 |
| ケース全体の文献・主張ゲート通過 | 0／36件 |
| 座標表示可能 | 0／36件 |
| 座標保留 | 36／36件 |

一次判定の内訳は根拠不足13、設計要件7、間接支持11、混合・非有意5です。出典が扱う対象、方法、結果と、架空ケースに取り入れた着想の範囲を各カードで示します。31資料には同じ研究系列の文献を含みます。照合済みの範囲と未確認の事項を表示し、資源や行動の案は未実施として扱います。

### Excel台帳との対応

引継ぎのExcel `HACI_UseCase_Research_Register_v0.1.xlsx` と6シートは元のまま保持し、IDおよびケースと出典の対応を提供JSONと突合しました。台帳のSHA-256は `5cbb960a9e7f615e2c4edd2bb739cc0b5ca793b7dd2b67e3a1e5a0f328206ae2` です。 [公開用ギャラリーデータ](../src/demo/galleryData.json)

| シート | 公開版との照合キー・項目 |
| --- | --- |
| ケース一覧 | 9〜44行、`caseId` UC-001〜UC-036。候補名、文脈、本人と部署の希望。 |
| 介入とフォロー | 9〜44行、同じ`caseId`。介入、資源案、成果物、三者の行動、保留・辞退と振り返り。 |
| 文献台帳 | `sourceId` で31資料を対応。公開版は書誌と公式出典を記録。背景文献の確認範囲は[背景資料](why.md)に記載。 |
| 根拠対応 | `caseId` と `sourceId` で44対応を照合。UC-026とUC-029は同じ出典内の異なる結果も確認箇所で区別。 |
| 3D準備 | 9〜44行、同じ`caseId`。参照枠の適合と項目根拠が未確認のため、XYZは不明とし次に確認する条件を表示。 |
| 調査項目 | 原本の統合研究記録に検索74件。公開版は `caseId` に対応する次の調査事項を掲載。 |

`case_authoring_index.json` は文脈、`case_reviews_merged.json` は現在の文献判定、使用範囲と確認箇所、初期 `case_candidates.json` は候補IDの照合に使いました。文献判定は2026-12-15の一次照合を継承し、原本の研究判断は更新していません。

### 説明レビュー

内容版 `why-explanations-v0.5` では、Codexが36件の英文説明と、日英の独自の短い架空会話を作成しました。両言語の文脈、出典から言える範囲、本人と部署の条件、保留・辞退・非共有、会話と尺度の非転載、公開リンクを確認しました。説明レビューは公開版の `explanation_reviewed` に記録しています。ケース全体の文献・主張ゲート、3D準備、人による初見理解確認、現場での効果検証は別途確認が必要です。 [検証報告](validation.md) · [ギャラリー自動テスト](../tests/domain/gallery.test.ts)
