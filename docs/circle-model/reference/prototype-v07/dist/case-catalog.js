window.HACI_CASE_CATALOG = {
  "schemaVersion": "0.7.0-catalog-draft.1",
  "designStatus": "36件の架空ケースを、本人と組織が条件をすり合わせる静的デモ用に再構成した設計仮説。実在事例・実績・介入効果ではない。",
  "sourceBaseline": {
    "applicationVersion": "v0.5",
    "commit": "623156bcb96af3904f5bf6c8e54f79c2bc72ff4b",
    "mappingFile": "HACI_v0.6_Case_Action_Mapping.json",
    "mappingSha256": "9fe0af4fcc1ee191cfee088a45d660f2ff3e731d0bc75f6d8590541b9d608a81"
  },
  "interpretation": {
    "why": "共通WHYは本人が提案する目的の候補。選択しただけで組織と合意済みにはしない。",
    "current": "currentの短文は既存の架空原稿を要約した現在像。実在の本人に確認された事実ではない。",
    "how": "HOWは比較して選べる方法の候補。本人・組織の便益は期待する価値で、実証済みの効果ではない。",
    "what": "WHATは本人が選ぶ改善・学習・整理・停止の行動。組織への資源要求はrequestsに分ける。ゼロ選択や任意自由文も許容する。",
    "requests": "対象役割と対象事項を選ぶ依頼案。可・条件付き・不可・未確認、回答担当、条件、代案はセッションで新しく入力し、原稿から確約を作らない。",
    "dependencies": "requiredForActionはforWhatOptionIdsに挙げた行動に対する要否。未選択の行動の依頼を、全ケース共通の開始条件にしない。",
    "goals": "goalOptionsは回答を理解した本人が選ぶ目標案。必要な依頼IDの回答と条件を確認し、本人が受け入れる範囲を新しく決める。条件付きの回答や代案を本人の同意に置き換えない。",
    "privateRoutes": "UC-003・006・010はrequestsを持たず、本人だけの選択で終えられる。宛先選択や強制送達を求めない。",
    "stopRoute": "UC-036の休止・終了は組織回答や資源確約を待たず選べる。再開する場合だけ新しい資源と意思を確認する。",
    "counts": "WHY群の件数は36設計ケースの分類数。利用頻度・普及率・効果の順位ではない。",
    "transmission": "このカタログを用いる静的デモは外部送信を実装しない。入力は模擬の依頼・回答・目標であり、現実の実施を示さない。"
  },
  "organizationResponseContract": {
    "allowedLabels": [
      "可",
      "条件付き",
      "不可",
      "未確認"
    ],
    "prefilledResponses": false,
    "fieldsToCollect": [
      "回答",
      "回答担当",
      "条件・不足事項",
      "代案"
    ],
    "responseIsWorkerConsent": false,
    "unknownIsUnavailable": false
  },
  "whyGroups": [
    {
      "id": "why-01",
      "label": "学びを次につなぐ",
      "statement": "無理なく学び、経験を次の仕事につなげたい。",
      "status": "person_proposal",
      "caseCount": 9,
      "caseIds": [
        "UC-001",
        "UC-013",
        "UC-014",
        "UC-015",
        "UC-018",
        "UC-019",
        "UC-022",
        "UC-023",
        "UC-033"
      ]
    },
    {
      "id": "why-02",
      "label": "仕事の条件を合わせる",
      "statement": "自分に合う条件で、安心して仕事を進めたい。",
      "status": "person_proposal",
      "caseCount": 8,
      "caseIds": [
        "UC-007",
        "UC-008",
        "UC-009",
        "UC-011",
        "UC-012",
        "UC-024",
        "UC-030",
        "UC-035"
      ]
    },
    {
      "id": "why-03",
      "label": "次の一歩を自分で選ぶ",
      "statement": "選べる道と支援を知り、自分で次の一歩を決めたい。",
      "status": "person_proposal",
      "caseCount": 7,
      "caseIds": [
        "UC-002",
        "UC-004",
        "UC-016",
        "UC-017",
        "UC-020",
        "UC-021",
        "UC-028"
      ]
    },
    {
      "id": "why-04",
      "label": "情報と関わり方を選ぶ",
      "statement": "話す範囲と関わる相手を、自分で決めたい。",
      "status": "person_proposal",
      "caseCount": 3,
      "caseIds": [
        "UC-003",
        "UC-005",
        "UC-010"
      ]
    },
    {
      "id": "why-05",
      "label": "生活・回復と仕事を両立する",
      "statement": "生活や回復と仕事を両立し、続けられる条件を選びたい。",
      "status": "person_proposal",
      "caseCount": 7,
      "caseIds": [
        "UC-025",
        "UC-026",
        "UC-027",
        "UC-029",
        "UC-031",
        "UC-032",
        "UC-034"
      ]
    },
    {
      "id": "why-06",
      "label": "見送る・止める",
      "statement": "今は負担を増やさず、見送る・止めることを選びたい。",
      "status": "person_proposal",
      "caseCount": 2,
      "caseIds": [
        "UC-006",
        "UC-036"
      ]
    }
  ],
  "cases": [
    {
      "id": "UC-001",
      "title": "面談から集計の試作へつなぐ",
      "whyGroupId": "why-01",
      "whyStatement": "無理なく学び、経験を次の仕事につなげたい。",
      "whyStatus": "person_proposal",
      "current": {
        "what": "手作業の月次集計を担当している。",
        "how": "通常業務を続け、勤務内で試す時間はまだ未確認。",
        "why": "勤務後の負担を増やさず、分析を学ぶ一歩を持ちたい。"
      },
      "how": {
        "label": "勤務内で集計を小さく試す",
        "description": "架空の表で式を一つ試し、本人が残したい気づきを短くまとめる。",
        "workerBenefit": "生活時間を守りながら、関心を実務の近くで試せる。",
        "orgBenefit": "非機密の試作から、集計手順の使い道を検討する材料になる。"
      },
      "whatOptions": [
        {
          "id": "UC-001-W1",
          "label": "架空の表で式を一つ試す",
          "detail": "完成したテンプレートを求めず、本人が選ぶ式を一つ扱う。",
          "requiresRequestIds": [
            "UC-001-R1",
            "UC-001-R2"
          ]
        },
        {
          "id": "UC-001-W2",
          "label": "分かった点を短く残す",
          "detail": "残したい使い方や疑問を、本人が確認したメモにする。",
          "requiresRequestIds": [
            "UC-001-R1",
            "UC-001-R2"
          ]
        },
        {
          "id": "UC-001-W3",
          "label": "今回は試す範囲だけを選ぶ",
          "detail": "実作業を始めず、関心のある集計と範囲を自分用に整理する。",
          "requiresRequestIds": []
        }
      ],
      "requests": [
        {
          "id": "UC-001-R1",
          "targetRole": "所属上司",
          "targetObject": "勤務内の時間と通常業務",
          "ask": "勤務内に試す枠を設け、その分の通常業務を調整できますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-001-W1",
            "UC-001-W2"
          ]
        },
        {
          "id": "UC-001-R2",
          "targetRole": "業務・教育担当",
          "targetObject": "架空データと確認支援",
          "ask": "非機密の例題と、短い質問に答える担当を用意できますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-001-W1",
            "UC-001-W2"
          ]
        }
      ],
      "goalOptions": [
        {
          "id": "UC-001-G1",
          "label": "勤務内に式一つを試し、気づきを残す",
          "whatOptionIds": [
            "UC-001-W1",
            "UC-001-W2"
          ],
          "requiresRequestIds": [
            "UC-001-R1",
            "UC-001-R2"
          ]
        },
        {
          "id": "UC-001-G2",
          "label": "今回は試したい範囲を選ぶだけにする",
          "whatOptionIds": [
            "UC-001-W3"
          ],
          "requiresRequestIds": []
        }
      ],
      "hold": {
        "available": true,
        "label": "いったん保留する",
        "detail": "時間枠が出なければ保留。未完成や辞退を本人の未達にしない。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "noShare": {
        "available": true,
        "label": "共有しない",
        "defaultSelected": false,
        "detail": "本人用の整理だけで終えられる。宛先やWHATを選んでも共有同意や送達は成立せず、扱う内容は本人が別に選ぶ。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "personOnlyRoute": false,
      "sourceReferences": [
        {
          "kind": "case_description",
          "file": "src/demo/galleryData.json",
          "caseId": "UC-001",
          "commit": "623156bcb96af3904f5bf6c8e54f79c2bc72ff4b"
        },
        {
          "kind": "ui_mapping",
          "file": "HACI_v0.6_Case_Action_Mapping.json",
          "caseId": "UC-001",
          "sha256": "9fe0af4fcc1ee191cfee088a45d660f2ff3e731d0bc75f6d8590541b9d608a81"
        },
        {
          "kind": "component_review",
          "file": "case_reviews_merged.json",
          "caseId": "UC-001",
          "verdict": "evidence_gap",
          "scope": "既存ケースの一次照合。今回のGolden Circle設計の効果を実証するものではない。"
        }
      ],
      "status": {
        "origin": "synthetic-design-hypothesis",
        "currentDescription": "synthetic_case_not_observed_person",
        "whyStatement": "person_proposal_not_joint_agreement",
        "benefits": "proposed_values_not_validated_effects",
        "orgResponsePrefilled": false,
        "resourceCommitmentPrefilled": false,
        "sharedWhyAgreed": false,
        "workerApprovalPrefilled": false,
        "organizationApprovalPrefilled": false,
        "sharingConsentPrefilled": false,
        "observedOutcome": false,
        "scoresAssigned": false,
        "externalSendImplemented": false
      }
    },
    {
      "id": "UC-002",
      "title": "学ぶ前に優先順位を選び直す",
      "whyGroupId": "why-03",
      "whyStatement": "選べる道と支援を知り、自分で次の一歩を決めたい。",
      "whyStatus": "person_proposal",
      "current": {
        "what": "複数の担当を続け、研修の申込みは決めていない。",
        "how": "続けたい仕事と変えたい仕事を、まだ整理していない。",
        "why": "周囲の勧めより、自分の優先順位を先に考えたい。"
      },
      "how": {
        "label": "仕事を並べて選び直す",
        "description": "普段の仕事を並べ、続けたいことと変えたいことを任意で一つ選ぶ。",
        "workerBenefit": "目標を急いで決めず、自分の関心と負担を整理できる。",
        "orgBenefit": "本人が共有を選んだ課題について、支援の優先順位を検討できる。"
      },
      "whatOptions": [
        {
          "id": "UC-002-W1",
          "label": "普段の仕事を並べる",
          "detail": "本人用に、今担当している仕事を短く書き出す。",
          "requiresRequestIds": []
        },
        {
          "id": "UC-002-W2",
          "label": "続けたい・変えたいを選ぶ",
          "detail": "決まらない項目は空欄のまま残してよい。",
          "requiresRequestIds": []
        },
        {
          "id": "UC-002-W3",
          "label": "一つの業務課題を詳しく確かめる",
          "detail": "本人が望む場合だけ、部署から得た業務情報で課題を具体化する。",
          "requiresRequestIds": [
            "UC-002-R1"
          ]
        }
      ],
      "requests": [
        {
          "id": "UC-002-R1",
          "targetRole": "所属上司",
          "targetObject": "選んだ業務の情報と支援候補",
          "ask": "本人が選んだ業務一件について、提供できる情報や支援の範囲を示せますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-002-W3"
          ]
        }
      ],
      "goalOptions": [
        {
          "id": "UC-002-G1",
          "label": "仕事の一覧を見て、優先順位は未定で終える",
          "whatOptionIds": [
            "UC-002-W1"
          ],
          "requiresRequestIds": []
        },
        {
          "id": "UC-002-G2",
          "label": "一つの業務課題と支援の選択肢を確かめる",
          "whatOptionIds": [
            "UC-002-W2",
            "UC-002-W3"
          ],
          "requiresRequestIds": [
            "UC-002-R1"
          ]
        }
      ],
      "hold": {
        "available": true,
        "label": "いったん保留する",
        "detail": "整理も負担なら終了。未定の希望を異動・評価情報へ転記しない。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "noShare": {
        "available": true,
        "label": "共有しない",
        "defaultSelected": false,
        "detail": "本人用の整理だけで終えられる。宛先やWHATを選んでも共有同意や送達は成立せず、扱う内容は本人が別に選ぶ。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "personOnlyRoute": false,
      "sourceReferences": [
        {
          "kind": "case_description",
          "file": "src/demo/galleryData.json",
          "caseId": "UC-002",
          "commit": "623156bcb96af3904f5bf6c8e54f79c2bc72ff4b"
        },
        {
          "kind": "ui_mapping",
          "file": "HACI_v0.6_Case_Action_Mapping.json",
          "caseId": "UC-002",
          "sha256": "9fe0af4fcc1ee191cfee088a45d660f2ff3e731d0bc75f6d8590541b9d608a81"
        },
        {
          "kind": "component_review",
          "file": "case_reviews_merged.json",
          "caseId": "UC-002",
          "verdict": "evidence_gap",
          "scope": "既存ケースの一次照合。今回のGolden Circle設計の効果を実証するものではない。"
        }
      ],
      "status": {
        "origin": "synthetic-design-hypothesis",
        "currentDescription": "synthetic_case_not_observed_person",
        "whyStatement": "person_proposal_not_joint_agreement",
        "benefits": "proposed_values_not_validated_effects",
        "orgResponsePrefilled": false,
        "resourceCommitmentPrefilled": false,
        "sharedWhyAgreed": false,
        "workerApprovalPrefilled": false,
        "organizationApprovalPrefilled": false,
        "sharingConsentPrefilled": false,
        "observedOutcome": false,
        "scoresAssigned": false,
        "externalSendImplemented": false
      }
    },
    {
      "id": "UC-003",
      "title": "振り返りを本人だけで持つ",
      "whyGroupId": "why-04",
      "whyStatement": "話す範囲と関わる相手を、自分で決めたい。",
      "whyStatus": "person_proposal",
      "current": {
        "what": "仕事上の気づきの残し方を考えている。",
        "how": "メモの内容も、書いた有無も職場へ伝えたくない。",
        "why": "説明や公開を求められず、自分のペースで振り返りたい。"
      },
      "how": {
        "label": "自分だけの振り返りを選ぶ",
        "description": "本人管理の手帳などを使うか、何も記録しないかを自分で決める。",
        "workerBenefit": "話す範囲を守りながら、必要な時だけ考えを残せる。",
        "orgBenefit": "個別成果を求めず、本人が選べる支援の運用を保つ。"
      },
      "whatOptions": [
        {
          "id": "UC-003-W1",
          "label": "残したい気づきだけ手元に書く",
          "detail": "本文や作成した有無を、このデモや職場への提出物にしない。",
          "requiresRequestIds": []
        },
        {
          "id": "UC-003-W2",
          "label": "後で話すなら内容を自分で選ぶ",
          "detail": "再相談する時も、原本ではなく本人が選んだ部分だけを扱う。",
          "requiresRequestIds": []
        }
      ],
      "requests": [],
      "goalOptions": [
        {
          "id": "UC-003-G1",
          "label": "本人の手元だけで振り返る",
          "whatOptionIds": [
            "UC-003-W1"
          ],
          "requiresRequestIds": []
        },
        {
          "id": "UC-003-G2",
          "label": "今回は記録せず、共有もしない",
          "whatOptionIds": [],
          "requiresRequestIds": []
        }
      ],
      "hold": {
        "available": true,
        "label": "いったん保留する",
        "detail": "提供や提出を求められたら共有を止める。削除可能範囲は実際の保存状態に即して示す。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "noShare": {
        "available": true,
        "label": "共有しない",
        "defaultSelected": true,
        "detail": "本人のメモ本文と、記録した有無を収集・送達しない。再相談時に選ぶ一文は別の選択とする。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "personOnlyRoute": true,
      "sourceReferences": [
        {
          "kind": "case_description",
          "file": "src/demo/galleryData.json",
          "caseId": "UC-003",
          "commit": "623156bcb96af3904f5bf6c8e54f79c2bc72ff4b"
        },
        {
          "kind": "ui_mapping",
          "file": "HACI_v0.6_Case_Action_Mapping.json",
          "caseId": "UC-003",
          "sha256": "9fe0af4fcc1ee191cfee088a45d660f2ff3e731d0bc75f6d8590541b9d608a81"
        },
        {
          "kind": "component_review",
          "file": "case_reviews_merged.json",
          "caseId": "UC-003",
          "verdict": "design_requirement",
          "scope": "既存ケースの一次照合。今回のGolden Circle設計の効果を実証するものではない。"
        }
      ],
      "status": {
        "origin": "synthetic-design-hypothesis",
        "currentDescription": "synthetic_case_not_observed_person",
        "whyStatement": "person_proposal_not_joint_agreement",
        "benefits": "proposed_values_not_validated_effects",
        "orgResponsePrefilled": false,
        "resourceCommitmentPrefilled": false,
        "sharedWhyAgreed": false,
        "workerApprovalPrefilled": false,
        "organizationApprovalPrefilled": false,
        "sharingConsentPrefilled": false,
        "observedOutcome": false,
        "scoresAssigned": false,
        "externalSendImplemented": false
      }
    },
    {
      "id": "UC-004",
      "title": "相談の相手と間隔を選ぶ",
      "whyGroupId": "why-03",
      "whyStatement": "選べる道と支援を知り、自分で次の一歩を決めたい。",
      "whyStatus": "person_proposal",
      "current": {
        "what": "帳票などで迷った時の質問先を探している。",
        "how": "定例の面談や自動通知を増やすことは望まない。",
        "why": "必要だと感じた時に、自分で助けを選びたい。"
      },
      "how": {
        "label": "必要な時だけ相談できる形にする",
        "description": "質問一件と相手を選び、本人に合う連絡方法・間隔で相談する。",
        "workerBenefit": "支援の頻度を自分で選び、仕事の疑問を確かめられる。",
        "orgBenefit": "質問を受ける窓口と担当範囲を分かりやすくできる。"
      },
      "whatOptions": [
        {
          "id": "UC-004-W1",
          "label": "確認したい質問を一つ選ぶ",
          "detail": "相談履歴全体ではなく、今回聞きたい問いだけを整理する。",
          "requiresRequestIds": []
        },
        {
          "id": "UC-004-W2",
          "label": "選んだ相手に一件相談する",
          "detail": "合わなければ、理由を説明せず変更・終了を選べる。",
          "requiresRequestIds": [
            "UC-004-R1",
            "UC-004-R2"
          ]
        },
        {
          "id": "UC-004-W3",
          "label": "使う連絡方法を選ぶ",
          "detail": "通知なし、必要時のみなど、本人が望む方法を選ぶ。",
          "requiresRequestIds": []
        }
      ],
      "requests": [
        {
          "id": "UC-004-R1",
          "targetRole": "相談窓口の責任者",
          "targetObject": "対応範囲と代替の窓口",
          "ask": "質問に答えられる範囲と時間、不在時の代替先を示せますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-004-W2"
          ]
        },
        {
          "id": "UC-004-R2",
          "targetRole": "所属上司",
          "targetObject": "勤務内の相談時間",
          "ask": "相談に勤務時間を使う場合、通常業務と両立する枠を提供できますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-004-W2"
          ]
        }
      ],
      "goalOptions": [
        {
          "id": "UC-004-G1",
          "label": "使える条件を確認し、一件だけ相談する",
          "whatOptionIds": [
            "UC-004-W1",
            "UC-004-W2",
            "UC-004-W3"
          ],
          "requiresRequestIds": [
            "UC-004-R1",
            "UC-004-R2"
          ]
        },
        {
          "id": "UC-004-G2",
          "label": "質問と連絡方法を選ぶだけで終える",
          "whatOptionIds": [
            "UC-004-W1",
            "UC-004-W3"
          ],
          "requiresRequestIds": []
        }
      ],
      "hold": {
        "available": true,
        "label": "いったん保留する",
        "detail": "相手変更・終了に理由説明を求めない。相談履歴一式を引き継がない。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "noShare": {
        "available": true,
        "label": "共有しない",
        "defaultSelected": false,
        "detail": "本人用の整理だけで終えられる。宛先やWHATを選んでも共有同意や送達は成立せず、扱う内容は本人が別に選ぶ。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "personOnlyRoute": false,
      "sourceReferences": [
        {
          "kind": "case_description",
          "file": "src/demo/galleryData.json",
          "caseId": "UC-004",
          "commit": "623156bcb96af3904f5bf6c8e54f79c2bc72ff4b"
        },
        {
          "kind": "ui_mapping",
          "file": "HACI_v0.6_Case_Action_Mapping.json",
          "caseId": "UC-004",
          "sha256": "9fe0af4fcc1ee191cfee088a45d660f2ff3e731d0bc75f6d8590541b9d608a81"
        },
        {
          "kind": "component_review",
          "file": "case_reviews_merged.json",
          "caseId": "UC-004",
          "verdict": "evidence_gap",
          "scope": "既存ケースの一次照合。今回のGolden Circle設計の効果を実証するものではない。"
        }
      ],
      "status": {
        "origin": "synthetic-design-hypothesis",
        "currentDescription": "synthetic_case_not_observed_person",
        "whyStatement": "person_proposal_not_joint_agreement",
        "benefits": "proposed_values_not_validated_effects",
        "orgResponsePrefilled": false,
        "resourceCommitmentPrefilled": false,
        "sharedWhyAgreed": false,
        "workerApprovalPrefilled": false,
        "organizationApprovalPrefilled": false,
        "sharingConsentPrefilled": false,
        "observedOutcome": false,
        "scoresAssigned": false,
        "externalSendImplemented": false
      }
    },
    {
      "id": "UC-005",
      "title": "直属上司以外の相談先を持つ",
      "whyGroupId": "why-04",
      "whyStatement": "話す範囲と関わる相手を、自分で決めたい。",
      "whyStatus": "person_proposal",
      "current": {
        "what": "直属上司以外の相談窓口を知りたい。",
        "how": "利用の事実や内容が上司に伝わるか分かっていない。",
        "why": "自分の立場と話す範囲を守りながら、支援先を選びたい。"
      },
      "how": {
        "label": "中立窓口の条件を先に確かめる",
        "description": "窓口の役割・報告先・共有の例外を確認し、案内だけで終えるか選ぶ。",
        "workerBenefit": "誰に何が伝わるかを理解して、相談するか判断できる。",
        "orgBenefit": "個人の相談内容を集めず、相談経路の説明を整えられる。"
      },
      "whatOptions": [
        {
          "id": "UC-005-W1",
          "label": "窓口の説明を比べる",
          "detail": "役割・報告先・記録の扱いを確かめ、納得できる経路を選ぶ。",
          "requiresRequestIds": [
            "UC-005-R1"
          ]
        },
        {
          "id": "UC-005-W2",
          "label": "話す論点を手元で整理する",
          "detail": "問題の証明や詳しい面談内容の提出は求めない。",
          "requiresRequestIds": []
        },
        {
          "id": "UC-005-W3",
          "label": "条件を理解して相談方法を選ぶ",
          "detail": "本人から連絡する、紹介を希望する、使わないを選ぶ。",
          "requiresRequestIds": [
            "UC-005-R1"
          ]
        }
      ],
      "requests": [
        {
          "id": "UC-005-R1",
          "targetRole": "中立窓口の責任者",
          "targetObject": "役割・報告先・記録の扱い",
          "ask": "独立性、報告先、転送の条件、保管と共有の例外を説明できますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-005-W1",
            "UC-005-W3"
          ]
        }
      ],
      "goalOptions": [
        {
          "id": "UC-005-G1",
          "label": "窓口の条件を理解し、使うかを自分で選ぶ",
          "whatOptionIds": [
            "UC-005-W1",
            "UC-005-W3"
          ],
          "requiresRequestIds": [
            "UC-005-R1"
          ]
        },
        {
          "id": "UC-005-G2",
          "label": "論点を手元に残し、紹介は見送る",
          "whatOptionIds": [
            "UC-005-W2"
          ],
          "requiresRequestIds": []
        }
      ],
      "hold": {
        "available": true,
        "label": "いったん保留する",
        "detail": "独立性や転送条件が不明なら保留・別経路。上司への自動通知は行わない。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "noShare": {
        "available": true,
        "label": "共有しない",
        "defaultSelected": true,
        "detail": "本人用の整理だけで終えられる。宛先やWHATを選んでも共有同意や送達は成立せず、扱う内容は本人が別に選ぶ。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "personOnlyRoute": false,
      "sourceReferences": [
        {
          "kind": "case_description",
          "file": "src/demo/galleryData.json",
          "caseId": "UC-005",
          "commit": "623156bcb96af3904f5bf6c8e54f79c2bc72ff4b"
        },
        {
          "kind": "ui_mapping",
          "file": "HACI_v0.6_Case_Action_Mapping.json",
          "caseId": "UC-005",
          "sha256": "9fe0af4fcc1ee191cfee088a45d660f2ff3e731d0bc75f6d8590541b9d608a81"
        },
        {
          "kind": "component_review",
          "file": "case_reviews_merged.json",
          "caseId": "UC-005",
          "verdict": "design_requirement",
          "scope": "既存ケースの一次照合。今回のGolden Circle設計の効果を実証するものではない。"
        }
      ],
      "status": {
        "origin": "synthetic-design-hypothesis",
        "currentDescription": "synthetic_case_not_observed_person",
        "whyStatement": "person_proposal_not_joint_agreement",
        "benefits": "proposed_values_not_validated_effects",
        "orgResponsePrefilled": false,
        "resourceCommitmentPrefilled": false,
        "sharedWhyAgreed": false,
        "workerApprovalPrefilled": false,
        "organizationApprovalPrefilled": false,
        "sharingConsentPrefilled": false,
        "observedOutcome": false,
        "scoresAssigned": false,
        "externalSendImplemented": false
      }
    },
    {
      "id": "UC-006",
      "title": "任意の育成支援を見送る",
      "whyGroupId": "why-06",
      "whyStatement": "今は負担を増やさず、見送る・止めることを選びたい。",
      "whyStatus": "person_proposal",
      "current": {
        "what": "必要な健康相談は続けたい。",
        "how": "当面は研修や育成課題の案内を受け取りたくない。",
        "why": "新しい負担を増やさず、必要な相談だけを保ちたい。"
      },
      "how": {
        "label": "育成支援を見送って終える",
        "description": "理由や成果物を求めず任意育成を終え、希望があれば再相談先だけ確認する。",
        "workerBenefit": "参加しない選択を保ち、必要な相談へつながり続けられる。",
        "orgBenefit": "不参加を尊重し、育成と必要な健康相談を分けて扱える。"
      },
      "whatOptions": [
        {
          "id": "UC-006-W1",
          "label": "今は育成の案内を見送る",
          "detail": "辞退理由、学習目標、成果物を提出せずに終える。",
          "requiresRequestIds": []
        },
        {
          "id": "UC-006-W2",
          "label": "必要なら相談先だけ確認する",
          "detail": "新しい課題を始めず、本人が必要とする時の入口だけを見る。",
          "requiresRequestIds": []
        }
      ],
      "requests": [],
      "goalOptions": [
        {
          "id": "UC-006-G1",
          "label": "任意育成を見送り、追加の課題を持たない",
          "whatOptionIds": [
            "UC-006-W1"
          ],
          "requiresRequestIds": []
        },
        {
          "id": "UC-006-G2",
          "label": "相談先だけ確認して終える",
          "whatOptionIds": [
            "UC-006-W2"
          ],
          "requiresRequestIds": []
        }
      ],
      "hold": {
        "available": true,
        "label": "いったん保留する",
        "detail": "不参加理由を収集・共有しない。支援継続の条件として目標を求めない。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "noShare": {
        "available": true,
        "label": "共有しない",
        "defaultSelected": true,
        "detail": "育成不参加の理由や面談内容を部署へ渡さない。必要な健康相談は別の目的で保つ。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "personOnlyRoute": true,
      "sourceReferences": [
        {
          "kind": "case_description",
          "file": "src/demo/galleryData.json",
          "caseId": "UC-006",
          "commit": "623156bcb96af3904f5bf6c8e54f79c2bc72ff4b"
        },
        {
          "kind": "ui_mapping",
          "file": "HACI_v0.6_Case_Action_Mapping.json",
          "caseId": "UC-006",
          "sha256": "9fe0af4fcc1ee191cfee088a45d660f2ff3e731d0bc75f6d8590541b9d608a81"
        },
        {
          "kind": "component_review",
          "file": "case_reviews_merged.json",
          "caseId": "UC-006",
          "verdict": "design_requirement",
          "scope": "既存ケースの一次照合。今回のGolden Circle設計の効果を実証するものではない。"
        }
      ],
      "status": {
        "origin": "synthetic-design-hypothesis",
        "currentDescription": "synthetic_case_not_observed_person",
        "whyStatement": "person_proposal_not_joint_agreement",
        "benefits": "proposed_values_not_validated_effects",
        "orgResponsePrefilled": false,
        "resourceCommitmentPrefilled": false,
        "sharedWhyAgreed": false,
        "workerApprovalPrefilled": false,
        "organizationApprovalPrefilled": false,
        "sharingConsentPrefilled": false,
        "observedOutcome": false,
        "scoresAssigned": false,
        "externalSendImplemented": false
      }
    },
    {
      "id": "UC-007",
      "title": "中断を減らす集中時間をつくる",
      "whyGroupId": "why-02",
      "whyStatement": "自分に合う条件で、安心して仕事を進めたい。",
      "whyStatus": "person_proposal",
      "current": {
        "what": "問い合わせ対応と資料作成を兼務している。",
        "how": "中断が多く、集中する枠と代替担当は未調整。",
        "why": "持ち帰り仕事を増やさず、一つの作業を落ち着いて進めたい。"
      },
      "how": {
        "label": "集中枠と当番を組み合わせる",
        "description": "集中する時間帯、急ぎの連絡の例外、代替担当の範囲を合わせて試す。",
        "workerBenefit": "中断を受ける条件を選び、仕事に集中する機会を持てる。",
        "orgBenefit": "問い合わせの受け方と担当の負担を見直す材料になる。"
      },
      "whatOptions": [
        {
          "id": "UC-007-W1",
          "label": "集中枠で資料一件を見直す",
          "detail": "合意した時間内に、本人が選んだ資料を扱う。",
          "requiresRequestIds": [
            "UC-007-R1",
            "UC-007-R2"
          ]
        },
        {
          "id": "UC-007-W2",
          "label": "中断された場面を振り返る",
          "detail": "追加の記録を義務化せず、気づいた条件を短く残す。",
          "requiresRequestIds": []
        },
        {
          "id": "UC-007-W3",
          "label": "使いたい時間帯を選ぶ",
          "detail": "実施前に、自分に合う時間帯と連絡の例外を考える。",
          "requiresRequestIds": []
        }
      ],
      "requests": [
        {
          "id": "UC-007-R1",
          "targetRole": "所属上司",
          "targetObject": "集中する時間と緊急連絡",
          "ask": "集中枠と、その枠でも対応する緊急連絡の条件を決められますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-007-W1"
          ]
        },
        {
          "id": "UC-007-R2",
          "targetRole": "担当調整の責任者",
          "targetObject": "代替当番と負担の上限",
          "ask": "代替担当の引受け範囲と容量を確認し、負担が増えた時の戻し方を用意できますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-007-W1"
          ]
        }
      ],
      "goalOptions": [
        {
          "id": "UC-007-G1",
          "label": "当番と時間の条件を守り、資料一件を見直す",
          "whatOptionIds": [
            "UC-007-W1",
            "UC-007-W2"
          ],
          "requiresRequestIds": [
            "UC-007-R1",
            "UC-007-R2"
          ]
        },
        {
          "id": "UC-007-G2",
          "label": "使いたい枠と気がかりだけ整理する",
          "whatOptionIds": [
            "UC-007-W2",
            "UC-007-W3"
          ],
          "requiresRequestIds": []
        }
      ],
      "hold": {
        "available": true,
        "label": "いったん保留する",
        "detail": "代替担当に負担が集中すれば停止・再調整。本人や代替者から変更できる。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "noShare": {
        "available": true,
        "label": "共有しない",
        "defaultSelected": false,
        "detail": "本人用の整理だけで終えられる。宛先やWHATを選んでも共有同意や送達は成立せず、扱う内容は本人が別に選ぶ。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "personOnlyRoute": false,
      "sourceReferences": [
        {
          "kind": "case_description",
          "file": "src/demo/galleryData.json",
          "caseId": "UC-007",
          "commit": "623156bcb96af3904f5bf6c8e54f79c2bc72ff4b"
        },
        {
          "kind": "ui_mapping",
          "file": "HACI_v0.6_Case_Action_Mapping.json",
          "caseId": "UC-007",
          "sha256": "9fe0af4fcc1ee191cfee088a45d660f2ff3e731d0bc75f6d8590541b9d608a81"
        },
        {
          "kind": "component_review",
          "file": "case_reviews_merged.json",
          "caseId": "UC-007",
          "verdict": "indirect_support",
          "scope": "既存ケースの一次照合。今回のGolden Circle設計の効果を実証するものではない。"
        }
      ],
      "status": {
        "origin": "synthetic-design-hypothesis",
        "currentDescription": "synthetic_case_not_observed_person",
        "whyStatement": "person_proposal_not_joint_agreement",
        "benefits": "proposed_values_not_validated_effects",
        "orgResponsePrefilled": false,
        "resourceCommitmentPrefilled": false,
        "sharedWhyAgreed": false,
        "workerApprovalPrefilled": false,
        "organizationApprovalPrefilled": false,
        "sharingConsentPrefilled": false,
        "observedOutcome": false,
        "scoresAssigned": false,
        "externalSendImplemented": false
      }
    },
    {
      "id": "UC-008",
      "title": "依頼の優先順位と完了条件をそろえる",
      "whyGroupId": "why-02",
      "whyStatement": "自分に合う条件で、安心して仕事を進めたい。",
      "whyStatus": "person_proposal",
      "current": {
        "what": "複数の管理者から同時に依頼を受けている。",
        "how": "本人だけでは優先順位を決めにくい。",
        "why": "矛盾する指示を一人で背負わず、順序に納得して進めたい。"
      },
      "how": {
        "label": "依頼の順番と完了条件を合わせる",
        "description": "依頼一件の目的・期限・完了条件をそろえ、衝突時の決定者を明らかにする。",
        "workerBenefit": "判断すべき人に確認し、迷いを抱えたまま作業しないで済む。",
        "orgBenefit": "依頼者間の食い違いと決定責任を確認できる。"
      },
      "whatOptions": [
        {
          "id": "UC-008-W1",
          "label": "不明な依頼条件を一件選ぶ",
          "detail": "本人の仕事一覧すべてではなく、今回困る依頼に絞る。",
          "requiresRequestIds": []
        },
        {
          "id": "UC-008-W2",
          "label": "合意された順序で一件を進める",
          "detail": "管理者が決めた優先順位と完了条件を確認してから扱う。",
          "requiresRequestIds": [
            "UC-008-R1",
            "UC-008-R2"
          ]
        },
        {
          "id": "UC-008-W3",
          "label": "変更された条件を確認する",
          "detail": "以前の案と違う点があれば、今回扱う範囲を確かめ直す。",
          "requiresRequestIds": [
            "UC-008-R1"
          ]
        }
      ],
      "requests": [
        {
          "id": "UC-008-R1",
          "targetRole": "依頼した管理者",
          "targetObject": "優先順位・期限・完了条件",
          "ask": "管理者同士で依頼の順序と完了条件を合わせ、本人へ同じ案を提示できますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-008-W2",
            "UC-008-W3"
          ]
        },
        {
          "id": "UC-008-R2",
          "targetRole": "部署責任者",
          "targetObject": "最終決定者と回答期限",
          "ask": "依頼が衝突した時に決める人と、回答する期限を示せますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-008-W2"
          ]
        }
      ],
      "goalOptions": [
        {
          "id": "UC-008-G1",
          "label": "決定者の回答を確認し、一件を進める",
          "whatOptionIds": [
            "UC-008-W2",
            "UC-008-W3"
          ],
          "requiresRequestIds": [
            "UC-008-R1",
            "UC-008-R2"
          ]
        },
        {
          "id": "UC-008-G2",
          "label": "不明な依頼条件だけ整理して保留する",
          "whatOptionIds": [
            "UC-008-W1"
          ],
          "requiresRequestIds": []
        }
      ],
      "hold": {
        "available": true,
        "label": "いったん保留する",
        "detail": "決定者がいなければ保留。管理者側の未調整を本人の納期違反にしない。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "noShare": {
        "available": true,
        "label": "共有しない",
        "defaultSelected": false,
        "detail": "本人用の整理だけで終えられる。宛先やWHATを選んでも共有同意や送達は成立せず、扱う内容は本人が別に選ぶ。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "personOnlyRoute": false,
      "sourceReferences": [
        {
          "kind": "case_description",
          "file": "src/demo/galleryData.json",
          "caseId": "UC-008",
          "commit": "623156bcb96af3904f5bf6c8e54f79c2bc72ff4b"
        },
        {
          "kind": "ui_mapping",
          "file": "HACI_v0.6_Case_Action_Mapping.json",
          "caseId": "UC-008",
          "sha256": "9fe0af4fcc1ee191cfee088a45d660f2ff3e731d0bc75f6d8590541b9d608a81"
        },
        {
          "kind": "component_review",
          "file": "case_reviews_merged.json",
          "caseId": "UC-008",
          "verdict": "mixed_or_null",
          "scope": "既存ケースの一次照合。今回のGolden Circle設計の効果を実証するものではない。"
        }
      ],
      "status": {
        "origin": "synthetic-design-hypothesis",
        "currentDescription": "synthetic_case_not_observed_person",
        "whyStatement": "person_proposal_not_joint_agreement",
        "benefits": "proposed_values_not_validated_effects",
        "orgResponsePrefilled": false,
        "resourceCommitmentPrefilled": false,
        "sharedWhyAgreed": false,
        "workerApprovalPrefilled": false,
        "organizationApprovalPrefilled": false,
        "sharingConsentPrefilled": false,
        "observedOutcome": false,
        "scoresAssigned": false,
        "externalSendImplemented": false
      }
    },
    {
      "id": "UC-009",
      "title": "交代時の引き継ぎを一緒に整える",
      "whyGroupId": "why-02",
      "whyStatement": "自分に合う条件で、安心して仕事を進めたい。",
      "whyStatus": "person_proposal",
      "current": {
        "what": "交代時の引き継ぎを行っている。",
        "how": "必要な情報が探しづらく、追加の確認が生じる設定。",
        "why": "必要な確認を終えて交代し、気がかりを持ち帰りたくない。"
      },
      "how": {
        "label": "架空例で引き継ぎを試す",
        "description": "正式手順と区別した架空例で、送り手と受け手が必要な項目を確かめる。",
        "workerBenefit": "一人の注意力に頼らず、使いやすい受け渡しを考えられる。",
        "orgBenefit": "聞き直しや二重記録の原因を検討する材料になる。"
      },
      "whatOptions": [
        {
          "id": "UC-009-W1",
          "label": "必要な項目を一つ選ぶ",
          "detail": "患者情報を使わず、架空の引き継ぎで確かめたい項目を選ぶ。",
          "requiresRequestIds": []
        },
        {
          "id": "UC-009-W2",
          "label": "架空例で受け渡しを練習する",
          "detail": "練習用の様式を使い、受け手が確認し直す点を見る。",
          "requiresRequestIds": [
            "UC-009-R1",
            "UC-009-R2"
          ]
        },
        {
          "id": "UC-009-W3",
          "label": "使いにくい点を短くまとめる",
          "detail": "正式導入や安全性の実証とせず、気づいた修正点だけを残す。",
          "requiresRequestIds": [
            "UC-009-R1",
            "UC-009-R2"
          ]
        }
      ],
      "requests": [
        {
          "id": "UC-009-R1",
          "targetRole": "現場責任者",
          "targetObject": "既存手順と練習の範囲",
          "ask": "正式な手順との整合を確認し、練習だけの利用範囲を定められますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-009-W2",
            "UC-009-W3"
          ]
        },
        {
          "id": "UC-009-R2",
          "targetRole": "教育担当",
          "targetObject": "架空例と送り手・受け手の時間",
          "ask": "架空例と勤務内の確認時間を用意し、二重記録や交代延長に対応できますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-009-W2",
            "UC-009-W3"
          ]
        }
      ],
      "goalOptions": [
        {
          "id": "UC-009-G1",
          "label": "架空例で一項目を試し、修正点を残す",
          "whatOptionIds": [
            "UC-009-W2",
            "UC-009-W3"
          ],
          "requiresRequestIds": [
            "UC-009-R1",
            "UC-009-R2"
          ]
        },
        {
          "id": "UC-009-G2",
          "label": "練習したい項目を選ぶだけにする",
          "whatOptionIds": [
            "UC-009-W1"
          ],
          "requiresRequestIds": []
        }
      ],
      "hold": {
        "available": true,
        "label": "いったん保留する",
        "detail": "正式手順と衝突すれば試行を保留。練習案を本番へ自動反映しない。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "noShare": {
        "available": true,
        "label": "共有しない",
        "defaultSelected": false,
        "detail": "本人用の整理だけで終えられる。宛先やWHATを選んでも共有同意や送達は成立せず、扱う内容は本人が別に選ぶ。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "personOnlyRoute": false,
      "sourceReferences": [
        {
          "kind": "case_description",
          "file": "src/demo/galleryData.json",
          "caseId": "UC-009",
          "commit": "623156bcb96af3904f5bf6c8e54f79c2bc72ff4b"
        },
        {
          "kind": "ui_mapping",
          "file": "HACI_v0.6_Case_Action_Mapping.json",
          "caseId": "UC-009",
          "sha256": "9fe0af4fcc1ee191cfee088a45d660f2ff3e731d0bc75f6d8590541b9d608a81"
        },
        {
          "kind": "component_review",
          "file": "case_reviews_merged.json",
          "caseId": "UC-009",
          "verdict": "mixed_or_null",
          "scope": "既存ケースの一次照合。今回のGolden Circle設計の効果を実証するものではない。"
        }
      ],
      "status": {
        "origin": "synthetic-design-hypothesis",
        "currentDescription": "synthetic_case_not_observed_person",
        "whyStatement": "person_proposal_not_joint_agreement",
        "benefits": "proposed_values_not_validated_effects",
        "orgResponsePrefilled": false,
        "resourceCommitmentPrefilled": false,
        "sharedWhyAgreed": false,
        "workerApprovalPrefilled": false,
        "organizationApprovalPrefilled": false,
        "sharingConsentPrefilled": false,
        "observedOutcome": false,
        "scoresAssigned": false,
        "externalSendImplemented": false
      }
    },
    {
      "id": "UC-010",
      "title": "個人を特定せず職場の課題を扱う",
      "whyGroupId": "why-04",
      "whyStatement": "話す範囲と関わる相手を、自分で決めたい。",
      "whyStatus": "person_proposal",
      "current": {
        "what": "少人数の職場の課題を面談で話した設定。",
        "how": "名前を消しても本人が分かるため、内容の共有を望まない。",
        "why": "相談内容を守り、問題の説明役に固定されたくない。"
      },
      "how": {
        "label": "個別相談と職場点検を分ける",
        "description": "本人の話は渡さず、職場の通常点検は独立した目的・情報源・記録で扱う。",
        "workerBenefit": "匿名化に頼らず、自分の情報と追加発言の範囲を守れる。",
        "orgBenefit": "個別面談に依存せず、通常点検で確認した課題を扱える。"
      },
      "whatOptions": [
        {
          "id": "UC-010-W1",
          "label": "個別の内容は共有しないと選ぶ",
          "detail": "面談由来の匿名要約や、時期から本人が分かる情報も渡さない。",
          "requiresRequestIds": []
        },
        {
          "id": "UC-010-W2",
          "label": "再連絡の希望を選ぶ",
          "detail": "追加発言や改善成果の提出をせず、連絡不要も選べる。",
          "requiresRequestIds": []
        }
      ],
      "requests": [],
      "goalOptions": [
        {
          "id": "UC-010-G1",
          "label": "個別共有なしで終える",
          "whatOptionIds": [
            "UC-010-W1"
          ],
          "requiresRequestIds": []
        },
        {
          "id": "UC-010-G2",
          "label": "個別共有なしのまま、再連絡の要否だけ決める",
          "whatOptionIds": [
            "UC-010-W1",
            "UC-010-W2"
          ],
          "requiresRequestIds": []
        }
      ],
      "hold": {
        "available": true,
        "label": "いったん保留する",
        "detail": "匿名化しても本人が推測できる案は共有しない。説明役や改善提案者へ固定しない。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "noShare": {
        "available": true,
        "label": "共有しない",
        "defaultSelected": true,
        "detail": "個別相談を匿名要約しても送らない。通常点検は別目的・別記録・独立した情報源で扱う。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "personOnlyRoute": true,
      "sourceReferences": [
        {
          "kind": "case_description",
          "file": "src/demo/galleryData.json",
          "caseId": "UC-010",
          "commit": "623156bcb96af3904f5bf6c8e54f79c2bc72ff4b"
        },
        {
          "kind": "ui_mapping",
          "file": "HACI_v0.6_Case_Action_Mapping.json",
          "caseId": "UC-010",
          "sha256": "9fe0af4fcc1ee191cfee088a45d660f2ff3e731d0bc75f6d8590541b9d608a81"
        },
        {
          "kind": "component_review",
          "file": "case_reviews_merged.json",
          "caseId": "UC-010",
          "verdict": "design_requirement",
          "scope": "既存ケースの一次照合。今回のGolden Circle設計の効果を実証するものではない。"
        }
      ],
      "status": {
        "origin": "synthetic-design-hypothesis",
        "currentDescription": "synthetic_case_not_observed_person",
        "whyStatement": "person_proposal_not_joint_agreement",
        "benefits": "proposed_values_not_validated_effects",
        "orgResponsePrefilled": false,
        "resourceCommitmentPrefilled": false,
        "sharedWhyAgreed": false,
        "workerApprovalPrefilled": false,
        "organizationApprovalPrefilled": false,
        "sharingConsentPrefilled": false,
        "observedOutcome": false,
        "scoresAssigned": false,
        "externalSendImplemented": false
      }
    },
    {
      "id": "UC-011",
      "title": "使いづらい設備と手順を調整する",
      "whyGroupId": "why-02",
      "whyStatement": "自分に合う条件で、安心して仕事を進めたい。",
      "whyStatus": "person_proposal",
      "current": {
        "what": "使いづらい端末や設備を使って作業している。",
        "how": "別の操作方法を安全に試せる条件と予算は未確認。",
        "why": "自分の努力だけで補わず、合う道具と手順で続けたい。"
      },
      "how": {
        "label": "設備と操作方法を一件調整する",
        "description": "本人の希望、専門担当の安全確認、設備責任者の費用・保守を合わせて試す。",
        "workerBenefit": "無理や私費の負担を増やさず、使える方法を選べる。",
        "orgBenefit": "必要な設備条件と調達・保守の担当を明確にできる。"
      },
      "whatOptions": [
        {
          "id": "UC-011-W1",
          "label": "困る操作と希望を一件選ぶ",
          "detail": "病名ではなく、戻る操作が多いなど具体的な条件を挙げる。",
          "requiresRequestIds": []
        },
        {
          "id": "UC-011-W2",
          "label": "許可された別の操作を試す",
          "detail": "専門担当が確認した範囲で、本人が選ぶ方法を試す。",
          "requiresRequestIds": [
            "UC-011-R1",
            "UC-011-R2",
            "UC-011-R3"
          ]
        },
        {
          "id": "UC-011-W3",
          "label": "使える条件を短く残す",
          "detail": "使い続けたい点と、元へ戻したい点を本人の言葉でまとめる。",
          "requiresRequestIds": [
            "UC-011-R1",
            "UC-011-R2",
            "UC-011-R3"
          ]
        }
      ],
      "requests": [
        {
          "id": "UC-011-R1",
          "targetRole": "専門担当",
          "targetObject": "安全に試せる範囲",
          "ask": "代替操作を試せる範囲と、中止する条件を確認できますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-011-W2",
            "UC-011-W3"
          ]
        },
        {
          "id": "UC-011-R2",
          "targetRole": "設備責任者",
          "targetObject": "予算・調達・保守",
          "ask": "必要設備の費用、調達方法、保守担当を示せますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-011-W2",
            "UC-011-W3"
          ]
        },
        {
          "id": "UC-011-R3",
          "targetRole": "所属上司",
          "targetObject": "試用時間と通常業務",
          "ask": "勤務内の試用時間を確保し、通常業務を調整できますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-011-W2",
            "UC-011-W3"
          ]
        }
      ],
      "goalOptions": [
        {
          "id": "UC-011-G1",
          "label": "確認済みの操作を一つ試し、使える条件を残す",
          "whatOptionIds": [
            "UC-011-W2",
            "UC-011-W3"
          ],
          "requiresRequestIds": [
            "UC-011-R1",
            "UC-011-R2",
            "UC-011-R3"
          ]
        },
        {
          "id": "UC-011-G2",
          "label": "困る操作と希望だけを整理する",
          "whatOptionIds": [
            "UC-011-W1"
          ],
          "requiresRequestIds": []
        }
      ],
      "hold": {
        "available": true,
        "label": "いったん保留する",
        "detail": "予算・安全範囲が不明なら保留。本人の私費や追加努力で代替しない。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "noShare": {
        "available": true,
        "label": "共有しない",
        "defaultSelected": false,
        "detail": "本人用の整理だけで終えられる。宛先やWHATを選んでも共有同意や送達は成立せず、扱う内容は本人が別に選ぶ。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "personOnlyRoute": false,
      "sourceReferences": [
        {
          "kind": "case_description",
          "file": "src/demo/galleryData.json",
          "caseId": "UC-011",
          "commit": "623156bcb96af3904f5bf6c8e54f79c2bc72ff4b"
        },
        {
          "kind": "ui_mapping",
          "file": "HACI_v0.6_Case_Action_Mapping.json",
          "caseId": "UC-011",
          "sha256": "9fe0af4fcc1ee191cfee088a45d660f2ff3e731d0bc75f6d8590541b9d608a81"
        },
        {
          "kind": "component_review",
          "file": "case_reviews_merged.json",
          "caseId": "UC-011",
          "verdict": "indirect_support",
          "scope": "既存ケースの一次照合。今回のGolden Circle設計の効果を実証するものではない。"
        }
      ],
      "status": {
        "origin": "synthetic-design-hypothesis",
        "currentDescription": "synthetic_case_not_observed_person",
        "whyStatement": "person_proposal_not_joint_agreement",
        "benefits": "proposed_values_not_validated_effects",
        "orgResponsePrefilled": false,
        "resourceCommitmentPrefilled": false,
        "sharedWhyAgreed": false,
        "workerApprovalPrefilled": false,
        "organizationApprovalPrefilled": false,
        "sharingConsentPrefilled": false,
        "observedOutcome": false,
        "scoresAssigned": false,
        "externalSendImplemented": false
      }
    },
    {
      "id": "UC-012",
      "title": "会議への参加条件を整える",
      "whyGroupId": "why-02",
      "whyStatement": "自分に合う条件で、安心して仕事を進めたい。",
      "whyStatus": "person_proposal",
      "current": {
        "what": "在宅と出社が混在する会議に参加している。",
        "how": "決定事項が後から分かり、会議中の質問方法も限られる。",
        "why": "参加場所に左右されず、理解して意見を伝えたい。"
      },
      "how": {
        "label": "資料と質問経路を一回試す",
        "description": "会議一回で事前資料、決定メモ、文章での質問経路を組み合わせる。",
        "workerBenefit": "追いつく負担を抱えず、自分に合う参加方法を選べる。",
        "orgBenefit": "会議の決定事項と追加説明が必要な点を確認できる。"
      },
      "whatOptions": [
        {
          "id": "UC-012-W1",
          "label": "希望する質問方法を選ぶ",
          "detail": "文章、口頭、併用など本人が使いたい方法を選ぶ。",
          "requiresRequestIds": []
        },
        {
          "id": "UC-012-W2",
          "label": "会議一回で新しい参加方法を使う",
          "detail": "必要資料を確認し、選んだ経路で質問する。",
          "requiresRequestIds": [
            "UC-012-R1",
            "UC-012-R2"
          ]
        },
        {
          "id": "UC-012-W3",
          "label": "情報に届いたか振り返る",
          "detail": "本人を記録係に固定せず、分かりにくかった点だけを確かめる。",
          "requiresRequestIds": [
            "UC-012-R1",
            "UC-012-R2"
          ]
        }
      ],
      "requests": [
        {
          "id": "UC-012-R1",
          "targetRole": "会議主催者",
          "targetObject": "資料・決定メモ・質問対応",
          "ask": "資料と記録の担当を分担し、口頭以外の質問経路を用意できますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-012-W2",
            "UC-012-W3"
          ]
        },
        {
          "id": "UC-012-R2",
          "targetRole": "IT担当",
          "targetObject": "資料へのアクセス",
          "ask": "本人が参加場所にかかわらず必要資料を閲覧できるか確認できますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-012-W2",
            "UC-012-W3"
          ]
        }
      ],
      "goalOptions": [
        {
          "id": "UC-012-G1",
          "label": "会議一回で情報と質問経路を確かめる",
          "whatOptionIds": [
            "UC-012-W2",
            "UC-012-W3"
          ],
          "requiresRequestIds": [
            "UC-012-R1",
            "UC-012-R2"
          ]
        },
        {
          "id": "UC-012-G2",
          "label": "希望する参加方法だけ選ぶ",
          "whatOptionIds": [
            "UC-012-W1"
          ],
          "requiresRequestIds": []
        }
      ],
      "hold": {
        "available": true,
        "label": "いったん保留する",
        "detail": "参加条件の理由を公開で詮索される時は共有範囲を変える。本人を記録係へ固定しない。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "noShare": {
        "available": true,
        "label": "共有しない",
        "defaultSelected": false,
        "detail": "本人用の整理だけで終えられる。宛先やWHATを選んでも共有同意や送達は成立せず、扱う内容は本人が別に選ぶ。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "personOnlyRoute": false,
      "sourceReferences": [
        {
          "kind": "case_description",
          "file": "src/demo/galleryData.json",
          "caseId": "UC-012",
          "commit": "623156bcb96af3904f5bf6c8e54f79c2bc72ff4b"
        },
        {
          "kind": "ui_mapping",
          "file": "HACI_v0.6_Case_Action_Mapping.json",
          "caseId": "UC-012",
          "sha256": "9fe0af4fcc1ee191cfee088a45d660f2ff3e731d0bc75f6d8590541b9d608a81"
        },
        {
          "kind": "component_review",
          "file": "case_reviews_merged.json",
          "caseId": "UC-012",
          "verdict": "indirect_support",
          "scope": "既存ケースの一次照合。今回のGolden Circle設計の効果を実証するものではない。"
        }
      ],
      "status": {
        "origin": "synthetic-design-hypothesis",
        "currentDescription": "synthetic_case_not_observed_person",
        "whyStatement": "person_proposal_not_joint_agreement",
        "benefits": "proposed_values_not_validated_effects",
        "orgResponsePrefilled": false,
        "resourceCommitmentPrefilled": false,
        "sharedWhyAgreed": false,
        "workerApprovalPrefilled": false,
        "organizationApprovalPrefilled": false,
        "sharingConsentPrefilled": false,
        "observedOutcome": false,
        "scoresAssigned": false,
        "externalSendImplemented": false
      }
    },
    {
      "id": "UC-013",
      "title": "勤務内の学習枠を実際に確保する",
      "whyGroupId": "why-01",
      "whyStatement": "無理なく学び、経験を次の仕事につなげたい。",
      "whyStatus": "person_proposal",
      "current": {
        "what": "受講の許可はあるが、学習を始めにくい。",
        "how": "予定した時間に問い合わせが入り、枠が失われる。",
        "why": "仕事や生活を圧迫せず、選んだ学びを続けたい。"
      },
      "how": {
        "label": "時間と減らす仕事を先にそろえる",
        "description": "教材の受講前に勤務内の枠、外す仕事、代替担当の容量を合わせる。",
        "workerBenefit": "自宅学習で穴埋めせず、実際に使える条件で学べる。",
        "orgBenefit": "学習枠を提供できない原因を、業務配分の課題として確認できる。"
      },
      "whatOptions": [
        {
          "id": "UC-013-W1",
          "label": "教材一単元で要点を確かめる",
          "detail": "合意した勤務内の枠で学び、業務に使いたい点を短く残す。",
          "requiresRequestIds": [
            "UC-013-R1",
            "UC-013-R2"
          ]
        },
        {
          "id": "UC-013-W2",
          "label": "学びたい内容と時間上限を選ぶ",
          "detail": "枠が確保される前は、受講を始めず本人の希望だけを整理する。",
          "requiresRequestIds": []
        }
      ],
      "requests": [
        {
          "id": "UC-013-R1",
          "targetRole": "所属上司",
          "targetObject": "学習枠・減らす仕事・代替担当",
          "ask": "勤務内の枠と減らす仕事を示し、引継ぎ先の容量を確認できますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-013-W1"
          ]
        },
        {
          "id": "UC-013-R2",
          "targetRole": "教育担当",
          "targetObject": "教材と質問先",
          "ask": "本人が選ぶ一単元と、勤務内に使える質問先を用意できますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-013-W1"
          ]
        }
      ],
      "goalOptions": [
        {
          "id": "UC-013-G1",
          "label": "勤務内の一単元を学び、使い方を一つ残す",
          "whatOptionIds": [
            "UC-013-W1"
          ],
          "requiresRequestIds": [
            "UC-013-R1",
            "UC-013-R2"
          ]
        },
        {
          "id": "UC-013-G2",
          "label": "学ぶ内容と時間上限だけを選ぶ",
          "whatOptionIds": [
            "UC-013-W2"
          ],
          "requiresRequestIds": []
        }
      ],
      "hold": {
        "available": true,
        "label": "いったん保留する",
        "detail": "枠を提供できなければ保留。無給や自宅での受講へ変更しない。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "noShare": {
        "available": true,
        "label": "共有しない",
        "defaultSelected": false,
        "detail": "本人用の整理だけで終えられる。宛先やWHATを選んでも共有同意や送達は成立せず、扱う内容は本人が別に選ぶ。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "personOnlyRoute": false,
      "sourceReferences": [
        {
          "kind": "case_description",
          "file": "src/demo/galleryData.json",
          "caseId": "UC-013",
          "commit": "623156bcb96af3904f5bf6c8e54f79c2bc72ff4b"
        },
        {
          "kind": "ui_mapping",
          "file": "HACI_v0.6_Case_Action_Mapping.json",
          "caseId": "UC-013",
          "sha256": "9fe0af4fcc1ee191cfee088a45d660f2ff3e731d0bc75f6d8590541b9d608a81"
        },
        {
          "kind": "component_review",
          "file": "case_reviews_merged.json",
          "caseId": "UC-013",
          "verdict": "evidence_gap",
          "scope": "既存ケースの一次照合。今回のGolden Circle設計の効果を実証するものではない。"
        }
      ],
      "status": {
        "origin": "synthetic-design-hypothesis",
        "currentDescription": "synthetic_case_not_observed_person",
        "whyStatement": "person_proposal_not_joint_agreement",
        "benefits": "proposed_values_not_validated_effects",
        "orgResponsePrefilled": false,
        "resourceCommitmentPrefilled": false,
        "sharedWhyAgreed": false,
        "workerApprovalPrefilled": false,
        "organizationApprovalPrefilled": false,
        "sharingConsentPrefilled": false,
        "observedOutcome": false,
        "scoresAssigned": false,
        "externalSendImplemented": false
      }
    },
    {
      "id": "UC-014",
      "title": "雇用形態にかかわらず入口を確かめる",
      "whyGroupId": "why-01",
      "whyStatement": "無理なく学び、経験を次の仕事につなげたい。",
      "whyStatus": "person_proposal",
      "current": {
        "what": "社内教材を利用できるか知りたい。",
        "how": "雇用・勤務条件に対する対象範囲と権限が不明。",
        "why": "自分で制度を推測せず、使える学習機会を知りたい。"
      },
      "how": {
        "label": "利用条件を分けて確かめる",
        "description": "人事の対象条件、ITのアクセス、上司の勤務内時間をそれぞれ確認する。",
        "workerBenefit": "私費や無給の学習を前提にせず、使える教材を選べる。",
        "orgBenefit": "案内漏れや権限不足を、学習機会の提供条件として整理できる。"
      },
      "whatOptions": [
        {
          "id": "UC-014-W1",
          "label": "使いたい教材の候補を選ぶ",
          "detail": "利用できると決めつけず、関心のある内容を一つ選ぶ。",
          "requiresRequestIds": []
        },
        {
          "id": "UC-014-W2",
          "label": "利用可能な教材で手順を確かめる",
          "detail": "対象・権限・時間の回答を踏まえ、本人が選ぶ内容を学ぶ。",
          "requiresRequestIds": [
            "UC-014-R1",
            "UC-014-R2",
            "UC-014-R3"
          ]
        }
      ],
      "requests": [
        {
          "id": "UC-014-R1",
          "targetRole": "人事担当",
          "targetObject": "利用対象の条件",
          "ask": "この勤務条件で利用できる教材の範囲と、その確認先を説明できますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-014-W2"
          ]
        },
        {
          "id": "UC-014-R2",
          "targetRole": "IT担当",
          "targetObject": "教材アカウントとアクセス",
          "ask": "必要なアカウントで実際に教材へアクセスできるか確認できますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-014-W2"
          ]
        },
        {
          "id": "UC-014-R3",
          "targetRole": "所属上司",
          "targetObject": "勤務内の時間と費用",
          "ask": "受講する勤務内時間と、本人の私費負担を前提にしない利用条件を示せますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-014-W2"
          ]
        }
      ],
      "goalOptions": [
        {
          "id": "UC-014-G1",
          "label": "確認できた教材一つで業務の手順を学ぶ",
          "whatOptionIds": [
            "UC-014-W2"
          ],
          "requiresRequestIds": [
            "UC-014-R1",
            "UC-014-R2",
            "UC-014-R3"
          ]
        },
        {
          "id": "UC-014-G2",
          "label": "使いたい教材の候補を選ぶだけにする",
          "whatOptionIds": [
            "UC-014-W1"
          ],
          "requiresRequestIds": []
        }
      ],
      "hold": {
        "available": true,
        "label": "いったん保留する",
        "detail": "条件不明なら開始しない。私費・無給学習で埋めず、権限不足を学習失敗にしない。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "noShare": {
        "available": true,
        "label": "共有しない",
        "defaultSelected": false,
        "detail": "本人用の整理だけで終えられる。宛先やWHATを選んでも共有同意や送達は成立せず、扱う内容は本人が別に選ぶ。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "personOnlyRoute": false,
      "sourceReferences": [
        {
          "kind": "case_description",
          "file": "src/demo/galleryData.json",
          "caseId": "UC-014",
          "commit": "623156bcb96af3904f5bf6c8e54f79c2bc72ff4b"
        },
        {
          "kind": "ui_mapping",
          "file": "HACI_v0.6_Case_Action_Mapping.json",
          "caseId": "UC-014",
          "sha256": "9fe0af4fcc1ee191cfee088a45d660f2ff3e731d0bc75f6d8590541b9d608a81"
        },
        {
          "kind": "component_review",
          "file": "case_reviews_merged.json",
          "caseId": "UC-014",
          "verdict": "evidence_gap",
          "scope": "既存ケースの一次照合。今回のGolden Circle設計の効果を実証するものではない。"
        }
      ],
      "status": {
        "origin": "synthetic-design-hypothesis",
        "currentDescription": "synthetic_case_not_observed_person",
        "whyStatement": "person_proposal_not_joint_agreement",
        "benefits": "proposed_values_not_validated_effects",
        "orgResponsePrefilled": false,
        "resourceCommitmentPrefilled": false,
        "sharedWhyAgreed": false,
        "workerApprovalPrefilled": false,
        "organizationApprovalPrefilled": false,
        "sharingConsentPrefilled": false,
        "observedOutcome": false,
        "scoresAssigned": false,
        "externalSendImplemented": false
      }
    },
    {
      "id": "UC-015",
      "title": "経験を使える言葉の教材につなぐ",
      "whyGroupId": "why-01",
      "whyStatement": "無理なく学び、経験を次の仕事につなげたい。",
      "whyStatus": "person_proposal",
      "current": {
        "what": "業務経験はあるが、教材の用語が分かりにくい。",
        "how": "使える言語や図解などの説明方法が限られる。",
        "why": "経験を生かし、自分が理解しやすい方法で確かめたい。"
      },
      "how": {
        "label": "本人が選ぶ表現で用語を学ぶ",
        "description": "図・平易な文章・利用可能な言語を選び、業務担当が内容を確認する。",
        "workerBenefit": "表現の流暢さで経験を判断されず、必要な違いを確かめられる。",
        "orgBenefit": "誤解を招く説明や用語を教材の修正点として扱える。"
      },
      "whatOptions": [
        {
          "id": "UC-015-W1",
          "label": "使いたい説明方法を選ぶ",
          "detail": "国籍などから形式を決めず、図・文章・言語の希望を選ぶ。",
          "requiresRequestIds": []
        },
        {
          "id": "UC-015-W2",
          "label": "選んだ方法で用語一件を確かめる",
          "detail": "本人が分かりにくい箇所を示し、確認済みの説明で違いを学ぶ。",
          "requiresRequestIds": [
            "UC-015-R1",
            "UC-015-R2"
          ]
        }
      ],
      "requests": [
        {
          "id": "UC-015-R1",
          "targetRole": "教育担当と業務専門家",
          "targetObject": "図・訳・用語の内容確認",
          "ask": "希望する形式の説明を用意し、業務内容として正しいか確認できますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-015-W2"
          ]
        },
        {
          "id": "UC-015-R2",
          "targetRole": "所属上司",
          "targetObject": "教材を確認する勤務内時間",
          "ask": "説明を確かめる時間を取り、本人へ翻訳役を自動で追加しない条件にできますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-015-W2"
          ]
        }
      ],
      "goalOptions": [
        {
          "id": "UC-015-G1",
          "label": "用語一件を自分に合う表現で確かめる",
          "whatOptionIds": [
            "UC-015-W2"
          ],
          "requiresRequestIds": [
            "UC-015-R1",
            "UC-015-R2"
          ]
        },
        {
          "id": "UC-015-G2",
          "label": "望む説明方法だけを選ぶ",
          "whatOptionIds": [
            "UC-015-W1"
          ],
          "requiresRequestIds": []
        }
      ],
      "hold": {
        "available": true,
        "label": "いったん保留する",
        "detail": "説明が不正確なら利用を止めて修正。本人に翻訳業務を自動追加しない。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "noShare": {
        "available": true,
        "label": "共有しない",
        "defaultSelected": false,
        "detail": "本人用の整理だけで終えられる。宛先やWHATを選んでも共有同意や送達は成立せず、扱う内容は本人が別に選ぶ。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "personOnlyRoute": false,
      "sourceReferences": [
        {
          "kind": "case_description",
          "file": "src/demo/galleryData.json",
          "caseId": "UC-015",
          "commit": "623156bcb96af3904f5bf6c8e54f79c2bc72ff4b"
        },
        {
          "kind": "ui_mapping",
          "file": "HACI_v0.6_Case_Action_Mapping.json",
          "caseId": "UC-015",
          "sha256": "9fe0af4fcc1ee191cfee088a45d660f2ff3e731d0bc75f6d8590541b9d608a81"
        },
        {
          "kind": "component_review",
          "file": "case_reviews_merged.json",
          "caseId": "UC-015",
          "verdict": "indirect_support",
          "scope": "既存ケースの一次照合。今回のGolden Circle設計の効果を実証するものではない。"
        }
      ],
      "status": {
        "origin": "synthetic-design-hypothesis",
        "currentDescription": "synthetic_case_not_observed_person",
        "whyStatement": "person_proposal_not_joint_agreement",
        "benefits": "proposed_values_not_validated_effects",
        "orgResponsePrefilled": false,
        "resourceCommitmentPrefilled": false,
        "sharedWhyAgreed": false,
        "workerApprovalPrefilled": false,
        "organizationApprovalPrefilled": false,
        "sharingConsentPrefilled": false,
        "observedOutcome": false,
        "scoresAssigned": false,
        "externalSendImplemented": false
      }
    },
    {
      "id": "UC-016",
      "title": "評価から距離のあるメンターを選ぶ",
      "whyGroupId": "why-03",
      "whyStatement": "選べる道と支援を知り、自分で次の一歩を決めたい。",
      "whyStatus": "person_proposal",
      "current": {
        "what": "基本操作について一つ質問したい。",
        "how": "評価者へ聞くことにためらいがあり、別の相手を探している。",
        "why": "分からないことを安心して確かめ、一人で抱えたくない。"
      },
      "how": {
        "label": "評価と分けてメンターに聞く",
        "description": "相談相手と情報の範囲を選び、仕事の質問一件を短く確かめる。",
        "workerBenefit": "評価への転送を心配せず、質問する経路を選べる。",
        "orgBenefit": "許可された質問から、教材や案内の不足を検討できる。"
      },
      "whatOptions": [
        {
          "id": "UC-016-W1",
          "label": "聞きたい基本操作を一つ整理する",
          "detail": "相談履歴全体ではなく、今回の質問だけを選ぶ。",
          "requiresRequestIds": []
        },
        {
          "id": "UC-016-W2",
          "label": "選んだメンターに一件質問する",
          "detail": "回答を残すか、相談を続けるかも本人が選ぶ。",
          "requiresRequestIds": [
            "UC-016-R1",
            "UC-016-R2"
          ]
        }
      ],
      "requests": [
        {
          "id": "UC-016-R1",
          "targetRole": "教育担当・メンター候補",
          "targetObject": "役割・守秘範囲・対応時間",
          "ask": "評価への情報経路、守秘の例外、対応できる時間を説明できますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-016-W2"
          ]
        },
        {
          "id": "UC-016-R2",
          "targetRole": "所属上司",
          "targetObject": "勤務内の相談時間",
          "ask": "内容の報告を求めず、短い相談の時間を確保できますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-016-W2"
          ]
        }
      ],
      "goalOptions": [
        {
          "id": "UC-016-G1",
          "label": "条件に納得した相手へ一件だけ質問する",
          "whatOptionIds": [
            "UC-016-W2"
          ],
          "requiresRequestIds": [
            "UC-016-R1",
            "UC-016-R2"
          ]
        },
        {
          "id": "UC-016-G2",
          "label": "質問を手元で整理するだけにする",
          "whatOptionIds": [
            "UC-016-W1"
          ],
          "requiresRequestIds": []
        }
      ],
      "hold": {
        "available": true,
        "label": "いったん保留する",
        "detail": "無断転送があれば共有を止め、相談先を変更。変更理由の開示は求めない。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "noShare": {
        "available": true,
        "label": "共有しない",
        "defaultSelected": false,
        "detail": "本人用の整理だけで終えられる。宛先やWHATを選んでも共有同意や送達は成立せず、扱う内容は本人が別に選ぶ。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "personOnlyRoute": false,
      "sourceReferences": [
        {
          "kind": "case_description",
          "file": "src/demo/galleryData.json",
          "caseId": "UC-016",
          "commit": "623156bcb96af3904f5bf6c8e54f79c2bc72ff4b"
        },
        {
          "kind": "ui_mapping",
          "file": "HACI_v0.6_Case_Action_Mapping.json",
          "caseId": "UC-016",
          "sha256": "9fe0af4fcc1ee191cfee088a45d660f2ff3e731d0bc75f6d8590541b9d608a81"
        },
        {
          "kind": "component_review",
          "file": "case_reviews_merged.json",
          "caseId": "UC-016",
          "verdict": "evidence_gap",
          "scope": "既存ケースの一次照合。今回のGolden Circle設計の効果を実証するものではない。"
        }
      ],
      "status": {
        "origin": "synthetic-design-hypothesis",
        "currentDescription": "synthetic_case_not_observed_person",
        "whyStatement": "person_proposal_not_joint_agreement",
        "benefits": "proposed_values_not_validated_effects",
        "orgResponsePrefilled": false,
        "resourceCommitmentPrefilled": false,
        "sharedWhyAgreed": false,
        "workerApprovalPrefilled": false,
        "organizationApprovalPrefilled": false,
        "sharingConsentPrefilled": false,
        "observedOutcome": false,
        "scoresAssigned": false,
        "externalSendImplemented": false
      }
    },
    {
      "id": "UC-017",
      "title": "仲間と学ぶ場への参加を選ぶ",
      "whyGroupId": "why-03",
      "whyStatement": "選べる道と支援を知り、自分で次の一歩を決めたい。",
      "whyStatus": "person_proposal",
      "current": {
        "what": "他の人の工夫を知る場に関心がある。",
        "how": "見学なら参加したいが、私生活や健康の開示は望まない。",
        "why": "話す範囲を守りながら、次の一歩の選択肢を増やしたい。"
      },
      "how": {
        "label": "見学や個別教材から選ぶ",
        "description": "架空の仕事例で資源の探し方を学び、発言や自己開示を任意にする。",
        "workerBenefit": "比較や発言を強いられず、自分に合う参加方法を選べる。",
        "orgBenefit": "希望する人が資源や相談先を知る経路を整えられる。"
      },
      "whatOptions": [
        {
          "id": "UC-017-W1",
          "label": "参加方法を選ぶ",
          "detail": "見学、個別教材、参加しないから本人が選ぶ。",
          "requiresRequestIds": []
        },
        {
          "id": "UC-017-W2",
          "label": "架空例で支援資源の探し方を学ぶ",
          "detail": "私的な話を使わず、役立ちそうな選択肢だけを確認する。",
          "requiresRequestIds": [
            "UC-017-R1",
            "UC-017-R2"
          ]
        },
        {
          "id": "UC-017-W3",
          "label": "持ち帰りたい一歩を選ぶ",
          "detail": "行動を決めないまま終えることもできる。",
          "requiresRequestIds": []
        }
      ],
      "requests": [
        {
          "id": "UC-017-R1",
          "targetRole": "人材開発・進行担当",
          "targetObject": "参加形式と情報の扱い",
          "ask": "見学・個別教材を選べ、発言や私的開示を求めない進行にできますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-017-W2"
          ]
        },
        {
          "id": "UC-017-R2",
          "targetRole": "所属上司",
          "targetObject": "勤務内の参加枠",
          "ask": "参加の時間を確保し、出欠や発言を人事評価へ転用しない条件を示せますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-017-W2"
          ]
        }
      ],
      "goalOptions": [
        {
          "id": "UC-017-G1",
          "label": "選んだ形式で資源の探し方を知る",
          "whatOptionIds": [
            "UC-017-W1",
            "UC-017-W2"
          ],
          "requiresRequestIds": [
            "UC-017-R1",
            "UC-017-R2"
          ]
        },
        {
          "id": "UC-017-G2",
          "label": "参加方法や持ち帰る一歩を考えるだけにする",
          "whatOptionIds": [
            "UC-017-W1",
            "UC-017-W3"
          ],
          "requiresRequestIds": []
        }
      ],
      "hold": {
        "available": true,
        "label": "いったん保留する",
        "detail": "自己開示を求められたら退出できる。欠席・退出理由を収集しない。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "noShare": {
        "available": true,
        "label": "共有しない",
        "defaultSelected": false,
        "detail": "本人用の整理だけで終えられる。宛先やWHATを選んでも共有同意や送達は成立せず、扱う内容は本人が別に選ぶ。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "personOnlyRoute": false,
      "sourceReferences": [
        {
          "kind": "case_description",
          "file": "src/demo/galleryData.json",
          "caseId": "UC-017",
          "commit": "623156bcb96af3904f5bf6c8e54f79c2bc72ff4b"
        },
        {
          "kind": "ui_mapping",
          "file": "HACI_v0.6_Case_Action_Mapping.json",
          "caseId": "UC-017",
          "sha256": "9fe0af4fcc1ee191cfee088a45d660f2ff3e731d0bc75f6d8590541b9d608a81"
        },
        {
          "kind": "component_review",
          "file": "case_reviews_merged.json",
          "caseId": "UC-017",
          "verdict": "indirect_support",
          "scope": "既存ケースの一次照合。今回のGolden Circle設計の効果を実証するものではない。"
        }
      ],
      "status": {
        "origin": "synthetic-design-hypothesis",
        "currentDescription": "synthetic_case_not_observed_person",
        "whyStatement": "person_proposal_not_joint_agreement",
        "benefits": "proposed_values_not_validated_effects",
        "orgResponsePrefilled": false,
        "resourceCommitmentPrefilled": false,
        "sharedWhyAgreed": false,
        "workerApprovalPrefilled": false,
        "organizationApprovalPrefilled": false,
        "sharingConsentPrefilled": false,
        "observedOutcome": false,
        "scoresAssigned": false,
        "externalSendImplemented": false
      }
    },
    {
      "id": "UC-018",
      "title": "AIを使う範囲を本人が決める",
      "whyGroupId": "why-01",
      "whyStatement": "無理なく学び、経験を次の仕事につなげたい。",
      "whyStatus": "person_proposal",
      "current": {
        "what": "仕事のメモ整理にAIを試すか考えている。",
        "how": "保存先や削除条件が合わなければ、人の支援を選びたい。",
        "why": "便利さと確認の手間を理解し、納得した範囲だけ使いたい。"
      },
      "how": {
        "label": "AIと人の支援を選んで試す",
        "description": "架空メモ一件で支援方法を選び、本人が出力や助言を確認して使うか決める。",
        "workerBenefit": "AIの利用を強制されず、自分が扱える範囲で学べる。",
        "orgBenefit": "出力の誤りや確認負担を、利用条件を見直す材料にできる。"
      },
      "whatOptions": [
        {
          "id": "UC-018-W1",
          "label": "扱う架空メモの範囲を選ぶ",
          "detail": "健康情報や機密を含めず、何を整理したいかを選ぶ。",
          "requiresRequestIds": []
        },
        {
          "id": "UC-018-W2",
          "label": "AIの案を確認して修正する",
          "detail": "未確認の出力を実績にせず、使う部分を本人が決める。",
          "requiresRequestIds": [
            "UC-018-R1",
            "UC-018-R2"
          ]
        },
        {
          "id": "UC-018-W3",
          "label": "人と一緒にメモを見直す",
          "detail": "AIを使わず、質問や整理を人による支援で行う。",
          "requiresRequestIds": [
            "UC-018-R2",
            "UC-018-R3"
          ]
        }
      ],
      "requests": [
        {
          "id": "UC-018-R1",
          "targetRole": "IT責任者",
          "targetObject": "許可環境・入力・保存・削除",
          "ask": "利用できる環境と入力範囲、保存先、削除条件を説明できますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-018-W2"
          ]
        },
        {
          "id": "UC-018-R2",
          "targetRole": "所属上司",
          "targetObject": "確認と訂正の勤務内時間",
          "ask": "出力や助言を本人が確認・訂正する時間を確保できますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-018-W2",
            "UC-018-W3"
          ]
        },
        {
          "id": "UC-018-R3",
          "targetRole": "メンター・教育担当",
          "targetObject": "人による代替支援",
          "ask": "AIを使わない場合、メモの整理を相談できる相手と時間を用意できますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-018-W3"
          ]
        }
      ],
      "goalOptions": [
        {
          "id": "UC-018-G1",
          "label": "許可されたAI案を確認して一件を整理する",
          "whatOptionIds": [
            "UC-018-W2"
          ],
          "requiresRequestIds": [
            "UC-018-R1",
            "UC-018-R2"
          ]
        },
        {
          "id": "UC-018-G2",
          "label": "人の支援で一件を整理する",
          "whatOptionIds": [
            "UC-018-W3"
          ],
          "requiresRequestIds": [
            "UC-018-R2",
            "UC-018-R3"
          ]
        },
        {
          "id": "UC-018-G3",
          "label": "使う範囲を選び、試行は保留する",
          "whatOptionIds": [
            "UC-018-W1"
          ],
          "requiresRequestIds": []
        }
      ],
      "hold": {
        "available": true,
        "label": "いったん保留する",
        "detail": "未承認保存や属性推定があれば停止。AIを使わずに同じパネルで終了・切替できる。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "noShare": {
        "available": true,
        "label": "共有しない",
        "defaultSelected": false,
        "detail": "本人用の整理だけで終えられる。宛先やWHATを選んでも共有同意や送達は成立せず、扱う内容は本人が別に選ぶ。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "personOnlyRoute": false,
      "sourceReferences": [
        {
          "kind": "case_description",
          "file": "src/demo/galleryData.json",
          "caseId": "UC-018",
          "commit": "623156bcb96af3904f5bf6c8e54f79c2bc72ff4b"
        },
        {
          "kind": "ui_mapping",
          "file": "HACI_v0.6_Case_Action_Mapping.json",
          "caseId": "UC-018",
          "sha256": "9fe0af4fcc1ee191cfee088a45d660f2ff3e731d0bc75f6d8590541b9d608a81"
        },
        {
          "kind": "component_review",
          "file": "case_reviews_merged.json",
          "caseId": "UC-018",
          "verdict": "design_requirement",
          "scope": "既存ケースの一次照合。今回のGolden Circle設計の効果を実証するものではない。"
        }
      ],
      "status": {
        "origin": "synthetic-design-hypothesis",
        "currentDescription": "synthetic_case_not_observed_person",
        "whyStatement": "person_proposal_not_joint_agreement",
        "benefits": "proposed_values_not_validated_effects",
        "orgResponsePrefilled": false,
        "resourceCommitmentPrefilled": false,
        "sharedWhyAgreed": false,
        "workerApprovalPrefilled": false,
        "organizationApprovalPrefilled": false,
        "sharingConsentPrefilled": false,
        "observedOutcome": false,
        "scoresAssigned": false,
        "externalSendImplemented": false
      }
    },
    {
      "id": "UC-019",
      "title": "得意を別の仕事で小さく試す",
      "whyGroupId": "why-01",
      "whyStatement": "無理なく学び、経験を次の仕事につなげたい。",
      "whyStatus": "person_proposal",
      "current": {
        "what": "棚卸しなどの経験を別の仕事で使いたい。",
        "how": "品質の仕事を試す枠と、元業務の調整は未確認。",
        "why": "いきなり異動せず、自分の経験の使い道を確かめたい。"
      },
      "how": {
        "label": "架空作業で経験を使い直す",
        "description": "品質確認票を一枚作る範囲で試し、専門担当と使える場面を確認する。",
        "workerBenefit": "現職を保ちながら、経験を別の文脈で使う選択肢を知れる。",
        "orgBenefit": "部門をまたいで使える知識と、追加確認が必要な部分を整理できる。"
      },
      "whatOptions": [
        {
          "id": "UC-019-W1",
          "label": "使ってみたい経験を一つ選ぶ",
          "detail": "異動の意思表示とは分け、試したい知識だけを選ぶ。",
          "requiresRequestIds": []
        },
        {
          "id": "UC-019-W2",
          "label": "架空作業の確認票を一枚作る",
          "detail": "草案のまま扱い、正式な品質保証の手順として使わない。",
          "requiresRequestIds": [
            "UC-019-R1",
            "UC-019-R2"
          ]
        },
        {
          "id": "UC-019-W3",
          "label": "経験の使い方を説明する",
          "detail": "専門担当の確認を踏まえ、使えた点と未確認の点を分ける。",
          "requiresRequestIds": [
            "UC-019-R1",
            "UC-019-R2"
          ]
        }
      ],
      "requests": [
        {
          "id": "UC-019-R1",
          "targetRole": "現部署の上司",
          "targetObject": "試行時間と元業務の代替",
          "ask": "勤務内の試行枠を設け、元の仕事がそのまま上乗せされないよう調整できますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-019-W2",
            "UC-019-W3"
          ]
        },
        {
          "id": "UC-019-R2",
          "targetRole": "品質担当の責任者",
          "targetObject": "架空例・レビュー・利用範囲",
          "ask": "架空例と確認担当を用意し、草案の利用範囲を明らかにできますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-019-W2",
            "UC-019-W3"
          ]
        }
      ],
      "goalOptions": [
        {
          "id": "UC-019-G1",
          "label": "確認票一枚で経験の使い方を試す",
          "whatOptionIds": [
            "UC-019-W2",
            "UC-019-W3"
          ],
          "requiresRequestIds": [
            "UC-019-R1",
            "UC-019-R2"
          ]
        },
        {
          "id": "UC-019-G2",
          "label": "試したい経験を一つ選ぶだけにする",
          "whatOptionIds": [
            "UC-019-W1"
          ],
          "requiresRequestIds": []
        }
      ],
      "hold": {
        "available": true,
        "label": "いったん保留する",
        "detail": "二重負担なら縮小・保留。試行の終了を異動適性の否定に使わない。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "noShare": {
        "available": true,
        "label": "共有しない",
        "defaultSelected": false,
        "detail": "本人用の整理だけで終えられる。宛先やWHATを選んでも共有同意や送達は成立せず、扱う内容は本人が別に選ぶ。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "personOnlyRoute": false,
      "sourceReferences": [
        {
          "kind": "case_description",
          "file": "src/demo/galleryData.json",
          "caseId": "UC-019",
          "commit": "623156bcb96af3904f5bf6c8e54f79c2bc72ff4b"
        },
        {
          "kind": "ui_mapping",
          "file": "HACI_v0.6_Case_Action_Mapping.json",
          "caseId": "UC-019",
          "sha256": "9fe0af4fcc1ee191cfee088a45d660f2ff3e731d0bc75f6d8590541b9d608a81"
        },
        {
          "kind": "component_review",
          "file": "case_reviews_merged.json",
          "caseId": "UC-019",
          "verdict": "evidence_gap",
          "scope": "既存ケースの一次照合。今回のGolden Circle設計の効果を実証するものではない。"
        }
      ],
      "status": {
        "origin": "synthetic-design-hypothesis",
        "currentDescription": "synthetic_case_not_observed_person",
        "whyStatement": "person_proposal_not_joint_agreement",
        "benefits": "proposed_values_not_validated_effects",
        "orgResponsePrefilled": false,
        "resourceCommitmentPrefilled": false,
        "sharedWhyAgreed": false,
        "workerApprovalPrefilled": false,
        "organizationApprovalPrefilled": false,
        "sharingConsentPrefilled": false,
        "observedOutcome": false,
        "scoresAssigned": false,
        "externalSendImplemented": false
      }
    },
    {
      "id": "UC-020",
      "title": "希望する役割を見学して確かめる",
      "whyGroupId": "why-03",
      "whyStatement": "選べる道と支援を知り、自分で次の一歩を決めたい。",
      "whyStatus": "person_proposal",
      "current": {
        "what": "企画など希望する役割の実際を知りたい。",
        "how": "まだ応募は考えておらず、見学の条件を知らない。",
        "why": "応募を急がず、自分に合うか確かめてから選びたい。"
      },
      "how": {
        "label": "応募と分けて役割を見学する",
        "description": "非機密の説明や会議を一度見て、魅力と合わない条件の両方を確かめる。",
        "workerBenefit": "選考への参加を求められず、仕事の実際を知れる。",
        "orgBenefit": "役割の説明で不足している情報と受入条件を確認できる。"
      },
      "whatOptions": [
        {
          "id": "UC-020-W1",
          "label": "知りたい疑問を一つ選ぶ",
          "detail": "役割名だけでなく、進め方や参加条件について聞きたい点を選ぶ。",
          "requiresRequestIds": []
        },
        {
          "id": "UC-020-W2",
          "label": "説明・見学で役割を確かめる",
          "detail": "応募や配置への同意とは分けて参加する。",
          "requiresRequestIds": [
            "UC-020-R1",
            "UC-020-R2"
          ]
        },
        {
          "id": "UC-020-W3",
          "label": "合う点と合わない点を整理する",
          "detail": "応募しないまま探索を終える選択も残す。",
          "requiresRequestIds": [
            "UC-020-R1",
            "UC-020-R2"
          ]
        }
      ],
      "requests": [
        {
          "id": "UC-020-R1",
          "targetRole": "受入部署の責任者",
          "targetObject": "見学範囲・案内者・記録利用",
          "ask": "非機密の見学範囲と案内者を用意し、選考へ転用しない条件を示せますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-020-W2",
            "UC-020-W3"
          ]
        },
        {
          "id": "UC-020-R2",
          "targetRole": "現部署の上司",
          "targetObject": "見学する勤務内時間",
          "ask": "応募を求めず、説明・見学に使える時間を確保できますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-020-W2",
            "UC-020-W3"
          ]
        }
      ],
      "goalOptions": [
        {
          "id": "UC-020-G1",
          "label": "一度の説明・見学で役割の条件を確かめる",
          "whatOptionIds": [
            "UC-020-W2",
            "UC-020-W3"
          ],
          "requiresRequestIds": [
            "UC-020-R1",
            "UC-020-R2"
          ]
        },
        {
          "id": "UC-020-G2",
          "label": "聞きたい疑問を選ぶだけにする",
          "whatOptionIds": [
            "UC-020-W1"
          ],
          "requiresRequestIds": []
        }
      ],
      "hold": {
        "available": true,
        "label": "いったん保留する",
        "detail": "暗黙の選考へ変わった場合は停止。見学記録を評価へ転用しない。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "noShare": {
        "available": true,
        "label": "共有しない",
        "defaultSelected": false,
        "detail": "本人用の整理だけで終えられる。宛先やWHATを選んでも共有同意や送達は成立せず、扱う内容は本人が別に選ぶ。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "personOnlyRoute": false,
      "sourceReferences": [
        {
          "kind": "case_description",
          "file": "src/demo/galleryData.json",
          "caseId": "UC-020",
          "commit": "623156bcb96af3904f5bf6c8e54f79c2bc72ff4b"
        },
        {
          "kind": "ui_mapping",
          "file": "HACI_v0.6_Case_Action_Mapping.json",
          "caseId": "UC-020",
          "sha256": "9fe0af4fcc1ee191cfee088a45d660f2ff3e731d0bc75f6d8590541b9d608a81"
        },
        {
          "kind": "component_review",
          "file": "case_reviews_merged.json",
          "caseId": "UC-020",
          "verdict": "evidence_gap",
          "scope": "既存ケースの一次照合。今回のGolden Circle設計の効果を実証するものではない。"
        }
      ],
      "status": {
        "origin": "synthetic-design-hypothesis",
        "currentDescription": "synthetic_case_not_observed_person",
        "whyStatement": "person_proposal_not_joint_agreement",
        "benefits": "proposed_values_not_validated_effects",
        "orgResponsePrefilled": false,
        "resourceCommitmentPrefilled": false,
        "sharedWhyAgreed": false,
        "workerApprovalPrefilled": false,
        "organizationApprovalPrefilled": false,
        "sharingConsentPrefilled": false,
        "observedOutcome": false,
        "scoresAssigned": false,
        "externalSendImplemented": false
      }
    },
    {
      "id": "UC-021",
      "title": "管理職以外の成長経路を描く",
      "whyGroupId": "why-03",
      "whyStatement": "選べる道と支援を知り、自分で次の一歩を決めたい。",
      "whyStatus": "person_proposal",
      "current": {
        "what": "管理職より専門技術を深めたい。",
        "how": "専門職の経路や条件が実際にあるかは未確認。",
        "why": "望まない役割を目標にせず、自分の成長経路を選びたい。"
      },
      "how": {
        "label": "専門経路と学ぶ課題を分けて考える",
        "description": "実在する経路の条件を確かめ、本人が望む場合だけ専門課題一件を扱う。",
        "workerBenefit": "管理職志向を前提にされず、学びと役割を別に選べる。",
        "orgBenefit": "専門知識の使い道と、経路や支援の未整備な部分を検討できる。"
      },
      "whatOptions": [
        {
          "id": "UC-021-W1",
          "label": "深めたい専門性を選ぶ",
          "detail": "現状維持や保留も含め、本人が望む方向を整理する。",
          "requiresRequestIds": []
        },
        {
          "id": "UC-021-W2",
          "label": "専門経路の条件を比べる",
          "detail": "制度上の経路がない場合も、その情報を踏まえて選び直す。",
          "requiresRequestIds": [
            "UC-021-R1"
          ]
        },
        {
          "id": "UC-021-W3",
          "label": "専門課題一件を短くまとめる",
          "detail": "昇進の保証とは分け、確認できた内容を学習成果として残す。",
          "requiresRequestIds": [
            "UC-021-R2",
            "UC-021-R3"
          ]
        }
      ],
      "requests": [
        {
          "id": "UC-021-R1",
          "targetRole": "人事担当",
          "targetObject": "専門経路・役割・処遇の情報",
          "ask": "実在する専門経路と役割・処遇の条件、未整備の点を説明できますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-021-W2"
          ]
        },
        {
          "id": "UC-021-R2",
          "targetRole": "専門領域の担当者",
          "targetObject": "課題の内容確認",
          "ask": "選んだ課題一件について、確認できる範囲と対応時間を示せますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-021-W3"
          ]
        },
        {
          "id": "UC-021-R3",
          "targetRole": "所属上司",
          "targetObject": "課題を扱う勤務内時間",
          "ask": "専門課題を扱う時間を確保し、恒常的な追加業務へ自動転換しない条件にできますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-021-W3"
          ]
        }
      ],
      "goalOptions": [
        {
          "id": "UC-021-G1",
          "label": "専門経路の条件を理解して次を選ぶ",
          "whatOptionIds": [
            "UC-021-W2"
          ],
          "requiresRequestIds": [
            "UC-021-R1"
          ]
        },
        {
          "id": "UC-021-G2",
          "label": "専門課題一件を内容確認まで進める",
          "whatOptionIds": [
            "UC-021-W3"
          ],
          "requiresRequestIds": [
            "UC-021-R2",
            "UC-021-R3"
          ]
        },
        {
          "id": "UC-021-G3",
          "label": "望む専門性を選ぶだけにする",
          "whatOptionIds": [
            "UC-021-W1"
          ],
          "requiresRequestIds": []
        }
      ],
      "hold": {
        "available": true,
        "label": "いったん保留する",
        "detail": "経路未整備ならその事実を示して選び直す。管理職への希望へ書き換えない。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "noShare": {
        "available": true,
        "label": "共有しない",
        "defaultSelected": false,
        "detail": "本人用の整理だけで終えられる。宛先やWHATを選んでも共有同意や送達は成立せず、扱う内容は本人が別に選ぶ。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "personOnlyRoute": false,
      "sourceReferences": [
        {
          "kind": "case_description",
          "file": "src/demo/galleryData.json",
          "caseId": "UC-021",
          "commit": "623156bcb96af3904f5bf6c8e54f79c2bc72ff4b"
        },
        {
          "kind": "ui_mapping",
          "file": "HACI_v0.6_Case_Action_Mapping.json",
          "caseId": "UC-021",
          "sha256": "9fe0af4fcc1ee191cfee088a45d660f2ff3e731d0bc75f6d8590541b9d608a81"
        },
        {
          "kind": "component_review",
          "file": "case_reviews_merged.json",
          "caseId": "UC-021",
          "verdict": "evidence_gap",
          "scope": "既存ケースの一次照合。今回のGolden Circle設計の効果を実証するものではない。"
        }
      ],
      "status": {
        "origin": "synthetic-design-hypothesis",
        "currentDescription": "synthetic_case_not_observed_person",
        "whyStatement": "person_proposal_not_joint_agreement",
        "benefits": "proposed_values_not_validated_effects",
        "orgResponsePrefilled": false,
        "resourceCommitmentPrefilled": false,
        "sharedWhyAgreed": false,
        "workerApprovalPrefilled": false,
        "organizationApprovalPrefilled": false,
        "sharingConsentPrefilled": false,
        "observedOutcome": false,
        "scoresAssigned": false,
        "externalSendImplemented": false
      }
    },
    {
      "id": "UC-022",
      "title": "後期キャリアの経験を再編集する",
      "whyGroupId": "why-01",
      "whyStatement": "無理なく学び、経験を次の仕事につなげたい。",
      "whyStatus": "person_proposal",
      "current": {
        "what": "蓄積した点検経験の使い方を考えている。",
        "how": "手順は共有できるが、指導役を引き受けるかは未定。",
        "why": "年齢で役割を決められず、経験と新しい学びの使い道を選びたい。"
      },
      "how": {
        "label": "経験の共有と指導役を分ける",
        "description": "本人が選ぶ経験一件を手順にし、受け手や再利用範囲を別に選ぶ。",
        "workerBenefit": "指導役に固定されず、共有したい経験だけを使える。",
        "orgBenefit": "本人が許可する知識を、使う場面と条件を付けて残せる。"
      },
      "whatOptions": [
        {
          "id": "UC-022-W1",
          "label": "使いたい経験を一つ選ぶ",
          "detail": "共有しない経験は収集せず、本人が選ぶ一件に限る。",
          "requiresRequestIds": []
        },
        {
          "id": "UC-022-W2",
          "label": "経験を短い手順にまとめる",
          "detail": "指導役の引受けとは分け、本人が確認できる形に整理する。",
          "requiresRequestIds": [
            "UC-022-R1"
          ]
        },
        {
          "id": "UC-022-W3",
          "label": "選んだ受け手へ説明する",
          "detail": "本人が選ぶ利用範囲で、受け手に内容を確かめてもらう。",
          "requiresRequestIds": [
            "UC-022-R1",
            "UC-022-R2"
          ]
        }
      ],
      "requests": [
        {
          "id": "UC-022-R1",
          "targetRole": "所属上司",
          "targetObject": "作成時間と役割の範囲",
          "ask": "勤務内に作成時間を設け、指導役を当然の追加役割にしない条件を確認できますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-022-W2",
            "UC-022-W3"
          ]
        },
        {
          "id": "UC-022-R2",
          "targetRole": "教育担当・希望する受け手",
          "targetObject": "内容確認と再利用の範囲",
          "ask": "本人が選んだ手順の確認機会と、利用する場面・範囲を示せますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-022-W3"
          ]
        }
      ],
      "goalOptions": [
        {
          "id": "UC-022-G1",
          "label": "手順一つを作り、選んだ受け手と確かめる",
          "whatOptionIds": [
            "UC-022-W2",
            "UC-022-W3"
          ],
          "requiresRequestIds": [
            "UC-022-R1",
            "UC-022-R2"
          ]
        },
        {
          "id": "UC-022-G2",
          "label": "手順一つを作るところまでにする",
          "whatOptionIds": [
            "UC-022-W2"
          ],
          "requiresRequestIds": [
            "UC-022-R1"
          ]
        },
        {
          "id": "UC-022-G3",
          "label": "使いたい経験を選ぶだけにする",
          "whatOptionIds": [
            "UC-022-W1"
          ],
          "requiresRequestIds": []
        }
      ],
      "hold": {
        "available": true,
        "label": "いったん保留する",
        "detail": "年齢だけで指導役へ固定されたら見直す。共有しない経験を追加で聞き取らない。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "noShare": {
        "available": true,
        "label": "共有しない",
        "defaultSelected": false,
        "detail": "本人用の整理だけで終えられる。宛先やWHATを選んでも共有同意や送達は成立せず、扱う内容は本人が別に選ぶ。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "personOnlyRoute": false,
      "sourceReferences": [
        {
          "kind": "case_description",
          "file": "src/demo/galleryData.json",
          "caseId": "UC-022",
          "commit": "623156bcb96af3904f5bf6c8e54f79c2bc72ff4b"
        },
        {
          "kind": "ui_mapping",
          "file": "HACI_v0.6_Case_Action_Mapping.json",
          "caseId": "UC-022",
          "sha256": "9fe0af4fcc1ee191cfee088a45d660f2ff3e731d0bc75f6d8590541b9d608a81"
        },
        {
          "kind": "component_review",
          "file": "case_reviews_merged.json",
          "caseId": "UC-022",
          "verdict": "indirect_support",
          "scope": "既存ケースの一次照合。今回のGolden Circle設計の効果を実証するものではない。"
        }
      ],
      "status": {
        "origin": "synthetic-design-hypothesis",
        "currentDescription": "synthetic_case_not_observed_person",
        "whyStatement": "person_proposal_not_joint_agreement",
        "benefits": "proposed_values_not_validated_effects",
        "orgResponsePrefilled": false,
        "resourceCommitmentPrefilled": false,
        "sharedWhyAgreed": false,
        "workerApprovalPrefilled": false,
        "organizationApprovalPrefilled": false,
        "sharingConsentPrefilled": false,
        "observedOutcome": false,
        "scoresAssigned": false,
        "externalSendImplemented": false
      }
    },
    {
      "id": "UC-023",
      "title": "社外でも説明できる学習成果をつくる",
      "whyGroupId": "why-01",
      "whyStatement": "無理なく学び、経験を次の仕事につなげたい。",
      "whyStatus": "person_proposal",
      "current": {
        "what": "学んだ手順を自分でも説明できる形にしたい。",
        "how": "社内の資料は持ち出せず、利用できる題材の条件は未確認。",
        "why": "機密を守りながら、将来にも使える学びを残したい。"
      },
      "how": {
        "label": "許可題材で学びの作例を作る",
        "description": "架空または利用条件を確認した題材で、学んだ手順を説明する。公開は別の選択とする。",
        "workerBenefit": "社内資料を持ち出さず、自分の学びを自分の言葉で残せる。",
        "orgBenefit": "再利用できる非機密の知識と、利用許可の条件を明確にできる。"
      },
      "whatOptions": [
        {
          "id": "UC-023-W1",
          "label": "作例にしたい手順と題材を選ぶ",
          "detail": "選ぶ段階では、持出しや公開が許可されたと扱わない。",
          "requiresRequestIds": []
        },
        {
          "id": "UC-023-W2",
          "label": "許可題材で説明作例を作る",
          "detail": "本人が確認できる範囲で作り、社外公開を完成条件にしない。",
          "requiresRequestIds": [
            "UC-023-R1",
            "UC-023-R2"
          ]
        }
      ],
      "requests": [
        {
          "id": "UC-023-R1",
          "targetRole": "情報管理の担当者",
          "targetObject": "題材の使用・保有・機密条件",
          "ask": "選んだ題材の作成・本人保有に関する条件と、含めてはいけない情報を確認できますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-023-W2"
          ]
        },
        {
          "id": "UC-023-R2",
          "targetRole": "所属上司",
          "targetObject": "作例を作る勤務内時間",
          "ask": "本人が学びを整理する時間を確保し、公開や広報への提供を必須にしない条件にできますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-023-W2"
          ]
        }
      ],
      "goalOptions": [
        {
          "id": "UC-023-G1",
          "label": "本人が説明できる非機密の作例を一つ作る",
          "whatOptionIds": [
            "UC-023-W2"
          ],
          "requiresRequestIds": [
            "UC-023-R1",
            "UC-023-R2"
          ]
        },
        {
          "id": "UC-023-G2",
          "label": "作例にしたい手順と題材だけ選ぶ",
          "whatOptionIds": [
            "UC-023-W1"
          ],
          "requiresRequestIds": []
        }
      ],
      "hold": {
        "available": true,
        "label": "いったん保留する",
        "detail": "権利や機密が不明なら公開を保留。非公開希望を広報利用へ変えない。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "noShare": {
        "available": true,
        "label": "共有しない",
        "defaultSelected": false,
        "detail": "本人用の整理だけで終えられる。宛先やWHATを選んでも共有同意や送達は成立せず、扱う内容は本人が別に選ぶ。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "personOnlyRoute": false,
      "sourceReferences": [
        {
          "kind": "case_description",
          "file": "src/demo/galleryData.json",
          "caseId": "UC-023",
          "commit": "623156bcb96af3904f5bf6c8e54f79c2bc72ff4b"
        },
        {
          "kind": "ui_mapping",
          "file": "HACI_v0.6_Case_Action_Mapping.json",
          "caseId": "UC-023",
          "sha256": "9fe0af4fcc1ee191cfee088a45d660f2ff3e731d0bc75f6d8590541b9d608a81"
        },
        {
          "kind": "component_review",
          "file": "case_reviews_merged.json",
          "caseId": "UC-023",
          "verdict": "evidence_gap",
          "scope": "既存ケースの一次照合。今回のGolden Circle設計の効果を実証するものではない。"
        }
      ],
      "status": {
        "origin": "synthetic-design-hypothesis",
        "currentDescription": "synthetic_case_not_observed_person",
        "whyStatement": "person_proposal_not_joint_agreement",
        "benefits": "proposed_values_not_validated_effects",
        "orgResponsePrefilled": false,
        "resourceCommitmentPrefilled": false,
        "sharedWhyAgreed": false,
        "workerApprovalPrefilled": false,
        "organizationApprovalPrefilled": false,
        "sharingConsentPrefilled": false,
        "observedOutcome": false,
        "scoresAssigned": false,
        "externalSendImplemented": false
      }
    },
    {
      "id": "UC-024",
      "title": "仕事の一部を本人から組み替える",
      "whyGroupId": "why-02",
      "whyStatement": "自分に合う条件で、安心して仕事を進めたい。",
      "whyStatus": "person_proposal",
      "current": {
        "what": "繰り返す質問への回答を行っている。",
        "how": "説明を一枚にしたいが、今の仕事への上乗せは難しい。",
        "why": "得意な説明を使いながら、続けられる仕事の形に変えたい。"
      },
      "how": {
        "label": "加える仕事と減らす仕事を合わせる",
        "description": "質問一件の説明資料を作るため、減らす担当と元へ戻す条件を先に決める。",
        "workerBenefit": "追加作業を抱えず、自分に合う工夫を小さく試せる。",
        "orgBenefit": "説明資料の使い道と、仕事の配分や更新責任を確認できる。"
      },
      "whatOptions": [
        {
          "id": "UC-024-W1",
          "label": "まとめたい質問を一つ選ぶ",
          "detail": "本人が扱いたい一件だけに範囲を絞る。",
          "requiresRequestIds": []
        },
        {
          "id": "UC-024-W2",
          "label": "質問一件の説明資料を作る",
          "detail": "業務を減らす条件が整った範囲で作り、正式手順との違いを確認する。",
          "requiresRequestIds": [
            "UC-024-R1",
            "UC-024-R2",
            "UC-024-R3"
          ]
        },
        {
          "id": "UC-024-W3",
          "label": "使われ方と負担を振り返る",
          "detail": "本人の納得と同僚の負担を分け、元へ戻す選択も残す。",
          "requiresRequestIds": [
            "UC-024-R1",
            "UC-024-R2",
            "UC-024-R3"
          ]
        }
      ],
      "requests": [
        {
          "id": "UC-024-R1",
          "targetRole": "所属上司",
          "targetObject": "減らす仕事と担当境界",
          "ask": "資料作成の代わりに減らす仕事と、担当の境界を示せますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-024-W2",
            "UC-024-W3"
          ]
        },
        {
          "id": "UC-024-R2",
          "targetRole": "影響を受ける担当の責任者",
          "targetObject": "引受け容量と戻し方",
          "ask": "他の担当へ負担が偏らない範囲と、問題が出た時の戻し方を確認できますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-024-W2",
            "UC-024-W3"
          ]
        },
        {
          "id": "UC-024-R3",
          "targetRole": "業務手順の責任者",
          "targetObject": "正式手順との整合と更新担当",
          "ask": "資料の利用範囲、正式手順との整合、更新担当を確認できますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-024-W2",
            "UC-024-W3"
          ]
        }
      ],
      "goalOptions": [
        {
          "id": "UC-024-G1",
          "label": "仕事量を調整して説明一枚を試す",
          "whatOptionIds": [
            "UC-024-W2",
            "UC-024-W3"
          ],
          "requiresRequestIds": [
            "UC-024-R1",
            "UC-024-R2",
            "UC-024-R3"
          ]
        },
        {
          "id": "UC-024-G2",
          "label": "まとめたい質問を選ぶだけにする",
          "whatOptionIds": [
            "UC-024-W1"
          ],
          "requiresRequestIds": []
        }
      ],
      "hold": {
        "available": true,
        "label": "いったん保留する",
        "detail": "同僚負担や境界問題があれば元へ戻す。本人の提案失敗として扱わない。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "noShare": {
        "available": true,
        "label": "共有しない",
        "defaultSelected": false,
        "detail": "本人用の整理だけで終えられる。宛先やWHATを選んでも共有同意や送達は成立せず、扱う内容は本人が別に選ぶ。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "personOnlyRoute": false,
      "sourceReferences": [
        {
          "kind": "case_description",
          "file": "src/demo/galleryData.json",
          "caseId": "UC-024",
          "commit": "623156bcb96af3904f5bf6c8e54f79c2bc72ff4b"
        },
        {
          "kind": "ui_mapping",
          "file": "HACI_v0.6_Case_Action_Mapping.json",
          "caseId": "UC-024",
          "sha256": "9fe0af4fcc1ee191cfee088a45d660f2ff3e731d0bc75f6d8590541b9d608a81"
        },
        {
          "kind": "component_review",
          "file": "case_reviews_merged.json",
          "caseId": "UC-024",
          "verdict": "mixed_or_null",
          "scope": "既存ケースの一次照合。今回のGolden Circle設計の効果を実証するものではない。"
        }
      ],
      "status": {
        "origin": "synthetic-design-hypothesis",
        "currentDescription": "synthetic_case_not_observed_person",
        "whyStatement": "person_proposal_not_joint_agreement",
        "benefits": "proposed_values_not_validated_effects",
        "orgResponsePrefilled": false,
        "resourceCommitmentPrefilled": false,
        "sharedWhyAgreed": false,
        "workerApprovalPrefilled": false,
        "organizationApprovalPrefilled": false,
        "sharingConsentPrefilled": false,
        "observedOutcome": false,
        "scoresAssigned": false,
        "externalSendImplemented": false
      }
    },
    {
      "id": "UC-025",
      "title": "復職後の小さな仕事を確かめる",
      "whyGroupId": "why-05",
      "whyStatement": "生活や回復と仕事を両立し、続けられる条件を選びたい。",
      "whyStatus": "person_proposal",
      "current": {
        "what": "合意された復職計画の範囲で業務を再開する設定。",
        "how": "午前に一件ずつ確認したく、新しい報告書は望まない。",
        "why": "回復の証明を求められず、続けられる範囲を確かめたい。"
      },
      "how": {
        "label": "既存計画内の一件を確かめる",
        "description": "既存の業務量と支援を参照し、振り返りやメモは本人が望む時だけ行う。",
        "workerBenefit": "新たな課題を上乗せせず、本人のペースを保てる。",
        "orgBenefit": "復職計画で約束した条件と実際の支援を分けて確認できる。"
      },
      "whatOptions": [
        {
          "id": "UC-025-W1",
          "label": "今回の仕事と振り返り希望を選ぶ",
          "detail": "メモを作らない、任意育成をしないという希望も選べる。",
          "requiresRequestIds": []
        },
        {
          "id": "UC-025-W2",
          "label": "既存計画内の仕事一件を確かめる",
          "detail": "確認済みの範囲を守り、速度や提出物を回復判定にしない。",
          "requiresRequestIds": [
            "UC-025-R1",
            "UC-025-R2"
          ]
        },
        {
          "id": "UC-025-W3",
          "label": "希望する気づきだけ残す",
          "detail": "本人が希望する場合だけ、自分用に短く振り返る。",
          "requiresRequestIds": [
            "UC-025-R1",
            "UC-025-R2"
          ]
        }
      ],
      "requests": [
        {
          "id": "UC-025-R1",
          "targetRole": "所属上司",
          "targetObject": "既存計画の業務量と支援者",
          "ask": "合意済みの業務量と支援者を示し、課題を上乗せしない条件を確認できますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-025-W2",
            "UC-025-W3"
          ]
        },
        {
          "id": "UC-025-R2",
          "targetRole": "復職計画の確認担当",
          "targetObject": "既存の就業条件を確認する経路",
          "ask": "参照する既存条件と、変更が必要な時の専門的な確認先を示せますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-025-W2",
            "UC-025-W3"
          ]
        }
      ],
      "goalOptions": [
        {
          "id": "UC-025-G1",
          "label": "既存計画内の一件を確認し、記録は任意にする",
          "whatOptionIds": [
            "UC-025-W2"
          ],
          "requiresRequestIds": [
            "UC-025-R1",
            "UC-025-R2"
          ]
        },
        {
          "id": "UC-025-G2",
          "label": "振り返りはせず、今回の希望だけを整理する",
          "whatOptionIds": [
            "UC-025-W1"
          ],
          "requiresRequestIds": []
        }
      ],
      "hold": {
        "available": true,
        "label": "いったん保留する",
        "detail": "条件違反時は任意育成を休止。必要な復職支援を止めたり、休止を失敗扱いしたりしない。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "noShare": {
        "available": true,
        "label": "共有しない",
        "defaultSelected": false,
        "detail": "本人用の整理だけで終えられる。宛先やWHATを選んでも共有同意や送達は成立せず、扱う内容は本人が別に選ぶ。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "personOnlyRoute": false,
      "sourceReferences": [
        {
          "kind": "case_description",
          "file": "src/demo/galleryData.json",
          "caseId": "UC-025",
          "commit": "623156bcb96af3904f5bf6c8e54f79c2bc72ff4b"
        },
        {
          "kind": "ui_mapping",
          "file": "HACI_v0.6_Case_Action_Mapping.json",
          "caseId": "UC-025",
          "sha256": "9fe0af4fcc1ee191cfee088a45d660f2ff3e731d0bc75f6d8590541b9d608a81"
        },
        {
          "kind": "component_review",
          "file": "case_reviews_merged.json",
          "caseId": "UC-025",
          "verdict": "indirect_support",
          "scope": "既存ケースの一次照合。今回のGolden Circle設計の効果を実証するものではない。"
        }
      ],
      "status": {
        "origin": "synthetic-design-hypothesis",
        "currentDescription": "synthetic_case_not_observed_person",
        "whyStatement": "person_proposal_not_joint_agreement",
        "benefits": "proposed_values_not_validated_effects",
        "orgResponsePrefilled": false,
        "resourceCommitmentPrefilled": false,
        "sharedWhyAgreed": false,
        "workerApprovalPrefilled": false,
        "organizationApprovalPrefilled": false,
        "sharingConsentPrefilled": false,
        "observedOutcome": false,
        "scoresAssigned": false,
        "externalSendImplemented": false
      }
    },
    {
      "id": "UC-026",
      "title": "体の負担に合う作業条件を探す",
      "whyGroupId": "why-05",
      "whyStatement": "生活や回復と仕事を両立し、続けられる条件を選びたい。",
      "whyStatus": "person_proposal",
      "current": {
        "what": "身体的負担に合う作業条件を検討している。",
        "how": "作業台など実際の設備を安全に使えるか、まだ確認していない。",
        "why": "我慢で補わず、続けられる作業の条件を選びたい。"
      },
      "how": {
        "label": "専門確認と設備調整を合わせる",
        "description": "本人が望む条件を起点に、専門職の試行範囲、設備、担当量を合わせる。",
        "workerBenefit": "症状の説明や我慢の実績ではなく、必要な仕事条件を扱える。",
        "orgBenefit": "設備と応援の不足を、提供する資源の課題として検討できる。"
      },
      "whatOptions": [
        {
          "id": "UC-026-W1",
          "label": "望む作業条件を一つ選ぶ",
          "detail": "診断や治療ではなく、姿勢を変えたい等の作業上の希望を整理する。",
          "requiresRequestIds": []
        },
        {
          "id": "UC-026-W2",
          "label": "確認済みの条件で一件を試す",
          "detail": "専門職が確認した範囲で、本人が望む場合だけ試す。",
          "requiresRequestIds": [
            "UC-026-R1",
            "UC-026-R2",
            "UC-026-R3"
          ]
        },
        {
          "id": "UC-026-W3",
          "label": "続けたい条件を振り返る",
          "detail": "痛みの改善を育成の点数にせず、利用したい条件を本人が述べる。",
          "requiresRequestIds": [
            "UC-026-R1",
            "UC-026-R2",
            "UC-026-R3"
          ]
        }
      ],
      "requests": [
        {
          "id": "UC-026-R1",
          "targetRole": "関係専門職",
          "targetObject": "許容される試行範囲",
          "ask": "試すことができる作業条件と、中止・再確認が必要な範囲を示せますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-026-W2",
            "UC-026-W3"
          ]
        },
        {
          "id": "UC-026-R2",
          "targetRole": "設備責任者",
          "targetObject": "設備・配置・保守",
          "ask": "必要な台や配置を用意できるか、保守も含めて回答できますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-026-W2",
            "UC-026-W3"
          ]
        },
        {
          "id": "UC-026-R3",
          "targetRole": "所属上司",
          "targetObject": "担当量と応援体制",
          "ask": "本人の我慢で補わず、担当量と応援の条件を整えられますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-026-W2",
            "UC-026-W3"
          ]
        }
      ],
      "goalOptions": [
        {
          "id": "UC-026-G1",
          "label": "確認された作業条件を一つ試す",
          "whatOptionIds": [
            "UC-026-W2",
            "UC-026-W3"
          ],
          "requiresRequestIds": [
            "UC-026-R1",
            "UC-026-R2",
            "UC-026-R3"
          ]
        },
        {
          "id": "UC-026-G2",
          "label": "望む条件を整理し、試行は保留する",
          "whatOptionIds": [
            "UC-026-W1"
          ],
          "requiresRequestIds": []
        }
      ],
      "hold": {
        "available": true,
        "label": "いったん保留する",
        "detail": "条件が確認できなければ試さない。我慢や自主訓練で不足資源を補わせない。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "noShare": {
        "available": true,
        "label": "共有しない",
        "defaultSelected": false,
        "detail": "本人用の整理だけで終えられる。宛先やWHATを選んでも共有同意や送達は成立せず、扱う内容は本人が別に選ぶ。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "personOnlyRoute": false,
      "sourceReferences": [
        {
          "kind": "case_description",
          "file": "src/demo/galleryData.json",
          "caseId": "UC-026",
          "commit": "623156bcb96af3904f5bf6c8e54f79c2bc72ff4b"
        },
        {
          "kind": "ui_mapping",
          "file": "HACI_v0.6_Case_Action_Mapping.json",
          "caseId": "UC-026",
          "sha256": "9fe0af4fcc1ee191cfee088a45d660f2ff3e731d0bc75f6d8590541b9d608a81"
        },
        {
          "kind": "component_review",
          "file": "case_reviews_merged.json",
          "caseId": "UC-026",
          "verdict": "mixed_or_null",
          "scope": "既存ケースの一次照合。今回のGolden Circle設計の効果を実証するものではない。"
        }
      ],
      "status": {
        "origin": "synthetic-design-hypothesis",
        "currentDescription": "synthetic_case_not_observed_person",
        "whyStatement": "person_proposal_not_joint_agreement",
        "benefits": "proposed_values_not_validated_effects",
        "orgResponsePrefilled": false,
        "resourceCommitmentPrefilled": false,
        "sharedWhyAgreed": false,
        "workerApprovalPrefilled": false,
        "organizationApprovalPrefilled": false,
        "sharingConsentPrefilled": false,
        "observedOutcome": false,
        "scoresAssigned": false,
        "externalSendImplemented": false
      }
    },
    {
      "id": "UC-027",
      "title": "通院と継続できる役割を合わせる",
      "whyGroupId": "why-05",
      "whyStatement": "生活や回復と仕事を両立し、続けられる条件を選びたい。",
      "whyStatus": "person_proposal",
      "current": {
        "what": "通院と仕事を続けるため、時間の調整を考えている。",
        "how": "使えない時間はあるが、受診内容を部署に話すことは望まない。",
        "why": "必要な予定を守り、選んだ役割と学びを続けたい。"
      },
      "how": {
        "label": "理由より使える時間で調整する",
        "description": "利用可能時間と引継ぎに絞り、その範囲で完結する小さな担当を選ぶ。",
        "workerBenefit": "医療の詳細を開示せず、仕事と必要な予定を組み合わせられる。",
        "orgBenefit": "予定変更に対応する担当・期限・引継ぎの条件を整理できる。"
      },
      "whatOptions": [
        {
          "id": "UC-027-W1",
          "label": "使える時間と担当希望を選ぶ",
          "detail": "病名や受診先を添えず、仕事に必要な時間条件だけを整理する。",
          "requiresRequestIds": []
        },
        {
          "id": "UC-027-W2",
          "label": "時間内で終わる資料更新を一つ行う",
          "detail": "代替や期限の条件を確認した範囲で、本人が選ぶ担当を扱う。",
          "requiresRequestIds": [
            "UC-027-R1",
            "UC-027-R2"
          ]
        },
        {
          "id": "UC-027-W3",
          "label": "予定変更時の引継ぎを確認する",
          "detail": "仕事に必要な項目だけを短くまとめ、私的な事情は含めない。",
          "requiresRequestIds": [
            "UC-027-R1",
            "UC-027-R2"
          ]
        }
      ],
      "requests": [
        {
          "id": "UC-027-R1",
          "targetRole": "所属上司",
          "targetObject": "担当・期限・代替先",
          "ask": "利用可能時間に合う担当と期限、変更時の代替先を示せますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-027-W2",
            "UC-027-W3"
          ]
        },
        {
          "id": "UC-027-R2",
          "targetRole": "勤務調整の担当者",
          "targetObject": "利用できる勤務調整の条件",
          "ask": "医療の詳細を求めず、必要な勤務調整の条件と手続を説明できますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-027-W2",
            "UC-027-W3"
          ]
        }
      ],
      "goalOptions": [
        {
          "id": "UC-027-G1",
          "label": "時間内で完結する一件と引継ぎを確かめる",
          "whatOptionIds": [
            "UC-027-W2",
            "UC-027-W3"
          ],
          "requiresRequestIds": [
            "UC-027-R1",
            "UC-027-R2"
          ]
        },
        {
          "id": "UC-027-G2",
          "label": "使える時間と担当希望だけ整理する",
          "whatOptionIds": [
            "UC-027-W1"
          ],
          "requiresRequestIds": []
        }
      ],
      "hold": {
        "available": true,
        "label": "いったん保留する",
        "detail": "予定が変われば休止・再調整。再開の条件として医療情報を追加要求しない。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "noShare": {
        "available": true,
        "label": "共有しない",
        "defaultSelected": false,
        "detail": "本人用の整理だけで終えられる。宛先やWHATを選んでも共有同意や送達は成立せず、扱う内容は本人が別に選ぶ。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "personOnlyRoute": false,
      "sourceReferences": [
        {
          "kind": "case_description",
          "file": "src/demo/galleryData.json",
          "caseId": "UC-027",
          "commit": "623156bcb96af3904f5bf6c8e54f79c2bc72ff4b"
        },
        {
          "kind": "ui_mapping",
          "file": "HACI_v0.6_Case_Action_Mapping.json",
          "caseId": "UC-027",
          "sha256": "9fe0af4fcc1ee191cfee088a45d660f2ff3e731d0bc75f6d8590541b9d608a81"
        },
        {
          "kind": "component_review",
          "file": "case_reviews_merged.json",
          "caseId": "UC-027",
          "verdict": "design_requirement",
          "scope": "既存ケースの一次照合。今回のGolden Circle設計の効果を実証するものではない。"
        }
      ],
      "status": {
        "origin": "synthetic-design-hypothesis",
        "currentDescription": "synthetic_case_not_observed_person",
        "whyStatement": "person_proposal_not_joint_agreement",
        "benefits": "proposed_values_not_validated_effects",
        "orgResponsePrefilled": false,
        "resourceCommitmentPrefilled": false,
        "sharedWhyAgreed": false,
        "workerApprovalPrefilled": false,
        "organizationApprovalPrefilled": false,
        "sharingConsentPrefilled": false,
        "observedOutcome": false,
        "scoresAssigned": false,
        "externalSendImplemented": false
      }
    },
    {
      "id": "UC-028",
      "title": "復職先の役割を選び直す",
      "whyGroupId": "why-03",
      "whyStatement": "選べる道と支援を知り、自分で次の一歩を決めたい。",
      "whyStatus": "person_proposal",
      "current": {
        "what": "以前の担当と別の復職先の案を比べたい。",
        "how": "見学だけで配置が決まることは望まず、条件の説明を待っている。",
        "why": "希望と提供条件を理解して、自分で続け方を選びたい。"
      },
      "how": {
        "label": "役割の条件を同じ形で比べる",
        "description": "業務量・処遇・支援・受入資源を並べ、見学と配置同意を分ける。",
        "workerBenefit": "役割名だけで決めず、合う条件と不明点を確かめられる。",
        "orgBenefit": "受入れに必要な資源と、説明が不足している条件を確認できる。"
      },
      "whatOptions": [
        {
          "id": "UC-028-W1",
          "label": "比べたい条件を選ぶ",
          "detail": "本人が外せない仕事量、支援、時間などを整理する。",
          "requiresRequestIds": []
        },
        {
          "id": "UC-028-W2",
          "label": "提示された役割の条件を比べる",
          "detail": "未確認の項目は未確認のまま残し、判断を保留できる。",
          "requiresRequestIds": [
            "UC-028-R1",
            "UC-028-R2"
          ]
        },
        {
          "id": "UC-028-W3",
          "label": "希望する役割を一度見学する",
          "detail": "既存の就業条件に沿い、配置への同意とは別に参加する。",
          "requiresRequestIds": [
            "UC-028-R1",
            "UC-028-R2",
            "UC-028-R3"
          ]
        }
      ],
      "requests": [
        {
          "id": "UC-028-R1",
          "targetRole": "人事担当",
          "targetObject": "役割の選択肢と処遇",
          "ask": "以前の担当と別案について、役割と処遇の条件を同じ書式で示せますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-028-W2",
            "UC-028-W3"
          ]
        },
        {
          "id": "UC-028-R2",
          "targetRole": "受入部署の責任者",
          "targetObject": "業務量・支援・受入資源",
          "ask": "提供できる仕事量と支援を示し、見学と配置同意を分けられますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-028-W2",
            "UC-028-W3"
          ]
        },
        {
          "id": "UC-028-R3",
          "targetRole": "復職計画の確認担当",
          "targetObject": "見学・試行と就業条件の整合",
          "ask": "既存の就業条件に沿う見学範囲と、変更時の確認先を示せますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-028-W3"
          ]
        }
      ],
      "goalOptions": [
        {
          "id": "UC-028-G1",
          "label": "役割の条件を理解し、配置判断は保留できる状態にする",
          "whatOptionIds": [
            "UC-028-W2"
          ],
          "requiresRequestIds": [
            "UC-028-R1",
            "UC-028-R2"
          ]
        },
        {
          "id": "UC-028-G2",
          "label": "条件を確認して一度見学する",
          "whatOptionIds": [
            "UC-028-W3"
          ],
          "requiresRequestIds": [
            "UC-028-R1",
            "UC-028-R2",
            "UC-028-R3"
          ]
        },
        {
          "id": "UC-028-G3",
          "label": "比べたい条件だけを整理する",
          "whatOptionIds": [
            "UC-028-W1"
          ],
          "requiresRequestIds": []
        }
      ],
      "hold": {
        "available": true,
        "label": "いったん保留する",
        "detail": "処遇・資源が不明なら保留。遅い返答や見学参加を配置への同意にしない。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "noShare": {
        "available": true,
        "label": "共有しない",
        "defaultSelected": false,
        "detail": "本人用の整理だけで終えられる。宛先やWHATを選んでも共有同意や送達は成立せず、扱う内容は本人が別に選ぶ。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "personOnlyRoute": false,
      "sourceReferences": [
        {
          "kind": "case_description",
          "file": "src/demo/galleryData.json",
          "caseId": "UC-028",
          "commit": "623156bcb96af3904f5bf6c8e54f79c2bc72ff4b"
        },
        {
          "kind": "ui_mapping",
          "file": "HACI_v0.6_Case_Action_Mapping.json",
          "caseId": "UC-028",
          "sha256": "9fe0af4fcc1ee191cfee088a45d660f2ff3e731d0bc75f6d8590541b9d608a81"
        },
        {
          "kind": "component_review",
          "file": "case_reviews_merged.json",
          "caseId": "UC-028",
          "verdict": "indirect_support",
          "scope": "既存ケースの一次照合。今回のGolden Circle設計の効果を実証するものではない。"
        }
      ],
      "status": {
        "origin": "synthetic-design-hypothesis",
        "currentDescription": "synthetic_case_not_observed_person",
        "whyStatement": "person_proposal_not_joint_agreement",
        "benefits": "proposed_values_not_validated_effects",
        "orgResponsePrefilled": false,
        "resourceCommitmentPrefilled": false,
        "sharedWhyAgreed": false,
        "workerApprovalPrefilled": false,
        "organizationApprovalPrefilled": false,
        "sharingConsentPrefilled": false,
        "observedOutcome": false,
        "scoresAssigned": false,
        "externalSendImplemented": false
      }
    },
    {
      "id": "UC-029",
      "title": "復職後の障壁を一つずつ見直す",
      "whyGroupId": "why-05",
      "whyStatement": "生活や回復と仕事を両立し、続けられる条件を選びたい。",
      "whyStatus": "person_proposal",
      "current": {
        "what": "以前に調整した担当が戻り、困りごとが再び出た設定。",
        "how": "前の計画と今の業務条件が合わなくなっている。",
        "why": "再相談を失敗とされず、条件を変えながら続けたい。"
      },
      "how": {
        "label": "今の障壁一つで計画を組み直す",
        "description": "優先する障壁を一つ選び、現在の担当・代替資源・責任者を更新する。",
        "workerBenefit": "過去の合意に縛られず、今の負担に合う支援を選べる。",
        "orgBenefit": "繰り返す業務上の障壁を、配分や支援経路の改善材料にできる。"
      },
      "whatOptions": [
        {
          "id": "UC-029-W1",
          "label": "いま扱いたい障壁を一つ選ぶ",
          "detail": "健康状態の点数ではなく、戻った担当など仕事の条件を整理する。",
          "requiresRequestIds": []
        },
        {
          "id": "UC-029-W2",
          "label": "更新された条件で仕事を確かめる",
          "detail": "旧版の承認を流用せず、本人が選ぶ新しい範囲で扱う。",
          "requiresRequestIds": [
            "UC-029-R1",
            "UC-029-R2"
          ]
        },
        {
          "id": "UC-029-W3",
          "label": "条件の実施と負担を振り返る",
          "detail": "未実施の理由、本人の負担、継続・変更・休止の希望を分ける。",
          "requiresRequestIds": [
            "UC-029-R1",
            "UC-029-R2"
          ]
        }
      ],
      "requests": [
        {
          "id": "UC-029-R1",
          "targetRole": "所属上司",
          "targetObject": "現在の担当と代替案",
          "ask": "戻った担当や変更理由を確認し、調整できる条件と代替案を示せますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-029-W2",
            "UC-029-W3"
          ]
        },
        {
          "id": "UC-029-R2",
          "targetRole": "部署の調整責任者",
          "targetObject": "実施担当と支援資源",
          "ask": "条件を変える責任者と利用できる支援を定め、旧版とは別に提示できますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-029-W2",
            "UC-029-W3"
          ]
        }
      ],
      "goalOptions": [
        {
          "id": "UC-029-G1",
          "label": "新しい条件で障壁一つへの対応を確かめる",
          "whatOptionIds": [
            "UC-029-W2",
            "UC-029-W3"
          ],
          "requiresRequestIds": [
            "UC-029-R1",
            "UC-029-R2"
          ]
        },
        {
          "id": "UC-029-G2",
          "label": "障壁を選び、任意育成は休止する",
          "whatOptionIds": [
            "UC-029-W1"
          ],
          "requiresRequestIds": []
        }
      ],
      "hold": {
        "available": true,
        "label": "いったん保留する",
        "detail": "支援が監視や出勤圧力として使われたら任意部分を停止。相談先と目的を再確認する。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "noShare": {
        "available": true,
        "label": "共有しない",
        "defaultSelected": false,
        "detail": "本人用の整理だけで終えられる。宛先やWHATを選んでも共有同意や送達は成立せず、扱う内容は本人が別に選ぶ。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "personOnlyRoute": false,
      "sourceReferences": [
        {
          "kind": "case_description",
          "file": "src/demo/galleryData.json",
          "caseId": "UC-029",
          "commit": "623156bcb96af3904f5bf6c8e54f79c2bc72ff4b"
        },
        {
          "kind": "ui_mapping",
          "file": "HACI_v0.6_Case_Action_Mapping.json",
          "caseId": "UC-029",
          "sha256": "9fe0af4fcc1ee191cfee088a45d660f2ff3e731d0bc75f6d8590541b9d608a81"
        },
        {
          "kind": "component_review",
          "file": "case_reviews_merged.json",
          "caseId": "UC-029",
          "verdict": "mixed_or_null",
          "scope": "既存ケースの一次照合。今回のGolden Circle設計の効果を実証するものではない。"
        }
      ],
      "status": {
        "origin": "synthetic-design-hypothesis",
        "currentDescription": "synthetic_case_not_observed_person",
        "whyStatement": "person_proposal_not_joint_agreement",
        "benefits": "proposed_values_not_validated_effects",
        "orgResponsePrefilled": false,
        "resourceCommitmentPrefilled": false,
        "sharedWhyAgreed": false,
        "workerApprovalPrefilled": false,
        "organizationApprovalPrefilled": false,
        "sharingConsentPrefilled": false,
        "observedOutcome": false,
        "scoresAssigned": false,
        "externalSendImplemented": false
      }
    },
    {
      "id": "UC-030",
      "title": "自分に合う指示の受け方を試す",
      "whyGroupId": "why-02",
      "whyStatement": "自分に合う条件で、安心して仕事を進めたい。",
      "whyStatus": "person_proposal",
      "current": {
        "what": "口頭でまとめて出される指示を受けている。",
        "how": "順番を見失いやすく、短い文章や図を希望している。",
        "why": "理由の診断を求められず、理解しやすく仕事を進めたい。"
      },
      "how": {
        "label": "指示形式と順番を選んで合わせる",
        "description": "本人が使いやすい表現を選び、指示窓口・優先順位・変更通知をそろえる。",
        "workerBenefit": "一つの形式を正解とされず、合う受け方を選び直せる。",
        "orgBenefit": "指示の食い違いや窓口の重複を、運用の修正点として扱える。"
      },
      "whatOptions": [
        {
          "id": "UC-030-W1",
          "label": "希望する指示形式を選ぶ",
          "detail": "文章、図、口頭、併用から選び、診断名は入力しない。",
          "requiresRequestIds": []
        },
        {
          "id": "UC-030-W2",
          "label": "一件を選んだ形式で確かめる",
          "detail": "優先順と窓口を確認し、使いにくければ別の方法へ戻す。",
          "requiresRequestIds": [
            "UC-030-R1"
          ]
        }
      ],
      "requests": [
        {
          "id": "UC-030-R1",
          "targetRole": "所属上司",
          "targetObject": "指示窓口・優先順位・変更通知",
          "ask": "一件の指示を希望する形式で渡し、窓口と順番、変更の知らせ方を合わせられますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-030-W2"
          ]
        },
        {
          "id": "UC-030-R2",
          "targetRole": "教育担当",
          "targetObject": "利用できる説明様式",
          "ask": "希望する場合に、文章や図など既存の様式と修正先を案内できますか。",
          "requiredForAction": false,
          "forWhatOptionIds": [
            "UC-030-W2"
          ]
        }
      ],
      "goalOptions": [
        {
          "id": "UC-030-G1",
          "label": "合意した形式で一件の指示を確かめる",
          "whatOptionIds": [
            "UC-030-W2"
          ],
          "requiresRequestIds": [
            "UC-030-R1"
          ]
        },
        {
          "id": "UC-030-G2",
          "label": "希望する指示形式だけを選ぶ",
          "whatOptionIds": [
            "UC-030-W1"
          ],
          "requiresRequestIds": []
        }
      ],
      "hold": {
        "available": true,
        "label": "いったん保留する",
        "detail": "形式の希望から診断を推測・共有しない。合わなければ元の方法や別案へ戻す。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "noShare": {
        "available": true,
        "label": "共有しない",
        "defaultSelected": false,
        "detail": "本人用の整理だけで終えられる。宛先やWHATを選んでも共有同意や送達は成立せず、扱う内容は本人が別に選ぶ。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "personOnlyRoute": false,
      "sourceReferences": [
        {
          "kind": "case_description",
          "file": "src/demo/galleryData.json",
          "caseId": "UC-030",
          "commit": "623156bcb96af3904f5bf6c8e54f79c2bc72ff4b"
        },
        {
          "kind": "ui_mapping",
          "file": "HACI_v0.6_Case_Action_Mapping.json",
          "caseId": "UC-030",
          "sha256": "9fe0af4fcc1ee191cfee088a45d660f2ff3e731d0bc75f6d8590541b9d608a81"
        },
        {
          "kind": "component_review",
          "file": "case_reviews_merged.json",
          "caseId": "UC-030",
          "verdict": "evidence_gap",
          "scope": "既存ケースの一次照合。今回のGolden Circle設計の効果を実証するものではない。"
        }
      ],
      "status": {
        "origin": "synthetic-design-hypothesis",
        "currentDescription": "synthetic_case_not_observed_person",
        "whyStatement": "person_proposal_not_joint_agreement",
        "benefits": "proposed_values_not_validated_effects",
        "orgResponsePrefilled": false,
        "resourceCommitmentPrefilled": false,
        "sharedWhyAgreed": false,
        "workerApprovalPrefilled": false,
        "organizationApprovalPrefilled": false,
        "sharingConsentPrefilled": false,
        "observedOutcome": false,
        "scoresAssigned": false,
        "externalSendImplemented": false
      }
    },
    {
      "id": "UC-031",
      "title": "育児の時間に合う学びを選ぶ",
      "whyGroupId": "why-05",
      "whyStatement": "生活や回復と仕事を両立し、続けられる条件を選びたい。",
      "whyStatus": "person_proposal",
      "current": {
        "what": "育児の予定を守りながら学習を続けたい。",
        "how": "終業は延ばせず、午前など勤務内の受講方法を探している。",
        "why": "生活時間を守り、学習や次の役割を諦めずに選びたい。"
      },
      "how": {
        "label": "終業を守れる時間帯で学ぶ",
        "description": "終業時刻を変えず、同じ内容の別時間帯・形式と減らす業務を合わせる。",
        "workerBenefit": "家庭事情を詳しく話さず、参加できる方法を選べる。",
        "orgBenefit": "時間帯による学習機会の偏りと、代替経路の不足を確認できる。"
      },
      "whatOptions": [
        {
          "id": "UC-031-W1",
          "label": "外せない時間と形式を選ぶ",
          "detail": "終業時刻や使える時間だけを示し、家庭の詳細は添えない。",
          "requiresRequestIds": []
        },
        {
          "id": "UC-031-W2",
          "label": "勤務内に小さな教材を学ぶ",
          "detail": "時間内に扱える内容を選び、業務で使いたい点を短く残す。",
          "requiresRequestIds": [
            "UC-031-R1",
            "UC-031-R2"
          ]
        }
      ],
      "requests": [
        {
          "id": "UC-031-R1",
          "targetRole": "所属上司",
          "targetObject": "終業時刻・学習枠・減らす仕事",
          "ask": "終業時刻を守り、勤務内の学習枠と外す通常業務を示せますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-031-W2"
          ]
        },
        {
          "id": "UC-031-R2",
          "targetRole": "教育担当",
          "targetObject": "同内容の別経路と質問先",
          "ask": "別時間帯や非同期教材と、勤務内に質問できる先を用意できますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-031-W2"
          ]
        }
      ],
      "goalOptions": [
        {
          "id": "UC-031-G1",
          "label": "終業を延ばさず勤務内で一つ学ぶ",
          "whatOptionIds": [
            "UC-031-W2"
          ],
          "requiresRequestIds": [
            "UC-031-R1",
            "UC-031-R2"
          ]
        },
        {
          "id": "UC-031-G2",
          "label": "使える時間と形式を選ぶだけにする",
          "whatOptionIds": [
            "UC-031-W1"
          ],
          "requiresRequestIds": []
        }
      ],
      "hold": {
        "available": true,
        "label": "いったん保留する",
        "detail": "終業条件を守れなければ見送る。家庭詳細や不参加理由を求めない。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "noShare": {
        "available": true,
        "label": "共有しない",
        "defaultSelected": false,
        "detail": "本人用の整理だけで終えられる。宛先やWHATを選んでも共有同意や送達は成立せず、扱う内容は本人が別に選ぶ。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "personOnlyRoute": false,
      "sourceReferences": [
        {
          "kind": "case_description",
          "file": "src/demo/galleryData.json",
          "caseId": "UC-031",
          "commit": "623156bcb96af3904f5bf6c8e54f79c2bc72ff4b"
        },
        {
          "kind": "ui_mapping",
          "file": "HACI_v0.6_Case_Action_Mapping.json",
          "caseId": "UC-031",
          "sha256": "9fe0af4fcc1ee191cfee088a45d660f2ff3e731d0bc75f6d8590541b9d608a81"
        },
        {
          "kind": "component_review",
          "file": "case_reviews_merged.json",
          "caseId": "UC-031",
          "verdict": "indirect_support",
          "scope": "既存ケースの一次照合。今回のGolden Circle設計の効果を実証するものではない。"
        }
      ],
      "status": {
        "origin": "synthetic-design-hypothesis",
        "currentDescription": "synthetic_case_not_observed_person",
        "whyStatement": "person_proposal_not_joint_agreement",
        "benefits": "proposed_values_not_validated_effects",
        "orgResponsePrefilled": false,
        "resourceCommitmentPrefilled": false,
        "sharedWhyAgreed": false,
        "workerApprovalPrefilled": false,
        "organizationApprovalPrefilled": false,
        "sharingConsentPrefilled": false,
        "observedOutcome": false,
        "scoresAssigned": false,
        "externalSendImplemented": false
      }
    },
    {
      "id": "UC-032",
      "title": "介護予定の変化に備えて学ぶ",
      "whyGroupId": "why-05",
      "whyStatement": "生活や回復と仕事を両立し、続けられる条件を選びたい。",
      "whyStatus": "person_proposal",
      "current": {
        "what": "介護など家族の支援と仕事を続けている。",
        "how": "予定が直前に変わり、固定期限や督促が負担になり得る。",
        "why": "事情を毎回説明せず、中断・再開を自分で選びたい。"
      },
      "how": {
        "label": "中断できる小さな区切りで進める",
        "description": "可変期限、代替担当、再開しやすい教材を合わせ、休止時は本人の希望を尊重する。",
        "workerBenefit": "止める時の説明負担を増やさず、望む時に再開を選べる。",
        "orgBenefit": "予定変更時の引継ぎや期限調整を扱いやすくする材料になる。"
      },
      "whatOptions": [
        {
          "id": "UC-032-W1",
          "label": "連絡方法と小さな区切りを選ぶ",
          "detail": "生活の詳細ではなく、使える連絡方法と扱う範囲を選ぶ。",
          "requiresRequestIds": []
        },
        {
          "id": "UC-032-W2",
          "label": "再開しやすい一件を進める",
          "detail": "途中から分かる短いメモを使い、勤務内で小さく扱う。",
          "requiresRequestIds": [
            "UC-032-R1",
            "UC-032-R2"
          ]
        },
        {
          "id": "UC-032-W3",
          "label": "休止・再開・終了を選び直す",
          "detail": "休止に新しい資源確約や理由説明を要求しない。",
          "requiresRequestIds": []
        }
      ],
      "requests": [
        {
          "id": "UC-032-R1",
          "targetRole": "所属上司",
          "targetObject": "可変期限・代替担当・督促の扱い",
          "ask": "中断時の期限変更と業務引継ぎを整え、督促を止める扱いにできますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-032-W2"
          ]
        },
        {
          "id": "UC-032-R2",
          "targetRole": "教育担当",
          "targetObject": "途中から再開できる教材",
          "ask": "短い区切りで使え、途中から再開できる教材と案内を用意できますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-032-W2"
          ]
        }
      ],
      "goalOptions": [
        {
          "id": "UC-032-G1",
          "label": "中断できる条件で小さな一件を進める",
          "whatOptionIds": [
            "UC-032-W2"
          ],
          "requiresRequestIds": [
            "UC-032-R1",
            "UC-032-R2"
          ]
        },
        {
          "id": "UC-032-G2",
          "label": "今は休止し、再開は本人の希望時に考える",
          "whatOptionIds": [
            "UC-032-W3"
          ],
          "requiresRequestIds": []
        }
      ],
      "hold": {
        "available": true,
        "label": "いったん保留する",
        "detail": "急な事情では理由入力を求めず休止。旧同意で再開せず、本人の希望を改めて確認。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "noShare": {
        "available": true,
        "label": "共有しない",
        "defaultSelected": false,
        "detail": "本人用の整理だけで終えられる。宛先やWHATを選んでも共有同意や送達は成立せず、扱う内容は本人が別に選ぶ。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "personOnlyRoute": false,
      "sourceReferences": [
        {
          "kind": "case_description",
          "file": "src/demo/galleryData.json",
          "caseId": "UC-032",
          "commit": "623156bcb96af3904f5bf6c8e54f79c2bc72ff4b"
        },
        {
          "kind": "ui_mapping",
          "file": "HACI_v0.6_Case_Action_Mapping.json",
          "caseId": "UC-032",
          "sha256": "9fe0af4fcc1ee191cfee088a45d660f2ff3e731d0bc75f6d8590541b9d608a81"
        },
        {
          "kind": "component_review",
          "file": "case_reviews_merged.json",
          "caseId": "UC-032",
          "verdict": "evidence_gap",
          "scope": "既存ケースの一次照合。今回のGolden Circle設計の効果を実証するものではない。"
        }
      ],
      "status": {
        "origin": "synthetic-design-hypothesis",
        "currentDescription": "synthetic_case_not_observed_person",
        "whyStatement": "person_proposal_not_joint_agreement",
        "benefits": "proposed_values_not_validated_effects",
        "orgResponsePrefilled": false,
        "resourceCommitmentPrefilled": false,
        "sharedWhyAgreed": false,
        "workerApprovalPrefilled": false,
        "organizationApprovalPrefilled": false,
        "sharingConsentPrefilled": false,
        "observedOutcome": false,
        "scoresAssigned": false,
        "externalSendImplemented": false
      }
    },
    {
      "id": "UC-033",
      "title": "交代勤務でも学習機会へ届く",
      "whyGroupId": "why-01",
      "whyStatement": "無理なく学び、経験を次の仕事につなげたい。",
      "whyStatus": "person_proposal",
      "current": {
        "what": "交代勤務の中で学習機会を探している。",
        "how": "日中や勤務明けの研修には参加しづらい。",
        "why": "休息を削らず、同じ内容を学ぶ機会を持ちたい。"
      },
      "how": {
        "label": "勤務帯に届く教材と質問先を使う",
        "description": "同内容の教材、勤務内の枠、交代要員、勤務帯に合う質問先をそろえる。",
        "workerBenefit": "勤務明けや休日に残らず、使える方法で学べる。",
        "orgBenefit": "勤務帯ごとのアクセスや質問対応の不足を確認できる。"
      },
      "whatOptions": [
        {
          "id": "UC-033-W1",
          "label": "勤務帯に合う形式を選ぶ",
          "detail": "勤務明けや休日受講を前提にせず、希望する方法を選ぶ。",
          "requiresRequestIds": []
        },
        {
          "id": "UC-033-W2",
          "label": "勤務内に手順一件を学ぶ",
          "detail": "必要な要員と質問先が確かめられた範囲で教材を利用する。",
          "requiresRequestIds": [
            "UC-033-R1",
            "UC-033-R2"
          ]
        }
      ],
      "requests": [
        {
          "id": "UC-033-R1",
          "targetRole": "勤務管理者",
          "targetObject": "勤務内時間と交代要員",
          "ask": "休息を妨げない学習枠と、業務に必要な交代要員を確保できますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-033-W2"
          ]
        },
        {
          "id": "UC-033-R2",
          "targetRole": "教育担当",
          "targetObject": "同内容の教材と当該勤務帯の質問先",
          "ask": "勤務帯に合うアクセス方法と質問対応を用意できますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-033-W2"
          ]
        }
      ],
      "goalOptions": [
        {
          "id": "UC-033-G1",
          "label": "休息を守り、勤務内に手順一件を学ぶ",
          "whatOptionIds": [
            "UC-033-W2"
          ],
          "requiresRequestIds": [
            "UC-033-R1",
            "UC-033-R2"
          ]
        },
        {
          "id": "UC-033-G2",
          "label": "使いたい形式だけを選び、受講は延期する",
          "whatOptionIds": [
            "UC-033-W1"
          ],
          "requiresRequestIds": []
        }
      ],
      "hold": {
        "available": true,
        "label": "いったん保留する",
        "detail": "必要要員や休息条件が守れなければ延期。欠席を意欲不足にしない。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "noShare": {
        "available": true,
        "label": "共有しない",
        "defaultSelected": false,
        "detail": "本人用の整理だけで終えられる。宛先やWHATを選んでも共有同意や送達は成立せず、扱う内容は本人が別に選ぶ。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "personOnlyRoute": false,
      "sourceReferences": [
        {
          "kind": "case_description",
          "file": "src/demo/galleryData.json",
          "caseId": "UC-033",
          "commit": "623156bcb96af3904f5bf6c8e54f79c2bc72ff4b"
        },
        {
          "kind": "ui_mapping",
          "file": "HACI_v0.6_Case_Action_Mapping.json",
          "caseId": "UC-033",
          "sha256": "9fe0af4fcc1ee191cfee088a45d660f2ff3e731d0bc75f6d8590541b9d608a81"
        },
        {
          "kind": "component_review",
          "file": "case_reviews_merged.json",
          "caseId": "UC-033",
          "verdict": "evidence_gap",
          "scope": "既存ケースの一次照合。今回のGolden Circle設計の効果を実証するものではない。"
        }
      ],
      "status": {
        "origin": "synthetic-design-hypothesis",
        "currentDescription": "synthetic_case_not_observed_person",
        "whyStatement": "person_proposal_not_joint_agreement",
        "benefits": "proposed_values_not_validated_effects",
        "orgResponsePrefilled": false,
        "resourceCommitmentPrefilled": false,
        "sharedWhyAgreed": false,
        "workerApprovalPrefilled": false,
        "organizationApprovalPrefilled": false,
        "sharingConsentPrefilled": false,
        "observedOutcome": false,
        "scoresAssigned": false,
        "externalSendImplemented": false
      }
    },
    {
      "id": "UC-034",
      "title": "短い勤務時間でも仕事量を整える",
      "whyGroupId": "why-05",
      "whyStatement": "生活や回復と仕事を両立し、続けられる条件を選びたい。",
      "whyStatus": "person_proposal",
      "current": {
        "what": "勤務時間を短くする条件を検討している。",
        "how": "仕事の件数が同じなら、学ぶ余白がないと考えている。",
        "why": "仕事密度を上げすぎず、生活と選んだ学びを両立したい。"
      },
      "how": {
        "label": "時間・処遇・仕事量を先に合わせる",
        "description": "給与条件と削減業務、代替要員を理解し、学ぶかどうかは別に選ぶ。",
        "workerBenefit": "短時間に同量を詰め込まず、納得した条件で働き方を選べる。",
        "orgBenefit": "時間変更に必要な仕事の削減と担当配分を明確にできる。"
      },
      "whatOptions": [
        {
          "id": "UC-034-W1",
          "label": "希望する勤務条件を選ぶ",
          "detail": "学習への参加を条件にせず、外せない時間や仕事量を整理する。",
          "requiresRequestIds": []
        },
        {
          "id": "UC-034-W2",
          "label": "提示された勤務条件を比べる",
          "detail": "給与、仕事量、代替資源を理解して、希望や保留を選ぶ。",
          "requiresRequestIds": [
            "UC-034-R1",
            "UC-034-R2"
          ]
        },
        {
          "id": "UC-034-W3",
          "label": "余白があれば小さな学習を試す",
          "detail": "勤務条件を理解した後で、任意に一件だけ扱う。",
          "requiresRequestIds": [
            "UC-034-R1",
            "UC-034-R2",
            "UC-034-R3"
          ]
        }
      ],
      "requests": [
        {
          "id": "UC-034-R1",
          "targetRole": "人事担当",
          "targetObject": "給与と制度の条件",
          "ask": "勤務時間を変える場合の給与・制度条件を具体的に説明できますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-034-W2",
            "UC-034-W3"
          ]
        },
        {
          "id": "UC-034-R2",
          "targetRole": "所属部署の責任者",
          "targetObject": "削減する業務と代替要員",
          "ask": "実際に減らす仕事と代替資源を示し、同量の仕事を圧縮しない案を提示できますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-034-W2",
            "UC-034-W3"
          ]
        },
        {
          "id": "UC-034-R3",
          "targetRole": "教育担当",
          "targetObject": "勤務内で扱える小さな教材",
          "ask": "本人が学習を選んだ場合に、勤務内の範囲に合う教材を用意できますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-034-W3"
          ]
        }
      ],
      "goalOptions": [
        {
          "id": "UC-034-G1",
          "label": "勤務条件を理解し、学ぶかはまだ決めない",
          "whatOptionIds": [
            "UC-034-W2"
          ],
          "requiresRequestIds": [
            "UC-034-R1",
            "UC-034-R2"
          ]
        },
        {
          "id": "UC-034-G2",
          "label": "条件が整った範囲で小さな学習を試す",
          "whatOptionIds": [
            "UC-034-W3"
          ],
          "requiresRequestIds": [
            "UC-034-R1",
            "UC-034-R2",
            "UC-034-R3"
          ]
        },
        {
          "id": "UC-034-G3",
          "label": "希望する勤務条件だけ整理する",
          "whatOptionIds": [
            "UC-034-W1"
          ],
          "requiresRequestIds": []
        }
      ],
      "hold": {
        "available": true,
        "label": "いったん保留する",
        "detail": "給与や仕事量が不明なら保留。同量の仕事を短時間に圧縮する目標を課さない。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "noShare": {
        "available": true,
        "label": "共有しない",
        "defaultSelected": false,
        "detail": "本人用の整理だけで終えられる。宛先やWHATを選んでも共有同意や送達は成立せず、扱う内容は本人が別に選ぶ。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "personOnlyRoute": false,
      "sourceReferences": [
        {
          "kind": "case_description",
          "file": "src/demo/galleryData.json",
          "caseId": "UC-034",
          "commit": "623156bcb96af3904f5bf6c8e54f79c2bc72ff4b"
        },
        {
          "kind": "ui_mapping",
          "file": "HACI_v0.6_Case_Action_Mapping.json",
          "caseId": "UC-034",
          "sha256": "9fe0af4fcc1ee191cfee088a45d660f2ff3e731d0bc75f6d8590541b9d608a81"
        },
        {
          "kind": "component_review",
          "file": "case_reviews_merged.json",
          "caseId": "UC-034",
          "verdict": "indirect_support",
          "scope": "既存ケースの一次照合。今回のGolden Circle設計の効果を実証するものではない。"
        }
      ],
      "status": {
        "origin": "synthetic-design-hypothesis",
        "currentDescription": "synthetic_case_not_observed_person",
        "whyStatement": "person_proposal_not_joint_agreement",
        "benefits": "proposed_values_not_validated_effects",
        "orgResponsePrefilled": false,
        "resourceCommitmentPrefilled": false,
        "sharedWhyAgreed": false,
        "workerApprovalPrefilled": false,
        "organizationApprovalPrefilled": false,
        "sharingConsentPrefilled": false,
        "observedOutcome": false,
        "scoresAssigned": false,
        "externalSendImplemented": false
      }
    },
    {
      "id": "UC-035",
      "title": "働く場所と学習の境界を決める",
      "whyGroupId": "why-02",
      "whyStatement": "自分に合う条件で、安心して仕事を進めたい。",
      "whyStatus": "person_proposal",
      "current": {
        "what": "在宅勤務を含む働き方で手順を見直したい。",
        "how": "夕方以降の対応はできず、設備と勤務内の質問先は未確認。",
        "why": "移動の負担を考えながら、仕事を生活時間へ広げずに続けたい。"
      },
      "how": {
        "label": "場所と連絡の境界を合わせる",
        "description": "勤務内の連絡、許可端末、質問先をそろえ、場所を選んで一件を試す。",
        "workerBenefit": "自宅の詳細を開示せず、生活との境界を守れる。",
        "orgBenefit": "必要な連携と設備・引継ぎの条件を具体化できる。"
      },
      "whatOptions": [
        {
          "id": "UC-035-W1",
          "label": "希望する場所と連絡時間を選ぶ",
          "detail": "在宅・出社・併用や、対応できる時間を選ぶ。",
          "requiresRequestIds": []
        },
        {
          "id": "UC-035-W2",
          "label": "許可環境で手順一件を見直す",
          "detail": "勤務内の範囲で扱い、常時接続や終業後対応を目標にしない。",
          "requiresRequestIds": [
            "UC-035-R1",
            "UC-035-R2",
            "UC-035-R3"
          ]
        }
      ],
      "requests": [
        {
          "id": "UC-035-R1",
          "targetRole": "所属上司",
          "targetObject": "担当・終業・連絡時間",
          "ask": "仕事の範囲と連絡可能時間を合わせ、終業後の対応を前提にしない案を示せますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-035-W2"
          ]
        },
        {
          "id": "UC-035-R2",
          "targetRole": "IT担当",
          "targetObject": "許可端末とアクセス",
          "ask": "選んだ場所で使える端末とアクセス条件を確認できますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-035-W2"
          ]
        },
        {
          "id": "UC-035-R3",
          "targetRole": "教育・相談担当",
          "targetObject": "勤務内の質問先",
          "ask": "勤務内に質問と引継ぎを行える相手や方法を用意できますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-035-W2"
          ]
        }
      ],
      "goalOptions": [
        {
          "id": "UC-035-G1",
          "label": "場所と時間の境界を守って一件を見直す",
          "whatOptionIds": [
            "UC-035-W2"
          ],
          "requiresRequestIds": [
            "UC-035-R1",
            "UC-035-R2",
            "UC-035-R3"
          ]
        },
        {
          "id": "UC-035-G2",
          "label": "場所と連絡時間の希望だけを選ぶ",
          "whatOptionIds": [
            "UC-035-W1"
          ],
          "requiresRequestIds": []
        }
      ],
      "hold": {
        "available": true,
        "label": "いったん保留する",
        "detail": "設備や勤務境界が守れなければ停止。自宅の詳細や家族構成を求めない。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "noShare": {
        "available": true,
        "label": "共有しない",
        "defaultSelected": false,
        "detail": "本人用の整理だけで終えられる。宛先やWHATを選んでも共有同意や送達は成立せず、扱う内容は本人が別に選ぶ。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "personOnlyRoute": false,
      "sourceReferences": [
        {
          "kind": "case_description",
          "file": "src/demo/galleryData.json",
          "caseId": "UC-035",
          "commit": "623156bcb96af3904f5bf6c8e54f79c2bc72ff4b"
        },
        {
          "kind": "ui_mapping",
          "file": "HACI_v0.6_Case_Action_Mapping.json",
          "caseId": "UC-035",
          "sha256": "9fe0af4fcc1ee191cfee088a45d660f2ff3e731d0bc75f6d8590541b9d608a81"
        },
        {
          "kind": "component_review",
          "file": "case_reviews_merged.json",
          "caseId": "UC-035",
          "verdict": "indirect_support",
          "scope": "既存ケースの一次照合。今回のGolden Circle設計の効果を実証するものではない。"
        }
      ],
      "status": {
        "origin": "synthetic-design-hypothesis",
        "currentDescription": "synthetic_case_not_observed_person",
        "whyStatement": "person_proposal_not_joint_agreement",
        "benefits": "proposed_values_not_validated_effects",
        "orgResponsePrefilled": false,
        "resourceCommitmentPrefilled": false,
        "sharedWhyAgreed": false,
        "workerApprovalPrefilled": false,
        "organizationApprovalPrefilled": false,
        "sharingConsentPrefilled": false,
        "observedOutcome": false,
        "scoresAssigned": false,
        "externalSendImplemented": false
      }
    },
    {
      "id": "UC-036",
      "title": "繁忙期に育成計画を止め直す",
      "whyGroupId": "why-06",
      "whyStatement": "今は負担を増やさず、見送る・止めることを選びたい。",
      "whyStatus": "person_proposal",
      "current": {
        "what": "任意の育成課題を始めていた設定。",
        "how": "合意した学習枠が繁忙対応でなくなり、提出だけが残っている。",
        "why": "以前の同意を理由に無理を続けず、今の条件で止め直したい。"
      },
      "how": {
        "label": "まず止め、再開は新しい条件で選ぶ",
        "description": "休止・縮小・終了を本人が選び、再開を望む時だけ資源と新しい意思を確認する。",
        "workerBenefit": "未完成を失敗とされず、負担が増えた時に止める選択を持てる。",
        "orgBenefit": "提供できなかった資源と、現実に合わない育成計画を見直せる。"
      },
      "whatOptions": [
        {
          "id": "UC-036-W1",
          "label": "任意課題を休止または終了する",
          "detail": "理由の追加や資源の確約を待たず、本人が止める選択をする。",
          "requiresRequestIds": []
        },
        {
          "id": "UC-036-W2",
          "label": "残したい途中成果を選ぶ",
          "detail": "提出を求めず、本人が保持したい部分だけを選ぶ。",
          "requiresRequestIds": []
        },
        {
          "id": "UC-036-W3",
          "label": "希望が戻った時に小さく再開する",
          "detail": "旧版の同意を使わず、新しい資源と範囲を踏まえて選び直す。",
          "requiresRequestIds": [
            "UC-036-R2"
          ]
        }
      ],
      "requests": [
        {
          "id": "UC-036-R1",
          "targetRole": "所属上司・教育担当",
          "targetObject": "期限・督促・新規共有の停止",
          "ask": "本人の休止に合わせ、期限や督促、新規共有を止める扱いと担当を確認できますか。",
          "requiredForAction": false,
          "forWhatOptionIds": [
            "UC-036-W1"
          ]
        },
        {
          "id": "UC-036-R2",
          "targetRole": "所属部署の責任者",
          "targetObject": "再開時の時間・減らす業務・支援担当",
          "ask": "本人が再開を望む場合、勤務内の枠と減らす仕事、支援担当を新しい案で示せますか。",
          "requiredForAction": true,
          "forWhatOptionIds": [
            "UC-036-W3"
          ]
        }
      ],
      "goalOptions": [
        {
          "id": "UC-036-G1",
          "label": "資源の回答を待たず、いまは休止する",
          "whatOptionIds": [
            "UC-036-W1"
          ],
          "requiresRequestIds": []
        },
        {
          "id": "UC-036-G2",
          "label": "今回は終了し、途中成果の保持は任意で選ぶ",
          "whatOptionIds": [
            "UC-036-W1"
          ],
          "requiresRequestIds": []
        },
        {
          "id": "UC-036-G3",
          "label": "新しい条件が整った時に小さく再開する",
          "whatOptionIds": [
            "UC-036-W3"
          ],
          "requiresRequestIds": [
            "UC-036-R2"
          ]
        }
      ],
      "hold": {
        "available": true,
        "label": "いったん保留する",
        "detail": "再開を定期督促しない。既に渡した情報の削除・回収可能範囲は実際の状態を示す。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "noShare": {
        "available": true,
        "label": "共有しない",
        "defaultSelected": true,
        "detail": "休止の選択を外部へ自動送達しない。既に共有した内容の扱いと再開時の同意は別に確かめる。",
        "requiresRequestIds": [],
        "requiresOrgApproval": false
      },
      "personOnlyRoute": false,
      "sourceReferences": [
        {
          "kind": "case_description",
          "file": "src/demo/galleryData.json",
          "caseId": "UC-036",
          "commit": "623156bcb96af3904f5bf6c8e54f79c2bc72ff4b"
        },
        {
          "kind": "ui_mapping",
          "file": "HACI_v0.6_Case_Action_Mapping.json",
          "caseId": "UC-036",
          "sha256": "9fe0af4fcc1ee191cfee088a45d660f2ff3e731d0bc75f6d8590541b9d608a81"
        },
        {
          "kind": "component_review",
          "file": "case_reviews_merged.json",
          "caseId": "UC-036",
          "verdict": "design_requirement",
          "scope": "既存ケースの一次照合。今回のGolden Circle設計の効果を実証するものではない。"
        }
      ],
      "status": {
        "origin": "synthetic-design-hypothesis",
        "currentDescription": "synthetic_case_not_observed_person",
        "whyStatement": "person_proposal_not_joint_agreement",
        "benefits": "proposed_values_not_validated_effects",
        "orgResponsePrefilled": false,
        "resourceCommitmentPrefilled": false,
        "sharedWhyAgreed": false,
        "workerApprovalPrefilled": false,
        "organizationApprovalPrefilled": false,
        "sharingConsentPrefilled": false,
        "observedOutcome": false,
        "scoresAssigned": false,
        "externalSendImplemented": false
      }
    }
  ]
};
