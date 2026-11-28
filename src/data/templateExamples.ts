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
    label: 'personal',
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
    label: 'personal',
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
    label: 'personal',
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
    label: 'personal',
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
    label: 'personal',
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
    label: 'personal',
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
    label: 'personal',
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
    label: 'personal',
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
    label: 'personal',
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
    label: 'personal',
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
    label: 'personal',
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
    label: 'personal',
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
];

/** The example templates in the current language. */
export function exampleTemplates(lang: Lang = getLang()): Template[] {
  return EXAMPLES.map((ex) => {
    const { name, notes } = ex.text[lang];
    return { id: ex.id, name, title: name, description: notes, colorId: ex.colorId, minutes: ex.minutes, ...(ex.label ? { label: ex.label } : {}) };
  });
}
