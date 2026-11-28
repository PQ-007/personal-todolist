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
];

/** The example templates in the current language. */
export function exampleTemplates(lang: Lang = getLang()): Template[] {
  return EXAMPLES.map((ex) => {
    const { name, notes } = ex.text[lang];
    return { id: ex.id, name, title: name, description: notes, colorId: ex.colorId, minutes: ex.minutes, ...(ex.label ? { label: ex.label } : {}) };
  });
}
