import { getLang, type Lang } from '../i18n';
import type { Template } from './templateStore';

/**
 * Example templates everyone starts with: ready-made events with a length, a color, a
 * category and notes (checklists and tables). They are written in the language in use when
 * they are first shown, and once saved they are the user's to change or delete.
 */
interface Example {
  id: string;
  colorId: string;
  label?: string;
  minutes: number;
  text: Record<Lang, { name: string; notes: string }>;
}

const EXAMPLES: Example[] = [
  {
    id: 'ex-morning',
    colorId: '6',
    label: 'personal',
    minutes: 30,
    text: {
      en: {
        name: 'Morning routine',
        notes: "- [ ] Glass of water\n- [ ] Stretch 10 min\n- [ ] Look over today's plan\n- [ ] Pick the one most important task",
      },
      mn: {
        name: 'Өглөөний дэглэм',
        notes: '- [ ] Аяга ус уух\n- [ ] 10 мин сунгалт\n- [ ] Өнөөдрийн төлөвлөгөөг харах\n- [ ] Хамгийн чухал нэг ажлаа сонгох',
      },
      ja: {
        name: '朝のルーティン',
        notes: '- [ ] 水を一杯飲む\n- [ ] ストレッチ 10分\n- [ ] 今日の予定を確認\n- [ ] 一番大事なタスクを1つ決める',
      },
    },
  },
  {
    id: 'ex-workout',
    colorId: '10',
    label: 'health',
    minutes: 60,
    text: {
      en: {
        name: 'Workout',
        notes:
          '## Warm-up\n- [ ] 5 min easy cardio\n- [ ] Mobility\n\n## Sets\n| Exercise | Sets | Reps | Weight | ✓ |\n| --- | :-: | :-: | :-: | :-: |\n| Squat | 3 | 8 |  | [ ] |\n| Bench press | 3 | 8 |  | [ ] |\n| Row | 3 | 10 |  | [ ] |\n| Plank | 3 | 45s |  | [ ] |',
      },
      mn: {
        name: 'Дасгал',
        notes:
          '## Халаалт\n- [ ] 5 мин хөнгөн кардио\n- [ ] Үе мөчний хөдөлгөөн\n\n## Сетүүд\n| Дасгал | Сет | Давталт | Жин | ✓ |\n| --- | :-: | :-: | :-: | :-: |\n| Суулт | 3 | 8 |  | [ ] |\n| Хэвтээ түлхэлт | 3 | 8 |  | [ ] |\n| Татлага | 3 | 10 |  | [ ] |\n| Планк | 3 | 45 сек |  | [ ] |',
      },
      ja: {
        name: '筋トレ',
        notes:
          '## ウォームアップ\n- [ ] 軽い有酸素 5分\n- [ ] モビリティ\n\n## セット\n| 種目 | セット | 回数 | 重量 | ✓ |\n| --- | :-: | :-: | :-: | :-: |\n| スクワット | 3 | 8 |  | [ ] |\n| ベンチプレス | 3 | 8 |  | [ ] |\n| ロー | 3 | 10 |  | [ ] |\n| プランク | 3 | 45秒 |  | [ ] |',
      },
    },
  },
  {
    id: 'ex-meeting',
    colorId: '9',
    label: 'work',
    minutes: 30,
    text: {
      en: {
        name: 'Meeting',
        notes: '## Agenda\n- [ ] Goal for today\n- [ ] Updates\n- [ ] Decisions needed\n\n## Action items\n| Task | Owner | Due |\n| --- | --- | --- |\n|  |  |  |',
      },
      mn: {
        name: 'Уулзалт',
        notes: '## Хэлэлцэх асуудал\n- [ ] Өнөөдрийн зорилго\n- [ ] Шинэ мэдээлэл\n- [ ] Шийдэх асуудал\n\n## Хийх ажлууд\n| Ажил | Хариуцагч | Хугацаа |\n| --- | --- | --- |\n|  |  |  |',
      },
      ja: {
        name: 'ミーティング',
        notes: '## 議題\n- [ ] 今日のゴール\n- [ ] 進捗共有\n- [ ] 決めること\n\n## アクション\n| タスク | 担当 | 期限 |\n| --- | --- | --- |\n|  |  |  |',
      },
    },
  },
  {
    id: 'ex-deepwork',
    colorId: '3',
    label: 'work',
    minutes: 90,
    text: {
      en: {
        name: 'Deep work',
        notes: '**Goal:** \n\n- [ ] Close chat and notifications\n- [ ] Write down the next concrete step\n- [ ] 45 min focus\n- [ ] 5 min break\n- [ ] 40 min focus\n- [ ] Note where to pick up next time',
      },
      mn: {
        name: 'Гүнзгий ажил',
        notes: '**Зорилго:** \n\n- [ ] Чат, мэдэгдлээ хаах\n- [ ] Дараагийн тодорхой алхмаа бичих\n- [ ] 45 мин төвлөрөх\n- [ ] 5 мин амрах\n- [ ] 40 мин төвлөрөх\n- [ ] Дараа хаанаас үргэлжлүүлэхээ тэмдэглэх',
      },
      ja: {
        name: '集中作業',
        notes: '**ゴール:** \n\n- [ ] チャットと通知を閉じる\n- [ ] 次の具体的な一歩を書く\n- [ ] 45分集中\n- [ ] 5分休憩\n- [ ] 40分集中\n- [ ] 次に再開する場所をメモ',
      },
    },
  },
  {
    id: 'ex-weekly',
    colorId: '8',
    minutes: 45,
    text: {
      en: {
        name: 'Weekly review',
        notes:
          "- [ ] Clear the inbox\n- [ ] Look back at last week's calendar\n- [ ] Go through the to-do stack\n- [ ] Pick 3 priorities for next week\n- [ ] Block focus time\n\n| Area | Went well | To improve |\n| --- | --- | --- |\n| Work |  |  |\n| Health |  |  |\n| Personal |  |  |",
      },
      mn: {
        name: 'Долоо хоногийн дүгнэлт',
        notes:
          '- [ ] Ирсэн захидлаа цэгцлэх\n- [ ] Өнгөрсөн долоо хоногийн календарийг харах\n- [ ] Хийх ажлын жагсаалтаа шалгах\n- [ ] Ирэх долоо хоногийн 3 гол ажлаа сонгох\n- [ ] Төвлөрөх цаг гаргах\n\n| Чиглэл | Сайн болсон | Сайжруулах |\n| --- | --- | --- |\n| Ажил |  |  |\n| Эрүүл мэнд |  |  |\n| Хувийн |  |  |',
      },
      ja: {
        name: '週次レビュー',
        notes:
          '- [ ] 受信箱を空にする\n- [ ] 先週のカレンダーを振り返る\n- [ ] To-do スタックを確認\n- [ ] 来週の優先事項を3つ決める\n- [ ] 集中する時間を確保\n\n| 分野 | よかったこと | 改善点 |\n| --- | --- | --- |\n| 仕事 |  |  |\n| 健康 |  |  |\n| プライベート |  |  |',
      },
    },
  },
  {
    id: 'ex-groceries',
    colorId: '5',
    label: 'home',
    minutes: 45,
    text: {
      en: {
        name: 'Groceries',
        notes: '| Item | Qty | ✓ |\n| --- | :-: | :-: |\n| Rice | 1 | [ ] |\n| Eggs | 10 | [ ] |\n| Vegetables |  | [ ] |\n| Coffee | 1 | [ ] |',
      },
      mn: {
        name: 'Хүнсний дэлгүүр',
        notes: '| Бараа | Тоо | ✓ |\n| --- | :-: | :-: |\n| Будаа | 1 | [ ] |\n| Өндөг | 10 | [ ] |\n| Ногоо |  | [ ] |\n| Кофе | 1 | [ ] |',
      },
      ja: {
        name: '買い物',
        notes: '| 品目 | 数量 | ✓ |\n| --- | :-: | :-: |\n| 米 | 1 | [ ] |\n| 卵 | 10 | [ ] |\n| 野菜 |  | [ ] |\n| コーヒー | 1 | [ ] |',
      },
    },
  },
  {
    id: 'ex-study',
    colorId: '7',
    label: 'study',
    minutes: 60,
    text: {
      en: {
        name: 'Study session',
        notes: '## Topic\n\n| Block | Min | ✓ |\n| --- | :-: | :-: |\n| Review notes | 10 | [ ] |\n| New material | 25 | [ ] |\n| Practice problems | 20 | [ ] |\n| Sum up in my own words | 5 | [ ] |',
      },
      mn: {
        name: 'Хичээл давтах',
        notes: '## Сэдэв\n\n| Хэсэг | Мин | ✓ |\n| --- | :-: | :-: |\n| Тэмдэглэлээ давтах | 10 | [ ] |\n| Шинэ материал | 25 | [ ] |\n| Бодлого бодох | 20 | [ ] |\n| Өөрийн үгээр дүгнэх | 5 | [ ] |',
      },
      ja: {
        name: '勉強',
        notes: '## テーマ\n\n| ブロック | 分 | ✓ |\n| --- | :-: | :-: |\n| ノートの復習 | 10 | [ ] |\n| 新しい内容 | 25 | [ ] |\n| 演習問題 | 20 | [ ] |\n| 自分の言葉でまとめる | 5 | [ ] |',
      },
    },
  },
  {
    id: 'ex-plan-day',
    colorId: '6',
    label: 'work',
    minutes: 15,
    text: {
      en: { name: 'Plan the day', notes: '- [ ] Check the calendar\n- [ ] Pick 3 must-dos\n- [ ] Block time for the hardest one\n- [ ] Clear anything that can wait' },
      mn: { name: 'Өдрөө төлөвлөх', notes: '- [ ] Календараа харах\n- [ ] Заавал хийх 3 ажлаа сонгох\n- [ ] Хамгийн хэцүүд нь цаг гаргах\n- [ ] Хүлээж болох зүйлсийг хойшлуулах' },
      ja: { name: '1日の計画', notes: '- [ ] カレンダーを確認\n- [ ] 必ずやる3つを決める\n- [ ] 一番難しいものに時間を確保\n- [ ] 後回しにできるものを外す' },
    },
  },
  {
    id: 'ex-email',
    colorId: '8',
    label: 'work',
    minutes: 30,
    text: {
      en: { name: 'Email & admin', notes: '- [ ] Inbox to zero\n- [ ] Reply to anything waiting on me\n- [ ] File receipts and documents\n- [ ] Update the to-do stack' },
      mn: { name: 'Имэйл, бичиг цаас', notes: '- [ ] Ирсэн захидлаа цэгцлэх\n- [ ] Хариу хүлээж буй захидалд хариулах\n- [ ] Баримт, бичгээ хадгалах\n- [ ] Хийх ажлын жагсаалтаа шинэчлэх' },
      ja: { name: 'メールと事務', notes: '- [ ] 受信箱をゼロに\n- [ ] 返事待ちのものに返信\n- [ ] 領収書や書類を整理\n- [ ] To-do スタックを更新' },
    },
  },
  {
    id: 'ex-one-on-one',
    colorId: '9',
    label: 'work',
    minutes: 30,
    text: {
      en: { name: '1:1 meeting', notes: '## Topics\n- [ ] Wins since last time\n- [ ] Blockers\n- [ ] Feedback both ways\n\n## Follow-ups\n| What | Who | By when |\n| --- | --- | --- |\n|  |  |  |' },
      mn: { name: 'Ганцаарчилсан уулзалт', notes: '## Сэдэв\n- [ ] Өмнөхөөс хойшхи амжилт\n- [ ] Саад бэрхшээл\n- [ ] Харилцан санал\n\n## Дараагийн алхам\n| Юу | Хэн | Хэзээ |\n| --- | --- | --- |\n|  |  |  |' },
      ja: { name: '1on1', notes: '## 話すこと\n- [ ] 前回からの成果\n- [ ] 困っていること\n- [ ] お互いへのフィードバック\n\n## フォローアップ\n| 内容 | 担当 | 期限 |\n| --- | --- | --- |\n|  |  |  |' },
    },
  },
  {
    id: 'ex-review-work',
    colorId: '3',
    label: 'work',
    minutes: 45,
    text: {
      en: { name: 'Review session', notes: '**What:** \n\n- [ ] Read it through once\n- [ ] Note problems\n- [ ] Note what works well\n- [ ] Send the summary\n\n| Issue | Severity | Fixed |\n| --- | :-: | :-: |\n|  |  | [ ] |' },
      mn: { name: 'Хянах ажил', notes: '**Юуг:** \n\n- [ ] Нэг удаа бүтэн уншиж танилцах\n- [ ] Асуудлуудыг тэмдэглэх\n- [ ] Сайн талуудыг тэмдэглэх\n- [ ] Дүгнэлтээ илгээх\n\n| Асуудал | Ноцтой байдал | Зассан |\n| --- | :-: | :-: |\n|  |  | [ ] |' },
      ja: { name: 'レビュー', notes: '**対象:** \n\n- [ ] 一度通して読む\n- [ ] 問題点をメモ\n- [ ] 良い点をメモ\n- [ ] まとめを送る\n\n| 指摘 | 重要度 | 対応 |\n| --- | :-: | :-: |\n|  |  | [ ] |' },
    },
  },
  {
    id: 'ex-lunch',
    colorId: '6',
    label: 'personal',
    minutes: 60,
    text: {
      en: { name: 'Lunch break', notes: '- [ ] Step away from the screen\n- [ ] Eat something proper\n- [ ] Short walk' },
      mn: { name: 'Үдийн завсарлага', notes: '- [ ] Дэлгэцээсээ холдох\n- [ ] Сайн хооллох\n- [ ] Богино алхалт' },
      ja: { name: '昼休み', notes: '- [ ] 画面から離れる\n- [ ] ちゃんと食べる\n- [ ] 少し歩く' },
    },
  },
  {
    id: 'ex-run',
    colorId: '10',
    label: 'health',
    minutes: 45,
    text: {
      en: { name: 'Run', notes: '- [ ] Warm up 5 min\n- [ ] Cool down and stretch\n\n| Distance | Time | Pace | Feel |\n| --- | :-: | :-: | --- |\n|  |  |  |  |' },
      mn: { name: 'Гүйлт', notes: '- [ ] 5 мин халаалт\n- [ ] Сулруулах, сунгалт\n\n| Зай | Хугацаа | Хурд | Мэдрэмж |\n| --- | :-: | :-: | --- |\n|  |  |  |  |' },
      ja: { name: 'ランニング', notes: '- [ ] ウォームアップ 5分\n- [ ] クールダウンとストレッチ\n\n| 距離 | 時間 | ペース | 体感 |\n| --- | :-: | :-: | --- |\n|  |  |  |  |' },
    },
  },
  {
    id: 'ex-meditate',
    colorId: '7',
    label: 'health',
    minutes: 15,
    text: {
      en: { name: 'Meditation', notes: '- [ ] Phone on silent\n- [ ] 10 min breathing\n- [ ] One line on how I feel' },
      mn: { name: 'Бясалгал', notes: '- [ ] Утсаа чимээгүй болгох\n- [ ] 10 мин амьсгалын дасгал\n- [ ] Сэтгэгдлээ нэг өгүүлбэрээр бичих' },
      ja: { name: '瞑想', notes: '- [ ] スマホをサイレントに\n- [ ] 呼吸に集中 10分\n- [ ] 今の気分を一行メモ' },
    },
  },
  {
    id: 'ex-reading',
    colorId: '1',
    label: 'hobby',
    minutes: 30,
    text: {
      en: { name: 'Reading', notes: '**Book:** \n\n- [ ] 20 pages\n- [ ] Note one idea worth keeping' },
      mn: { name: 'Ном унших', notes: '**Ном:** \n\n- [ ] 20 хуудас унших\n- [ ] Хадгалах нэг санааг тэмдэглэх' },
      ja: { name: '読書', notes: '**本:** \n\n- [ ] 20ページ読む\n- [ ] 残したいアイデアを1つメモ' },
    },
  },
  {
    id: 'ex-language',
    colorId: '3',
    label: 'study',
    minutes: 30,
    text: {
      en: { name: 'Language practice', notes: '- [ ] Review yesterday\'s words\n- [ ] 10 new words\n- [ ] Listen and repeat 10 min\n- [ ] Write 3 sentences' },
      mn: { name: 'Гадаад хэл', notes: '- [ ] Өчигдрийн үгсээ давтах\n- [ ] 10 шинэ үг\n- [ ] 10 мин сонсож давтах\n- [ ] 3 өгүүлбэр бичих' },
      ja: { name: '語学', notes: '- [ ] 昨日の単語を復習\n- [ ] 新しい単語 10個\n- [ ] 聞いて繰り返す 10分\n- [ ] 3文書く' },
    },
  },
  {
    id: 'ex-clean',
    colorId: '5',
    label: 'home',
    minutes: 60,
    text: {
      en: { name: 'Cleaning', notes: '| Room | Task | ✓ |\n| --- | --- | :-: |\n| Kitchen | Counters and sink | [ ] |\n| Bathroom | Sink and mirror | [ ] |\n| Living room | Tidy and vacuum | [ ] |\n| Bedroom | Change the sheets | [ ] |' },
      mn: { name: 'Цэвэрлэгээ', notes: '| Өрөө | Ажил | ✓ |\n| --- | --- | :-: |\n| Гал тогоо | Тавцан, угаалтуур | [ ] |\n| Угаалгын өрөө | Угаалтуур, толь | [ ] |\n| Зочны өрөө | Цэгцлэх, тоос сорох | [ ] |\n| Унтлагын өрөө | Ор дэрний даавуу солих | [ ] |' },
      ja: { name: '掃除', notes: '| 場所 | 内容 | ✓ |\n| --- | --- | :-: |\n| キッチン | 天板とシンク | [ ] |\n| 洗面所 | 洗面台と鏡 | [ ] |\n| リビング | 片付けと掃除機 | [ ] |\n| 寝室 | シーツ交換 | [ ] |' },
    },
  },
  {
    id: 'ex-mealprep',
    colorId: '2',
    label: 'home',
    minutes: 90,
    text: {
      en: { name: 'Meal prep', notes: '| Meal | Main | Side | ✓ |\n| --- | --- | --- | :-: |\n| Mon |  |  | [ ] |\n| Tue |  |  | [ ] |\n| Wed |  |  | [ ] |\n\n- [ ] Containers washed\n- [ ] Label with the day' },
      mn: { name: 'Хоол бэлтгэх', notes: '| Өдөр | Үндсэн | Нэмэлт | ✓ |\n| --- | --- | --- | :-: |\n| Даваа |  |  | [ ] |\n| Мягмар |  |  | [ ] |\n| Лхагва |  |  | [ ] |\n\n- [ ] Савнуудаа угаах\n- [ ] Өдрөөр нь шошголох' },
      ja: { name: '作り置き', notes: '| 日 | 主菜 | 副菜 | ✓ |\n| --- | --- | --- | :-: |\n| 月 |  |  | [ ] |\n| 火 |  |  | [ ] |\n| 水 |  |  | [ ] |\n\n- [ ] 容器を洗う\n- [ ] 曜日のラベルを貼る' },
    },
  },
  {
    id: 'ex-budget',
    colorId: '11',
    label: 'finance',
    minutes: 30,
    text: {
      en: { name: 'Budget check', notes: '| Category | Planned | Spent | OK |\n| --- | :-: | :-: | :-: |\n| Food |  |  | [ ] |\n| Transport |  |  | [ ] |\n| Bills |  |  | [ ] |\n| Fun |  |  | [ ] |\n\n- [ ] Move savings' },
      mn: { name: 'Төсөв шалгах', notes: '| Ангилал | Төлөвлөсөн | Зарцуулсан | OK |\n| --- | :-: | :-: | :-: |\n| Хоол хүнс |  |  | [ ] |\n| Тээвэр |  |  | [ ] |\n| Төлбөр |  |  | [ ] |\n| Зугаа |  |  | [ ] |\n\n- [ ] Хадгаламж руу шилжүүлэх' },
      ja: { name: '家計チェック', notes: '| 項目 | 予算 | 支出 | OK |\n| --- | :-: | :-: | :-: |\n| 食費 |  |  | [ ] |\n| 交通費 |  |  | [ ] |\n| 固定費 |  |  | [ ] |\n| 娯楽 |  |  | [ ] |\n\n- [ ] 貯金に移す' },
    },
  },
  {
    id: 'ex-doctor',
    colorId: '11',
    label: 'health',
    minutes: 60,
    text: {
      en: { name: 'Doctor appointment', notes: '- [ ] ID and insurance card\n- [ ] List of medicines\n- [ ] Questions written down\n\n## Notes\n' },
      mn: { name: 'Эмчид үзүүлэх', notes: '- [ ] Иргэний үнэмлэх, даатгалын карт\n- [ ] Ууж буй эмийн жагсаалт\n- [ ] Асуух асуултаа бичих\n\n## Тэмдэглэл\n' },
      ja: { name: '通院', notes: '- [ ] 身分証と保険証\n- [ ] 飲んでいる薬のリスト\n- [ ] 聞きたいことを書いておく\n\n## メモ\n' },
    },
  },
  {
    id: 'ex-call',
    colorId: '4',
    label: 'family',
    minutes: 30,
    text: {
      en: { name: 'Call family', notes: '- [ ] Ask how they are\n- [ ] Share one piece of news\n- [ ] Plan the next meetup' },
      mn: { name: 'Гэр бүлтэйгээ ярих', notes: '- [ ] Сайн сайхныг асуух\n- [ ] Нэг мэдээ хуваалцах\n- [ ] Дараагийн уулзалтаа төлөвлөх' },
      ja: { name: '家族に電話', notes: '- [ ] 近況を聞く\n- [ ] こちらの話を1つ\n- [ ] 次に会う予定を決める' },
    },
  },
  {
    id: 'ex-winddown',
    colorId: '1',
    label: 'personal',
    minutes: 30,
    text: {
      en: { name: 'Evening wind-down', notes: '- [ ] Screens off\n- [ ] Tidy for 5 min\n- [ ] Lay out tomorrow\'s clothes\n- [ ] Write 3 good things about today' },
      mn: { name: 'Оройн амралт', notes: '- [ ] Дэлгэцээ унтраах\n- [ ] 5 мин цэгцлэх\n- [ ] Маргаашийн хувцсаа бэлдэх\n- [ ] Өнөөдрийн 3 сайн зүйлийг бичих' },
      ja: { name: '夜のリラックス', notes: '- [ ] 画面をオフ\n- [ ] 5分片付け\n- [ ] 明日の服を用意\n- [ ] 今日の良かったこと3つを書く' },
    },
  },
  /* ---------- Stand-alone chores and errands: one act each, so they are easy to count. ---------- */
  {
    id: 'ex-laundry',
    colorId: '5',
    label: 'home',
    minutes: 60,
    text: {
      en: { name: 'Laundry', notes: '- [ ] Sort lights and darks\n- [ ] Wash\n- [ ] Hang or dry\n- [ ] Fold and put away' },
      mn: { name: 'Угаалга', notes: '- [ ] Цайвар, бараан хувцсаа ялгах\n- [ ] Угаах\n- [ ] Өлгөх эсвэл хатаах\n- [ ] Эвхэж хадгалах' },
      ja: { name: '洗濯', notes: '- [ ] 白物と色物を分ける\n- [ ] 洗う\n- [ ] 干す・乾燥\n- [ ] たたんでしまう' },
    },
  },
  {
    id: 'ex-dishes',
    colorId: '5',
    label: 'home',
    minutes: 15,
    text: {
      en: { name: 'Dishes', notes: '- [ ] Clear the table\n- [ ] Wash or load the dishwasher\n- [ ] Wipe the sink\n- [ ] Put dry dishes away' },
      mn: { name: 'Аяга таваг угаах', notes: '- [ ] Ширээгээ хураах\n- [ ] Угаах эсвэл аяга угаагч руу хийх\n- [ ] Угаалтуураа арчих\n- [ ] Хатсан савнуудаа байранд нь тавих' },
      ja: { name: '皿洗い', notes: '- [ ] 食卓を片付ける\n- [ ] 洗う・食洗機に入れる\n- [ ] シンクを拭く\n- [ ] 乾いた食器をしまう' },
    },
  },
  {
    id: 'ex-trash',
    colorId: '5',
    label: 'home',
    minutes: 15,
    text: {
      en: { name: 'Take out the trash', notes: '- [ ] Kitchen bin\n- [ ] Bathroom bin\n- [ ] Sort the recycling\n- [ ] New bags in' },
      mn: { name: 'Хог гаргах', notes: '- [ ] Гал тогооны хогийн сав\n- [ ] Угаалгын өрөөний хогийн сав\n- [ ] Дахивараа ангилах\n- [ ] Шинэ уут хийх' },
      ja: { name: 'ゴミ出し', notes: '- [ ] キッチンのゴミ\n- [ ] 洗面所のゴミ\n- [ ] 資源ゴミを分別\n- [ ] 新しい袋をセット' },
    },
  },
  {
    id: 'ex-vacuum',
    colorId: '5',
    label: 'home',
    minutes: 45,
    text: {
      en: { name: 'Vacuum and mop', notes: '- [ ] Pick things up off the floor\n- [ ] Vacuum every room\n- [ ] Mop the kitchen and bathroom\n- [ ] Empty the vacuum' },
      mn: { name: 'Тоос сорох, шал арчих', notes: '- [ ] Шалан дээрх юмсаа хураах\n- [ ] Өрөө бүрийг тоос сорох\n- [ ] Гал тогоо, угаалгын өрөөний шал арчих\n- [ ] Тоос сорогчоо цэвэрлэх' },
      ja: { name: '掃除機とモップがけ', notes: '- [ ] 床の物を片付ける\n- [ ] 全部屋に掃除機\n- [ ] キッチンと洗面所をモップがけ\n- [ ] 掃除機のゴミを捨てる' },
    },
  },
  {
    id: 'ex-bathroom',
    colorId: '5',
    label: 'home',
    minutes: 45,
    text: {
      en: { name: 'Clean the bathroom', notes: '| Spot | ✓ |\n| --- | :-: |\n| Toilet | [ ] |\n| Sink and mirror | [ ] |\n| Shower / tub | [ ] |\n| Floor | [ ] |\n| Fresh towels | [ ] |\n\n- [ ] Restock toilet paper and soap' },
      mn: { name: 'Угаалгын өрөө цэвэрлэх', notes: '| Хэсэг | ✓ |\n| --- | :-: |\n| Суултуур | [ ] |\n| Угаалтуур, толь | [ ] |\n| Шүршүүр / ванн | [ ] |\n| Шал | [ ] |\n| Алчуур солих | [ ] |\n\n- [ ] Ариун цэврийн цаас, саван нөхөх' },
      ja: { name: '風呂・トイレ掃除', notes: '| 場所 | ✓ |\n| --- | :-: |\n| トイレ | [ ] |\n| 洗面台と鏡 | [ ] |\n| シャワー・浴槽 | [ ] |\n| 床 | [ ] |\n| タオル交換 | [ ] |\n\n- [ ] トイレットペーパーと石鹸を補充' },
    },
  },
  {
    id: 'ex-kitchen',
    colorId: '5',
    label: 'home',
    minutes: 30,
    text: {
      en: { name: 'Clean the kitchen', notes: '- [ ] Counters\n- [ ] Stove top\n- [ ] Sink and drain\n- [ ] Inside the microwave\n- [ ] Floor' },
      mn: { name: 'Гал тогоо цэвэрлэх', notes: '- [ ] Тавцан\n- [ ] Плитка\n- [ ] Угаалтуур, ус зайлуулах хоолой\n- [ ] Богино долгионы зуухны дотор\n- [ ] Шал' },
      ja: { name: 'キッチン掃除', notes: '- [ ] 調理台\n- [ ] コンロ\n- [ ] シンクと排水口\n- [ ] 電子レンジの中\n- [ ] 床' },
    },
  },
  {
    id: 'ex-fridge',
    colorId: '5',
    label: 'home',
    minutes: 30,
    text: {
      en: { name: 'Clean out the fridge', notes: "- [ ] Toss anything expired\n- [ ] Wipe the shelves\n- [ ] Group what's left\n\n## Running low\n| Item | ✓ |\n| --- | :-: |\n|  | [ ] |" },
      mn: { name: 'Хөргөгч цэвэрлэх', notes: '- [ ] Хугацаа нь дууссаныг хаях\n- [ ] Тавиурыг арчих\n- [ ] Үлдсэнийг ангилж байрлуулах\n\n## Дуусч байгаа\n| Бараа | ✓ |\n| --- | :-: |\n|  | [ ] |' },
      ja: { name: '冷蔵庫の整理', notes: '- [ ] 期限切れを捨てる\n- [ ] 棚を拭く\n- [ ] 残りをまとめて並べる\n\n## 残り少ないもの\n| 品目 | ✓ |\n| --- | :-: |\n|  | [ ] |' },
    },
  },
  {
    id: 'ex-sheets',
    colorId: '5',
    label: 'home',
    minutes: 15,
    text: {
      en: { name: 'Change the bed sheets', notes: '- [ ] Strip the bed\n- [ ] Fresh sheets and pillowcases\n- [ ] Air out the duvet\n- [ ] Old set into the wash' },
      mn: { name: 'Орны даавуу солих', notes: '- [ ] Хуучин даавуугаа авах\n- [ ] Шинэ даавуу, дэрний уут углах\n- [ ] Хөнжлөө агааржуулах\n- [ ] Хуучныг угаалгад хийх' },
      ja: { name: 'シーツ交換', notes: '- [ ] シーツを外す\n- [ ] 新しいシーツと枕カバー\n- [ ] 布団を干す\n- [ ] 古いものを洗濯へ' },
    },
  },
  {
    id: 'ex-plants',
    colorId: '5',
    label: 'home',
    minutes: 15,
    text: {
      en: { name: 'Water the plants', notes: '- [ ] Check which soil is dry\n- [ ] Water\n- [ ] Remove dead leaves\n- [ ] Turn pots toward the light' },
      mn: { name: 'Цэцэг услах', notes: '- [ ] Аль хөрс нь хатсаныг шалгах\n- [ ] Услах\n- [ ] Хатсан навчийг авах\n- [ ] Савыг гэрэл рүү эргүүлэх' },
      ja: { name: '植物の水やり', notes: '- [ ] 土が乾いているか確認\n- [ ] 水をやる\n- [ ] 枯れた葉を取る\n- [ ] 鉢を光の方へ回す' },
    },
  },
  {
    id: 'ex-ironing',
    colorId: '5',
    label: 'home',
    minutes: 30,
    text: {
      en: { name: 'Ironing', notes: '- [ ] Shirts for the week\n- [ ] Trousers\n- [ ] Hang them right away' },
      mn: { name: 'Индүүдэх', notes: '- [ ] Долоо хоногийн цамцнууд\n- [ ] Өмд\n- [ ] Шууд өлгөх' },
      ja: { name: 'アイロンがけ', notes: '- [ ] 1週間分のシャツ\n- [ ] ズボン\n- [ ] すぐにハンガーへ' },
    },
  },
  {
    id: 'ex-declutter',
    colorId: '5',
    label: 'home',
    minutes: 30,
    text: {
      en: { name: 'Declutter one spot', notes: '**Where:** \n\n| Keep | Donate | Toss |\n| --- | --- | --- |\n|  |  |  |\n\n- [ ] Donate bag out of the house' },
      mn: { name: 'Нэг газраа цэгцлэх', notes: '**Хаана:** \n\n| Үлдээх | Хандивлах | Хаях |\n| --- | --- | --- |\n|  |  |  |\n\n- [ ] Хандивлах уутаа гэрээс гаргах' },
      ja: { name: '1か所片付け', notes: '**場所:** \n\n| 残す | 寄付 | 捨てる |\n| --- | --- | --- |\n|  |  |  |\n\n- [ ] 寄付する袋を家から出す' },
    },
  },
  {
    id: 'ex-cook',
    colorId: '5',
    label: 'home',
    minutes: 60,
    text: {
      en: { name: 'Cook dinner', notes: '**Dish:** \n\n- [ ] Check ingredients\n- [ ] Prep vegetables\n- [ ] Cook\n- [ ] Clean as I go\n- [ ] Leftovers into containers' },
      mn: { name: 'Оройн хоол хийх', notes: '**Хоол:** \n\n- [ ] Орцоо шалгах\n- [ ] Ногоо бэлтгэх\n- [ ] Хоол хийх\n- [ ] Явцдаа цэвэрлэх\n- [ ] Үлдэгдлийг саванд хийх' },
      ja: { name: '夕食作り', notes: '**料理:** \n\n- [ ] 材料を確認\n- [ ] 野菜の下ごしらえ\n- [ ] 調理\n- [ ] 作りながら片付け\n- [ ] 残りを容器へ' },
    },
  },
  {
    id: 'ex-repair',
    colorId: '5',
    label: 'home',
    minutes: 60,
    text: {
      en: { name: 'Fix something', notes: "**What's broken:** \n\n- [ ] Find the tools\n- [ ] Buy parts if needed\n- [ ] Fix it\n- [ ] Check it works\n- [ ] Put the tools away" },
      mn: { name: 'Засвар хийх', notes: '**Юу эвдэрсэн:** \n\n- [ ] Багаж бэлдэх\n- [ ] Хэрэгтэй сэлбэг авах\n- [ ] Засах\n- [ ] Ажиллаж байгааг шалгах\n- [ ] Багажаа хураах' },
      ja: { name: '修理', notes: '**壊れたもの:** \n\n- [ ] 道具を出す\n- [ ] 必要なら部品を買う\n- [ ] 直す\n- [ ] 動くか確認\n- [ ] 道具を片付ける' },
    },
  },
  {
    id: 'ex-pet',
    colorId: '5',
    label: 'home',
    minutes: 30,
    text: {
      en: { name: 'Pet care', notes: '- [ ] Food\n- [ ] Fresh water\n- [ ] Walk or play\n- [ ] Clean the litter box or cage' },
      mn: { name: 'Тэжээвэр амьтан арчлах', notes: '- [ ] Хоол өгөх\n- [ ] Цэвэр ус хийх\n- [ ] Салхинд гаргах, тоглох\n- [ ] Ор, торыг нь цэвэрлэх' },
      ja: { name: 'ペットの世話', notes: '- [ ] ごはん\n- [ ] 新しい水\n- [ ] 散歩・遊ぶ\n- [ ] トイレ・ケージの掃除' },
    },
  },
  {
    id: 'ex-bills',
    colorId: '2',
    label: 'finance',
    minutes: 30,
    text: {
      en: { name: 'Pay bills', notes: '| Bill | Amount | Due | Paid |\n| --- | :-: | :-: | :-: |\n| Rent |  |  | [ ] |\n| Electricity |  |  | [ ] |\n| Internet |  |  | [ ] |\n| Phone |  |  | [ ] |' },
      mn: { name: 'Төлбөр төлөх', notes: '| Төлбөр | Дүн | Хугацаа | Төлсөн |\n| --- | :-: | :-: | :-: |\n| Байрны төлбөр |  |  | [ ] |\n| Цахилгаан |  |  | [ ] |\n| Интернэт |  |  | [ ] |\n| Утас |  |  | [ ] |' },
      ja: { name: '支払い', notes: '| 項目 | 金額 | 期限 | 支払済 |\n| --- | :-: | :-: | :-: |\n| 家賃 |  |  | [ ] |\n| 電気 |  |  | [ ] |\n| ネット |  |  | [ ] |\n| 携帯 |  |  | [ ] |' },
    },
  },
  {
    id: 'ex-bank',
    colorId: '2',
    label: 'finance',
    minutes: 30,
    text: {
      en: { name: 'Bank errand', notes: '**What for:** \n\n- [ ] ID\n- [ ] Card and account number\n- [ ] Documents they asked for\n- [ ] Keep the receipt' },
      mn: { name: 'Банкны ажил', notes: '**Юуны тулд:** \n\n- [ ] Иргэний үнэмлэх\n- [ ] Карт, дансны дугаар\n- [ ] Шаардсан бичиг баримт\n- [ ] Баримтаа хадгалах' },
      ja: { name: '銀行の用事', notes: '**用件:** \n\n- [ ] 身分証\n- [ ] カードと口座番号\n- [ ] 求められた書類\n- [ ] 控えを保管' },
    },
  },
  {
    id: 'ex-post',
    colorId: '4',
    label: 'personal',
    minutes: 30,
    text: {
      en: { name: 'Post office', notes: '- [ ] Pack and tape the parcel\n- [ ] Write the address\n- [ ] Send\n- [ ] Save the tracking number\n\n**Tracking:** ' },
      mn: { name: 'Шуудан илгээх', notes: '- [ ] Илгээмжээ савлах\n- [ ] Хаягаа бичих\n- [ ] Илгээх\n- [ ] Хянах дугаараа хадгалах\n\n**Хянах дугаар:** ' },
      ja: { name: '郵便局', notes: '- [ ] 荷物を梱包\n- [ ] 宛先を書く\n- [ ] 発送\n- [ ] 追跡番号を控える\n\n**追跡番号:** ' },
    },
  },
  {
    id: 'ex-haircut',
    colorId: '4',
    label: 'personal',
    minutes: 45,
    text: {
      en: { name: 'Haircut', notes: '- [ ] Book a time\n- [ ] Photo of the style I want\n- [ ] Pay and book the next one' },
      mn: { name: 'Үс засуулах', notes: '- [ ] Цаг захиалах\n- [ ] Хүссэн загварынхаа зураг\n- [ ] Төлбөрөө төлж, дараагийн цагаа авах' },
      ja: { name: '散髪', notes: '- [ ] 予約する\n- [ ] なりたい髪型の写真\n- [ ] 支払いと次回予約' },
    },
  },
  {
    id: 'ex-car',
    colorId: '4',
    label: 'personal',
    minutes: 90,
    text: {
      en: { name: 'Car service', notes: '| Check | ✓ |\n| --- | :-: |\n| Oil change | [ ] |\n| Tyre pressure | [ ] |\n| Washer fluid | [ ] |\n| Lights | [ ] |\n\n**Mileage:** ' },
      mn: { name: 'Машины үйлчилгээ', notes: '| Шалгах | ✓ |\n| --- | :-: |\n| Тос солих | [ ] |\n| Дугуйн даралт | [ ] |\n| Шил угаагчийн шингэн | [ ] |\n| Гэрэл | [ ] |\n\n**Гүйлт (км):** ' },
      ja: { name: '車の点検', notes: '| 点検 | ✓ |\n| --- | :-: |\n| オイル交換 | [ ] |\n| タイヤの空気圧 | [ ] |\n| ウォッシャー液 | [ ] |\n| ライト | [ ] |\n\n**走行距離:** ' },
    },
  },
  {
    id: 'ex-carwash',
    colorId: '4',
    label: 'personal',
    minutes: 30,
    text: {
      en: { name: 'Fuel and car wash', notes: '- [ ] Fill the tank\n- [ ] Wash the outside\n- [ ] Vacuum inside\n- [ ] Clear out the trash' },
      mn: { name: 'Шатахуун, машин угаах', notes: '- [ ] Шатахуун дүүргэх\n- [ ] Гаднаас нь угаах\n- [ ] Дотор талыг тоос сорох\n- [ ] Хогоо гаргах' },
      ja: { name: '給油と洗車', notes: '- [ ] 給油\n- [ ] 外を洗う\n- [ ] 車内に掃除機\n- [ ] ゴミを出す' },
    },
  },
  {
    id: 'ex-documents',
    colorId: '4',
    label: 'personal',
    minutes: 30,
    text: {
      en: { name: 'Renew documents', notes: "| Document | Expires | Renewed |\n| --- | :-: | :-: |\n| ID / passport |  | [ ] |\n| Driver's license |  | [ ] |\n| Insurance |  | [ ] |\n\n- [ ] Photos\n- [ ] Copies" },
      mn: { name: 'Бичиг баримт сунгах', notes: '| Бичиг баримт | Дуусах | Сунгасан |\n| --- | :-: | :-: |\n| Үнэмлэх / паспорт |  | [ ] |\n| Жолооны үнэмлэх |  | [ ] |\n| Даатгал |  | [ ] |\n\n- [ ] Цээж зураг\n- [ ] Хуулбар' },
      ja: { name: '書類の更新', notes: '| 書類 | 期限 | 更新済 |\n| --- | :-: | :-: |\n| 身分証・パスポート |  | [ ] |\n| 運転免許証 |  | [ ] |\n| 保険 |  | [ ] |\n\n- [ ] 証明写真\n- [ ] コピー' },
    },
  },
  {
    id: 'ex-digital',
    colorId: '4',
    label: 'personal',
    minutes: 30,
    text: {
      en: { name: 'Phone and computer cleanup', notes: "- [ ] Back up photos\n- [ ] Delete apps I don't use\n- [ ] Clear downloads\n- [ ] Install updates\n- [ ] Change one weak password" },
      mn: { name: 'Утас, компьютер цэгцлэх', notes: '- [ ] Зургуудаа нөөцлөх\n- [ ] Ашигладаггүй аппаа устгах\n- [ ] Татсан файлуудаа цэвэрлэх\n- [ ] Шинэчлэлт суулгах\n- [ ] Сул нэг нууц үгээ солих' },
      ja: { name: 'スマホとPCの整理', notes: '- [ ] 写真をバックアップ\n- [ ] 使わないアプリを削除\n- [ ] ダウンロードを整理\n- [ ] アップデートを入れる\n- [ ] 弱いパスワードを1つ変更' },
    },
  },
  {
    id: 'ex-journal',
    colorId: '4',
    label: 'personal',
    minutes: 15,
    text: {
      en: { name: 'Journal', notes: "**Today in one line:** \n\n- [ ] One thing I'm grateful for\n- [ ] What drained me\n- [ ] What I'll do differently tomorrow" },
      mn: { name: 'Өдрийн тэмдэглэл', notes: '**Өнөөдөр нэг өгүүлбэрээр:** \n\n- [ ] Талархаж буй нэг зүйл\n- [ ] Юу намайг ядраав\n- [ ] Маргааш юуг өөрөөр хийх вэ' },
      ja: { name: '日記', notes: '**今日を一行で:** \n\n- [ ] 感謝していること1つ\n- [ ] 疲れたこと\n- [ ] 明日変えること' },
    },
  },
  {
    id: 'ex-meds',
    colorId: '10',
    label: 'health',
    minutes: 15,
    text: {
      en: { name: 'Take medicine', notes: '- [ ] Morning dose\n- [ ] Evening dose\n- [ ] Check how many are left' },
      mn: { name: 'Эм уух', notes: '- [ ] Өглөөний тун\n- [ ] Оройн тун\n- [ ] Хэд үлдсэнийг шалгах' },
      ja: { name: '薬を飲む', notes: '- [ ] 朝の分\n- [ ] 夜の分\n- [ ] 残りの量を確認' },
    },
  },
  {
    id: 'ex-pharmacy',
    colorId: '10',
    label: 'health',
    minutes: 30,
    text: {
      en: { name: 'Pharmacy', notes: '| Medicine | Qty | ✓ |\n| --- | :-: | :-: |\n|  |  | [ ] |\n\n- [ ] Prescription\n- [ ] Insurance card' },
      mn: { name: 'Эмийн сан', notes: '| Эм | Тоо | ✓ |\n| --- | :-: | :-: |\n|  |  | [ ] |\n\n- [ ] Жор\n- [ ] Даатгалын карт' },
      ja: { name: '薬局', notes: '| 薬 | 数量 | ✓ |\n| --- | :-: | :-: |\n|  |  | [ ] |\n\n- [ ] 処方箋\n- [ ] 保険証' },
    },
  },
  {
    id: 'ex-dentist',
    colorId: '10',
    label: 'health',
    minutes: 60,
    text: {
      en: { name: 'Dentist', notes: '- [ ] Brush and floss before\n- [ ] Insurance card\n- [ ] Ask about anything that hurts\n- [ ] Book the next checkup' },
      mn: { name: 'Шүдний эмч', notes: '- [ ] Өмнө нь шүдээ угааж, утсаар цэвэрлэх\n- [ ] Даатгалын карт\n- [ ] Өвддөг газраа асуух\n- [ ] Дараагийн үзлэгийн цаг авах' },
      ja: { name: '歯医者', notes: '- [ ] 事前に歯磨きとフロス\n- [ ] 保険証\n- [ ] 痛いところを相談\n- [ ] 次の検診を予約' },
    },
  },
  {
    id: 'ex-walk',
    colorId: '10',
    label: 'health',
    minutes: 30,
    text: {
      en: { name: 'Walk', notes: '- [ ] Comfortable shoes\n- [ ] No phone for the first 10 min\n\n**Steps:** ' },
      mn: { name: 'Алхалт', notes: '- [ ] Эвтэйхэн гутал\n- [ ] Эхний 10 мин утсаа үзэхгүй\n\n**Алхам:** ' },
      ja: { name: '散歩', notes: '- [ ] 歩きやすい靴\n- [ ] 最初の10分はスマホを見ない\n\n**歩数:** ' },
    },
  },
  {
    id: 'ex-yoga',
    colorId: '10',
    label: 'health',
    minutes: 30,
    text: {
      en: { name: 'Yoga', notes: '- [ ] Mat and water\n- [ ] Warm-up 5 min\n- [ ] Flow 20 min\n- [ ] Rest 5 min' },
      mn: { name: 'Иог', notes: '- [ ] Дэвсгэр, ус\n- [ ] 5 мин халаалт\n- [ ] 20 мин дасгал\n- [ ] 5 мин амрах' },
      ja: { name: 'ヨガ', notes: '- [ ] マットと水\n- [ ] ウォームアップ 5分\n- [ ] フロー 20分\n- [ ] 休息 5分' },
    },
  },
  {
    id: 'ex-visit-parents',
    colorId: '6',
    label: 'family',
    minutes: 120,
    text: {
      en: { name: 'Visit parents', notes: '- [ ] Bring something (food, a gift)\n- [ ] Help with one chore\n- [ ] Ask what they need\n- [ ] Take a photo together' },
      mn: { name: 'Аав ээж дээрээ очих', notes: '- [ ] Бэлэг, идэх юм авч очих\n- [ ] Нэг ажилд нь туслах\n- [ ] Юу хэрэгтэйг асуух\n- [ ] Хамт зургаа авахуулах' },
      ja: { name: '実家に行く', notes: '- [ ] 手土産を持っていく\n- [ ] 家事を1つ手伝う\n- [ ] 困っていることを聞く\n- [ ] 一緒に写真を撮る' },
    },
  },
  {
    id: 'ex-pickup',
    colorId: '6',
    label: 'family',
    minutes: 30,
    text: {
      en: { name: 'School pickup', notes: '- [ ] Leave on time\n- [ ] Snack and water\n- [ ] Check the bag for notes from school' },
      mn: { name: 'Хүүхдээ авах', notes: '- [ ] Цагтаа гарах\n- [ ] Хөнгөн зууш, ус\n- [ ] Цүнхнээс сургуулийн мэдээлэл шалгах' },
      ja: { name: 'お迎え', notes: '- [ ] 時間通りに出る\n- [ ] おやつと水\n- [ ] 学校からのお便りを確認' },
    },
  },
  {
    id: 'ex-homework',
    colorId: '6',
    label: 'family',
    minutes: 45,
    text: {
      en: { name: 'Homework with the kids', notes: '| Subject | Task | ✓ |\n| --- | --- | :-: |\n|  |  | [ ] |\n|  |  | [ ] |\n\n- [ ] Pack the bag for tomorrow' },
      mn: { name: 'Хүүхэдтэйгээ хичээл хийх', notes: '| Хичээл | Даалгавар | ✓ |\n| --- | --- | :-: |\n|  |  | [ ] |\n|  |  | [ ] |\n\n- [ ] Маргаашийн цүнхээ бэлдэх' },
      ja: { name: '子どもの宿題', notes: '| 教科 | 内容 | ✓ |\n| --- | --- | :-: |\n|  |  | [ ] |\n|  |  | [ ] |\n\n- [ ] 明日の準備' },
    },
  },
  {
    id: 'ex-friends',
    colorId: '7',
    label: 'social',
    minutes: 120,
    text: {
      en: { name: 'Meet friends', notes: '**Where:** \n\n- [ ] Confirm the time and place\n- [ ] Check the route\n- [ ] Bring what I promised' },
      mn: { name: 'Найзуудтайгаа уулзах', notes: '**Хаана:** \n\n- [ ] Цаг, газраа батлах\n- [ ] Замаа шалгах\n- [ ] Амласан зүйлээ авч очих' },
      ja: { name: '友達と会う', notes: '**場所:** \n\n- [ ] 時間と場所を確認\n- [ ] 行き方を確認\n- [ ] 約束したものを持っていく' },
    },
  },
  {
    id: 'ex-gift',
    colorId: '7',
    label: 'social',
    minutes: 30,
    text: {
      en: { name: 'Buy a gift', notes: '**For:** \n\n**Budget:** \n\n- [ ] 3 ideas\n- [ ] Buy\n- [ ] Wrap\n- [ ] Write a card' },
      mn: { name: 'Бэлэг авах', notes: '**Хэнд:** \n\n**Төсөв:** \n\n- [ ] 3 санаа\n- [ ] Худалдаж авах\n- [ ] Боох\n- [ ] Мэндчилгээ бичих' },
      ja: { name: 'プレゼント選び', notes: '**相手:** \n\n**予算:** \n\n- [ ] 候補を3つ\n- [ ] 買う\n- [ ] 包む\n- [ ] カードを書く' },
    },
  },
  {
    id: 'ex-date',
    colorId: '7',
    label: 'social',
    minutes: 120,
    text: {
      en: { name: 'Date night', notes: '- [ ] Book a table or tickets\n- [ ] Phones away\n- [ ] Plan the next one' },
      mn: { name: 'Болзоо', notes: '- [ ] Ширээ эсвэл тасалбар захиалах\n- [ ] Утсаа хойш тавих\n- [ ] Дараагийнхаа уулзалтыг төлөвлөх' },
      ja: { name: 'デート', notes: '- [ ] お店・チケットを予約\n- [ ] スマホはしまう\n- [ ] 次のデートを決める' },
    },
  },
  {
    id: 'ex-instrument',
    colorId: '1',
    label: 'hobby',
    minutes: 30,
    text: {
      en: { name: 'Practice an instrument', notes: '| Part | Min | ✓ |\n| --- | :-: | :-: |\n| Warm-up / scales | 5 | [ ] |\n| Hard part, slowly | 15 | [ ] |\n| Play a whole piece | 10 | [ ] |' },
      mn: { name: 'Хөгжмийн зэмсгийн дасгал', notes: '| Хэсэг | Мин | ✓ |\n| --- | :-: | :-: |\n| Халаалт / гамм | 5 | [ ] |\n| Хэцүү хэсгийг удаан | 15 | [ ] |\n| Бүтэн аялгуу тоглох | 10 | [ ] |' },
      ja: { name: '楽器の練習', notes: '| 内容 | 分 | ✓ |\n| --- | :-: | :-: |\n| ウォームアップ・音階 | 5 | [ ] |\n| 難しい箇所をゆっくり | 15 | [ ] |\n| 1曲通して弾く | 10 | [ ] |' },
    },
  },
  {
    id: 'ex-packing',
    colorId: '11',
    label: 'travel',
    minutes: 60,
    text: {
      en: { name: 'Pack for a trip', notes: '| Item | ✓ |\n| --- | :-: |\n| Passport / ID | [ ] |\n| Tickets | [ ] |\n| Charger | [ ] |\n| Clothes | [ ] |\n| Toiletries | [ ] |\n| Medicine | [ ] |\n\n- [ ] Water the plants, take out the trash' },
      mn: { name: 'Аялалд ачаа бэлдэх', notes: '| Зүйл | ✓ |\n| --- | :-: |\n| Паспорт / үнэмлэх | [ ] |\n| Тасалбар | [ ] |\n| Цэнэглэгч | [ ] |\n| Хувцас | [ ] |\n| Ариун цэврийн хэрэгсэл | [ ] |\n| Эм | [ ] |\n\n- [ ] Цэцгээ услах, хогоо гаргах' },
      ja: { name: '旅行の荷造り', notes: '| 持ち物 | ✓ |\n| --- | :-: |\n| パスポート・身分証 | [ ] |\n| チケット | [ ] |\n| 充電器 | [ ] |\n| 服 | [ ] |\n| 洗面用具 | [ ] |\n| 薬 | [ ] |\n\n- [ ] 植物に水やり、ゴミ出し' },
    },
  },
];

/** The example templates in the current language. */
export function exampleTemplates(lang: Lang = getLang()): Template[] {
  return EXAMPLES.map((ex) => {
    const { name, notes } = ex.text[lang];
    return { id: ex.id, name, title: name, description: notes, colorId: ex.colorId, minutes: ex.minutes, ...(ex.label ? { label: ex.label } : {}) };
  });
}
