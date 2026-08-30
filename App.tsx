import { StatusBar } from 'expo-status-bar';
import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Image,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

type Tab = 'today' | 'calendar' | 'ai' | 'health' | 'family';
type TaskStatus = 'todo' | 'claimed' | 'doing' | 'done';
type Pet = { id: string; name: string; type: string; emoji: string; tint: string };
type CareTask = {
  id: string;
  petId: string;
  title: string;
  time: string;
  detail: string;
  emoji: string;
  tint: string;
  status: TaskStatus;
  assignee?: string;
  critical?: boolean;
};
type CareLog = {
  id: string;
  petId: string;
  emoji: string;
  title: string;
  detail: string;
  time: string;
  member: string;
  tint: string;
};
type HealthRecord = {
  id: string;
  petId: string;
  date: string;
  emoji: string;
  title: string;
  detail: string;
  tint: string;
};

const C = {
  blue: '#2764DC', navy: '#102A56', text: '#172033', muted: '#7A8598',
  bg: '#FFF9F3', line: '#ECE7E1', sky: '#EAF1FF', green: '#27A36A',
  greenBg: '#E8F8F0', amber: '#E69A16', amberBg: '#FFF4DF', purple: '#745DDB',
};

const mascotArtwork = require('./assets/copaw-mascots.png');

const petsSeed: Pet[] = [
  { id: 'dog', name: '糖糖', type: '柯基犬 · 3岁', emoji: '🐶', tint: '#FFF0D6' },
  { id: 'cat', name: 'Mochi', type: '英短猫 · 1岁', emoji: '🐱', tint: '#EAF0FF' },
];

const taskSeed: CareTask[] = [
  { id: '1', petId: 'dog', title: '早餐 · 80g 犬粮', time: '07:30', detail: '餐后补充清水', emoji: '🥣', tint: '#FFF3DE', status: 'done', assignee: '妈妈' },
  { id: '2', petId: 'cat', title: '服用益生菌', time: '09:00', detail: '1 袋，拌入湿粮', emoji: '💊', tint: '#F0EBFF', status: 'claimed', assignee: '我', critical: true },
  { id: '3', petId: 'dog', title: '傍晚散步', time: '18:30', detail: '目标 30 分钟', emoji: '🦮', tint: '#E8F8F0', status: 'todo' },
  { id: '4', petId: 'cat', title: '晚餐 · 半罐湿粮', time: '19:00', detail: '观察进食情况', emoji: '🐟', tint: '#E9F4FF', status: 'todo' },
  { id: '5', petId: 'cat', title: '清理猫砂盆', time: '21:00', detail: '记录排便情况', emoji: '🧹', tint: '#FFF0EF', status: 'todo', assignee: '爸爸' },
];

const logSeed: CareLog[] = [
  { id: 'l1', petId: 'cat', emoji: '💊', title: 'Mochi 已服用益生菌', detail: '1 袋，拌入湿粮', time: '09:08', member: '小李', tint: '#F0EBFF' },
  { id: 'l2', petId: 'dog', emoji: '🥣', title: '糖糖吃完早餐', detail: '犬粮 80g · 已补充清水', time: '07:42', member: '妈妈', tint: '#FFF3DE' },
  { id: 'l3', petId: 'dog', emoji: '🦮', title: '爸爸领取了傍晚散步', detail: '预计 18:30 开始', time: '07:31', member: '爸爸', tint: '#E8F8F0' },
];

const healthSeed: HealthRecord[] = [
  { id: 'h1', petId: 'dog', date: '08月16日', emoji: '⚖️', title: '体重 11.8 kg', detail: '较上月下降 0.2 kg · 状态平稳', tint: '#EAF1FF' },
  { id: 'h2', petId: 'cat', date: '08月12日', emoji: '💉', title: '猫三联疫苗', detail: '妙三多 · 下一针 2027年8月', tint: '#F0EBFF' },
  { id: 'h3', petId: 'dog', date: '08月03日', emoji: '🛡️', title: '体外驱虫', detail: '大宠爱 · 下次提醒 9月3日', tint: '#E8F8F0' },
];

const month = [
  [27, 28, 29, 30, 31, 1, 2], [3, 4, 5, 6, 7, 8, 9],
  [10, 11, 12, 13, 14, 15, 16], [17, 18, 19, 20, 21, 22, 23],
  [24, 25, 26, 27, 28, 29, 30], [31, 1, 2, 3, 4, 5, 6],
];

function Header({ notify }: { notify: () => void }) {
  return (
    <View style={s.header}>
      <View style={s.brandRow}>
        <View style={s.logo}><Text style={s.logoText}>🐾</Text></View>
        <Text style={s.brand}>copaw</Text>
      </View>
      <Pressable style={s.bell} onPress={notify}><Text style={s.bellText}>🔔</Text><View style={s.redDot} /></Pressable>
    </View>
  );
}

function Section({ title, action }: { title: string; action?: string }) {
  return <View style={s.section}><Text style={s.sectionTitle}>{title}</Text>{action && <Text style={s.link}>{action}</Text>}</View>;
}

function Progress({ tasks }: { tasks: CareTask[] }) {
  const done = tasks.filter(t => t.status === 'done').length;
  const percent = tasks.length ? Math.round(done / tasks.length * 100) : 0;
  return (
    <View style={s.progress}>
      <View style={s.blueOrb} />
      <View style={s.progressTop}>
        <View><Text style={s.progressLabel}>今日照护进度</Text><Text style={s.progressValue}>已完成 {done} <Text style={s.progressTotal}>/ {tasks.length} 项</Text></Text></View>
        <View style={s.percent}><Text style={s.percentText}>{percent}%</Text></View>
      </View>
      <View style={s.track}><View style={[s.fill, { width: `${Math.max(percent, 4)}%` }]} /></View>
      <View style={s.progressFoot}><Text style={s.progressTip}>✨ 大家配合得很棒，继续保持！</Text><Text>👩🏻‍🦰👨🏻‍🦱🧑🏻</Text></View>
    </View>
  );
}

function PetStrip({ pets, selected, setSelected, add }: { pets: Pet[]; selected: string; setSelected: (id: string) => void; add: () => void }) {
  const item = (id: string, emoji: string, name: string, tint: string) => (
    <Pressable key={id} style={[s.petChip, selected === id && s.petChipOn]} onPress={() => setSelected(id)}>
      <View style={[s.petAvatar, { backgroundColor: tint }]}><Text style={s.petEmoji}>{emoji}</Text></View>
      <Text style={[s.petName, selected === id && s.petNameOn]}>{name}</Text>
    </Pressable>
  );
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.petStrip}>
      {item('all', '🏠', '全部', '#E9EDF5')}
      {pets.map(p => item(p.id, p.emoji, p.name, p.tint))}
      <Pressable style={s.addChip} onPress={add}><Text style={s.addPlus}>＋</Text><Text style={s.addTiny}>添加</Text></Pressable>
    </ScrollView>
  );
}

function TaskCard({ task, pet, advance }: { task: CareTask; pet?: Pet; advance: () => void }) {
  const done = task.status === 'done';
  const claimed = task.status === 'claimed';
  const doing = task.status === 'doing';
  const label = done ? '已完成' : doing ? '完成' : claimed ? '开始' : task.assignee ? '提醒' : '领取';
  const owner = done ? `✓ ${task.assignee} 已完成` : doing ? `${task.assignee} 正在进行` : claimed ? `${task.assignee} 已领取` : task.assignee ? `负责人：${task.assignee}` : '等待家庭成员领取';
  return (
    <View style={[s.task, task.critical && s.criticalTask, doing && s.doingTask]}>
      <View style={[s.taskIcon, { backgroundColor: task.tint }]}><Text style={s.taskEmoji}>{task.emoji}</Text></View>
      <View style={s.taskBody}>
        <View style={s.titleRow}><Text numberOfLines={1} style={[s.taskTitle, done && s.doneTitle]}>{task.title}</Text>{task.critical && <Text style={s.critical}>重要</Text>}</View>
        <Text style={s.taskMeta}>{task.time} · {pet?.name} · {task.detail}</Text>
        <Text style={[s.owner, done && s.ownerDone, doing && s.ownerDoing]}>{owner}</Text>
      </View>
      <Pressable disabled={done} onPress={advance} style={[s.taskButton, done ? s.doneBtn : doing || claimed ? s.primaryBtn : s.lightBtn]}>
        <Text style={[s.taskButtonText, done ? s.doneBtnText : doing || claimed ? s.primaryBtnText : s.lightBtnText]}>{label}</Text>
      </Pressable>
    </View>
  );
}

function Today({ pets, tasks, logs, selected, setSelected, addPet, addTask, advance, quickLog, notify }: {
  pets: Pet[]; tasks: CareTask[]; selected: string; setSelected: (id: string) => void;
  logs: CareLog[]; addPet: () => void; addTask: () => void; advance: (id: string) => void;
  quickLog: (item: Pick<CareLog, 'emoji'|'title'|'detail'|'tint'>, petId: string) => void; notify: (message: string) => void;
}) {
  const shown = selected === 'all' ? tasks : tasks.filter(t => t.petId === selected);
  const [mood, setMood] = useState('开心');
  const [story, setStory] = useState(false);
  const activePet = selected === 'all' ? pets[0] : pets.find(p => p.id === selected) || pets[0];
  const quickItems = [
    { emoji: '🥣', title: '完成一次喂食', detail: '快捷记录 · 正常进食', tint: '#FFF3DE', label: '喂食' },
    { emoji: '💧', title: '补充了新鲜饮水', detail: '快捷记录 · 饮水正常', tint: '#E9F4FF', label: '饮水' },
    { emoji: '💩', title: '记录一次排便', detail: '形态正常 · 无异常', tint: '#FFF0D6', label: '排便' },
    { emoji: '⚖️', title: '更新今日体重', detail: '11.8 kg · 与昨日持平', tint: '#EAF1FF', label: '体重' },
  ];
  return (
    <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
      <View style={s.greeting}><View><Text style={s.hello}>早上好，小李 👋</Text><Text style={s.sub}>8 月 17 日 · 星期一</Text></View><Text style={s.weather}>☀️ 26°</Text></View>
      <View style={s.cuteHero}>
        <Image source={mascotArtwork} style={s.heroImage} resizeMode="cover" />
        <View style={s.heroCopy}>
          <Text style={s.heroKicker}>TODAY'S COPAW</Text>
          <Text style={s.heroTitle}>一起把今天{`\n`}照顾得软乎乎</Text>
          <Text style={s.heroCaption}>糖糖和 Mochi 都在等你哦</Text>
        </View>
        <View style={s.heroStreak}><Text style={s.heroStreakText}>✨ 连续照护 4 天</Text></View>
        <Text style={s.heroHeart}>♡</Text>
      </View>
      <Progress tasks={shown} />
      <Section title="我的宠物" action="管理" />
      <PetStrip pets={pets} selected={selected} setSelected={setSelected} add={addPet} />
      <View style={s.moodCard}>
        <View style={s.moodCopy}><Text style={s.moodTitle}>糖糖今天怎么样？</Text><Text style={s.moodSub}>记录一下，家人马上就能看到</Text></View>
        <View style={s.moods}>{[['困困','😴'],['开心','😊'],['超棒','🥰']].map(([label,emoji]) => <Pressable key={label} onPress={() => setMood(label)} style={[s.moodButton,mood===label&&s.moodButtonOn]}><Text style={s.moodEmoji}>{emoji}</Text><Text style={[s.moodLabel,mood===label&&s.moodLabelOn]}>{label}</Text></Pressable>)}</View>
      </View>
      <Section title="一键记录" action={`${activePet?.name || '宠物'} · 实时同步`} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.quickStrip}>
        {quickItems.map(item => <Pressable key={item.label} style={s.quickItem} onPress={() => quickLog(item, activePet.id)}><View style={[s.quickIcon,{backgroundColor:item.tint}]}><Text style={s.quickEmoji}>{item.emoji}</Text></View><Text style={s.quickLabel}>{item.label}</Text><Text style={s.quickHint}>＋ 记录</Text></Pressable>)}
      </ScrollView>
      <Pressable style={s.storyCard} onPress={() => setStory(!story)}>
        <View style={s.storyTop}><Text style={s.storyKicker}>✨ COPAW 今日小故事</Text><Text style={s.storyAction}>{story ? '收起' : '生成'}</Text></View>
        <Text style={s.storyTitle}>{story ? '“今天的家，被大家的爱填得满满的。”' : '把今天的照护记录变成宠物口吻小卡片'}</Text>
        {story && <><Text style={s.storyBody}>糖糖说：妈妈准备了早餐，小李也记得照顾 Mochi。傍晚就等爸爸带我出去闻闻风啦！</Text><Pressable style={s.storyShare} onPress={() => notify('今日小故事分享卡已生成')}><Text style={s.storyShareText}>生成分享卡  →</Text></Pressable></>}
      </Pressable>
      <Section title="家庭接力" action="实时同步" />
      <View style={s.handoffCard}>{logs.slice(0,3).map((log,index) => <View key={log.id} style={[s.logRow,index<Math.min(logs.length,3)-1&&s.logLine]}><View style={[s.logIcon,{backgroundColor:log.tint}]}><Text>{log.emoji}</Text></View><View style={s.logBody}><Text style={s.logTitle}>{log.title}</Text><Text style={s.tiny}>{log.time} · {log.member} · {log.detail}</Text></View><View style={s.syncDot}/></View>)}</View>
      <View style={s.section}><View style={s.titleRow}><Text style={s.sectionTitle}>今日任务</Text><Text style={s.count}>{shown.filter(t => t.status !== 'done').length}</Text></View><Pressable style={s.newTask} onPress={addTask}><Text style={s.newTaskText}>＋ 新建</Text></Pressable></View>
      <View style={s.list}>{shown.map(t => <TaskCard key={t.id} task={t} pet={pets.find(p => p.id === t.petId)} advance={() => advance(t.id)} />)}</View>
      <Text style={s.demo}>交互 Demo · 数据只保存在本次运行中</Text>
    </ScrollView>
  );
}

function Calendar({ tasks, pets }: { tasks: CareTask[]; pets: Pet[] }) {
  const [day, setDay] = useState(17);
  return (
    <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
      <View style={s.pageHead}><View><Text style={s.pageTitle}>照护日历</Text><Text style={s.sub}>每一天，都照顾得明明白白</Text></View><Text style={s.month}>2026年 8月⌄</Text></View>
      <View style={s.calendar}>
        <View style={s.week}>{['一','二','三','四','五','六','日'].map(x => <Text key={x} style={s.weekText}>{x}</Text>)}</View>
        {month.map((row, ri) => <View key={ri} style={s.week}>{row.map((d, ci) => {
          const other = (ri === 0 && ci < 5) || (ri === 5 && ci > 0); const active = d === day && !other;
          return <Pressable key={ci} disabled={other} onPress={() => setDay(d)} style={[s.day, active && s.dayOn]}><Text style={[s.dayText, other && s.dayOther, active && s.dayTextOn]}>{d}</Text>{!other && [3,6,11,17,18,21,24,28].includes(d) && <View style={[s.dayDot, active && s.dayDotOn]} />}</Pressable>;
        })}</View>)}
      </View>
      <View style={s.stats}><View style={s.stat}><Text style={s.statBlue}>{tasks.length}</Text><Text style={s.statLabel}>今日任务</Text></View><View style={s.divider}/><View style={s.stat}><Text style={s.statGreen}>96%</Text><Text style={s.statLabel}>本周完成率</Text></View><View style={s.divider}/><View style={s.stat}><Text style={s.statGold}>4天</Text><Text style={s.statLabel}>连续达成</Text></View></View>
      <Section title={`8 月 ${day} 日安排`} action="查看全部" />
      {tasks.slice(0,3).map(t => <View key={t.id} style={s.agenda}><Text style={s.agendaTime}>{t.time}</Text><View style={[s.agendaDot, { backgroundColor: t.status === 'done' ? C.green : C.blue }]} /><View style={s.agendaCard}><Text style={s.agendaTitle}>{t.emoji}  {t.title}</Text><Text style={s.taskMeta}>{pets.find(p => p.id === t.petId)?.name} · {t.status === 'done' ? '已完成' : '待处理'}</Text></View></View>)}
    </ScrollView>
  );
}

function Health({ pets, records, addRecord, notify }: {
  pets: Pet[];
  records: HealthRecord[];
  addRecord: (record: HealthRecord) => void;
  notify: (message: string) => void;
}) {
  const [petId, setPetId] = useState(pets[0]?.id || 'dog');
  const current = pets.find(p => p.id === petId) || pets[0];
  const shown = records.filter(record => record.petId === petId);
  return (
    <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
      <View style={s.pageHead}><View><Text style={s.pageTitle}>健康档案</Text><Text style={s.sub}>看见变化，也保存每一次安心</Text></View><Pressable style={s.visitPackMini} onPress={() => notify('已生成就诊资料包')}><Text style={s.visitPackMiniText}>导出</Text></Pressable></View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.healthPets}>
        {pets.map(p => <Pressable key={p.id} onPress={() => setPetId(p.id)} style={[s.healthPet,p.id===petId&&s.healthPetOn]}><Text style={s.healthPetEmoji}>{p.emoji}</Text><Text style={[s.healthPetName,p.id===petId&&s.healthPetNameOn]}>{p.name}</Text></Pressable>)}
      </ScrollView>
      <View style={s.healthSummary}>
        <View style={s.healthSummaryHead}><View><Text style={s.healthKicker}>{current?.name} 的健康概览</Text><Text style={s.healthScore}>状态良好 <Text style={s.healthScoreValue}>86</Text></Text></View><View style={s.healthHeart}><Text style={s.healthHeartEmoji}>♥</Text></View></View>
        <View style={s.healthMetrics}><View style={s.healthMetric}><Text style={s.metricValue}>11.8<Text style={s.metricUnit}> kg</Text></Text><Text style={s.statLabel}>最近体重</Text></View><View style={s.divider}/><View style={s.healthMetric}><Text style={s.metricValue}>23<Text style={s.metricUnit}> 天</Text></Text><Text style={s.statLabel}>下次驱虫</Text></View><View style={s.divider}/><View style={s.healthMetric}><Text style={s.metricValue}>100<Text style={s.metricUnit}>%</Text></Text><Text style={s.statLabel}>用药准时</Text></View></View>
      </View>
      <View style={s.baselineAlert}>
        <View style={s.alertIcon}><Text style={s.alertEmoji}>💧</Text></View><View style={s.alertBody}><View style={s.titleRow}><Text style={s.alertTitle}>饮水量低于个体基线</Text><Text style={s.watchBadge}>建议观察</Text></View><Text style={s.alertText}>近 2 天比糖糖的 7 日平均低 28%，可以留意精神和进食情况。</Text><Text style={s.alertFine}>趋势提示不代表医疗诊断，如持续异常请咨询兽医。</Text></View>
      </View>
      <Section title="健康时间线" action={`${shown.length} 条记录`} />
      <View style={s.timeline}>{shown.map((record,index) => <View key={record.id} style={s.timelineRow}><View style={s.timelineRail}><View style={[s.timelineIcon,{backgroundColor:record.tint}]}><Text>{record.emoji}</Text></View>{index<shown.length-1&&<View style={s.timelineLine}/>}</View><View style={s.timelineContent}><Text style={s.timelineDate}>{record.date}</Text><Text style={s.timelineTitle}>{record.title}</Text><Text style={s.timelineDetail}>{record.detail}</Text></View></View>)}</View>
      <Pressable style={s.addHealth} onPress={() => addRecord({id:String(Date.now()),petId,date:'今天',emoji:'📝',title:'居家健康观察',detail:'精神良好 · 食欲正常 · 已同步给家人',tint:'#E8F8F0'})}><Text style={s.addHealthText}>＋ 添加健康记录</Text></Pressable>
      <Pressable style={s.visitPack} onPress={() => notify(`${current?.name || '宠物'}的就诊资料包已生成`)}><View style={s.visitPackIcon}><Text style={s.visitPackEmoji}>📋</Text></View><View style={{flex:1}}><Text style={s.visitPackTitle}>一键生成就诊资料包</Text><Text style={s.tiny}>整合疫苗、用药、体重和近期异常，可分享给兽医</Text></View><Text style={s.chevron}>›</Text></Pressable>
      <Text style={s.disclaimer}>健康趋势仅用于日常照护记录，不能替代兽医诊断。</Text>
    </ScrollView>
  );
}

function AI({ pets, create, saveScan }: { pets: Pet[]; create: (t: CareTask) => void; saveScan: () => void }) {
  const [prompt, setPrompt] = useState(''); const [thinking, setThinking] = useState(false); const [parsed, setParsed] = useState(false); const [report, setReport] = useState(false); const [scanMode,setScanMode]=useState(false);
  const run = (text?: string, scan = false) => { const value = text || prompt; if (!value.trim()) return; setPrompt(value); setScanMode(scan); setParsed(false); setThinking(true); setTimeout(() => { setThinking(false); setParsed(true); }, 650); };
  return (
    <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
      <View style={s.aiHero}><View style={s.aiOrb}/><View style={s.aiLogo}><Text style={s.aiLogoText}>✦</Text></View><Text style={s.aiTitle}>Copaw AI</Text><Text style={s.aiSub}>把照护安排交给我，一句话就能完成</Text><Text style={s.aiQuota}>本月免费额度 4 / 5</Text></View>
      <View style={s.composer}>
        <TextInput value={prompt} onChangeText={setPrompt} multiline style={s.aiInput} placeholder="例如：从今晚开始，糖糖每天 8 点吃半片药，连续 7 天…" placeholderTextColor="#9AA4B5" />
        <View style={s.composerFoot}><Pressable onPress={() => run('识别这张疫苗记录并添加提醒',true)}><Text style={s.scan}>📷 扫描资料</Text></Pressable><Pressable disabled={!prompt.trim() || thinking} onPress={() => run()} style={[s.send, (!prompt.trim() || thinking) && s.disabled]}><Text style={s.sendText}>{thinking ? '分析中…' : '生成任务  ↑'}</Text></Pressable></View>
      </View>
      {parsed && <View style={s.parsed}>
        <View style={s.parsedHead}><View style={s.ok}><Text style={s.okText}>✓</Text></View><View style={{flex:1}}><Text style={s.parsedTitle}>{scanMode?'已识别疫苗记录':'已理解你的安排'}</Text><Text style={s.tiny}>{scanMode?'请核对信息后写入健康档案':'请确认后再加入家庭日程'}</Text></View><Text style={s.aiBadge}>AI</Text></View>
        {scanMode ? <>
          <View style={s.scanPreview}><View style={s.scanPaper}><Text style={s.scanPaperEmoji}>💉</Text><Text style={s.scanPaperText}>疫苗接种证明</Text></View><View style={{flex:1}}><Text style={s.scanFound}>识别到 6 项信息</Text><Text style={s.tiny}>图片清晰度 98% · 已自动结构化</Text></View></View>
          <View style={s.grid}><Field label="宠物" value="🐱 Mochi"/><Field label="疫苗" value="猫三联"/><Field label="接种日期" value="2026/08/12"/><Field label="下次提醒" value="2027/08/12"/></View>
          <Text style={s.warning}>⚠️ 请以疫苗本和兽医意见为准，保存前需要人工确认。</Text>
          <Pressable style={s.confirm} onPress={saveScan}><Text style={s.confirmText}>确认并写入健康档案</Text></Pressable>
        </> : <>
          <View style={s.grid}><Field label="宠物" value="🐶 糖糖"/><Field label="负责人" value="👨🏻 爸爸"/><Field label="时间" value="每天 20:00"/><Field label="疗程" value="连续 7 天"/></View>
          <View style={s.medicine}><Text style={s.tiny}>用药内容</Text><Text style={s.medicineText}>关节营养片 · 每次半片</Text></View>
          <Text style={s.warning}>⚠️ 药品和剂量需要由你确认，Copaw 不会自动修改医嘱。</Text>
          <Pressable style={s.confirm} onPress={() => create({ id: String(Date.now()), petId: pets[0].id, title: '服用关节营养片', time: '20:00', detail: '半片 · 连续 7 天 · AI 创建', emoji: '💊', tint: '#F0EBFF', status: 'todo', assignee: '爸爸', critical: true })}><Text style={s.confirmText}>确认并创建任务</Text></Pressable>
        </>}
      </View>}
      <Section title="试试这样说" />
      {[
        ['💊','创建用药疗程','糖糖每天晚上 8 点吃半片药，持续一周'],
        ['🦮','安排轮流遛狗','我和爸爸工作日轮流遛糖糖'],
        ['📅','生成本周计划','根据现有任务帮我整理本周安排'],
      ].map(x => <Pressable key={x[1]} onPress={() => run(x[2])} style={s.prompt}><View style={s.promptIcon}><Text>{x[0]}</Text></View><View style={{flex:1}}><Text style={s.promptTitle}>{x[1]}</Text><Text numberOfLines={1} style={s.tiny}>{x[2]}</Text></View><Text style={s.chevron}>›</Text></Pressable>)}
      <Pressable style={s.report} onPress={() => setReport(!report)}><Text style={s.reportEmoji}>📊</Text><View style={{flex:1}}><Text style={s.reportKicker}>COPAW AI 周报</Text><Text style={s.reportTitle}>这周的照护完成率提升了 8%</Text><Text style={s.tiny}>查看饮食、运动和用药趋势</Text></View><Text style={s.chevron}>{report ? '⌃' : '⌄'}</Text></Pressable>
      {report && <View style={s.reportDetail}><Text style={s.promptTitle}>本周亮点 ✨</Text><Text style={s.reportLine}>• 糖糖完成 6 次散步，比上周多 2 次</Text><Text style={s.reportLine}>• Mochi 的用药准时率达到 100%</Text><Text style={s.reportLine}>• 周三晚餐常延迟，建议调整提醒时间</Text></View>}
      <Text style={s.disclaimer}>Copaw AI 提供照护整理和风险提示，不能替代兽医诊断。</Text>
    </ScrollView>
  );
}

function Field({ label, value }: { label: string; value: string }) { return <View style={s.field}><Text style={s.tiny}>{label}</Text><Text style={s.fieldValue}>{value}</Text></View>; }

function Family({ pets, plus, addPet, pay, unlockSitter, sitterActive, toggleSitter, deviceSynced, syncDevice, notify }: {
  pets: Pet[]; plus: boolean; addPet: () => void; pay: () => void;
  unlockSitter: () => void; sitterActive: boolean; toggleSitter: () => void; deviceSynced: boolean; syncDevice: () => void; notify: (message: string) => void;
}) {
  return (
    <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
      <View style={s.pageHead}><View><Text style={s.pageTitle}>糖糖之家</Text><Text style={s.sub}>{pets.length} 只宠物 · 3 位成员</Text></View><Text style={s.settings}>⚙</Text></View>
      <Pressable style={s.plan} onPress={plus ? undefined : pay}><View style={s.planOrb}/><View style={s.planHead}><View><Text style={s.planKicker}>{plus ? 'FAMILY PLUS 已激活' : '升级家庭 PLUS'}</Text><Text style={s.planTitle}>{plus ? '全家共享高级照护' : '让多宠照护更轻松'}</Text></View><Text style={s.planPaw}>🐾</Text></View><Text style={s.planText}>{plus ? '多宠物、AI 周报、健康档案与保姆模式均已解锁' : '最多 10 只宠物 · AI 周报 · 健康档案 · 保姆模式'}</Text><Text style={s.planCta}>{plus ? '查看会员权益' : '免费试用 7 天  →'}</Text></Pressable>
      <Pressable style={[s.sitterCard,sitterActive&&s.sitterCardOn]} onPress={plus?toggleSitter:unlockSitter}>
        <View style={[s.sitterIcon,sitterActive&&s.sitterIconOn]}><Text style={s.sitterEmoji}>🏡</Text></View><View style={{flex:1}}><View style={s.titleRow}><Text style={s.sitterTitle}>宠物保姆模式</Text>{!plus&&<Text style={s.plusBadge}>PLUS</Text>}</View><Text style={s.tiny}>{sitterActive?'临时照护链接已开启 · 24 小时后失效':'限时共享任务、喂养说明和紧急联系人'}</Text>{sitterActive&&<Text style={s.sitterCode}>临时代码 PET24H</Text>}</View><View style={[s.toggle,sitterActive&&s.toggleOn]}><View style={[s.toggleKnob,sitterActive&&s.toggleKnobOn]}/></View>
      </Pressable>
      <Section title="宠物成员" action={`${pets.length} / ${plus ? 10 : 2}`} />
      <View style={s.list}>{pets.map(p => <View key={p.id} style={s.profile}><View style={[s.profileAvatar,{backgroundColor:p.tint}]}><Text style={s.profileEmoji}>{p.emoji}</Text></View><View style={{flex:1}}><Text style={s.profileName}>{p.name}</Text><Text style={s.tiny}>{p.type}</Text></View><Text style={s.health}>健康档案</Text><Text style={s.chevron}>›</Text></View>)}
        <Pressable style={s.addPetRow} onPress={addPet}><View style={s.addPetIcon}><Text style={s.addPlus}>＋</Text></View><View style={{flex:1}}><Text style={s.promptTitle}>添加一只宠物</Text><Text style={s.tiny}>{plus ? '还可添加更多宠物' : '前两只免费，第三只解锁 Plus'}</Text></View><Text>{!plus && pets.length >= 2 ? '🔒' : '›'}</Text></Pressable>
      </View>
      <Section title="家庭成员" action="邀请成员" />
      <View style={s.familyCard}>{[['👩🏻','妈妈','创建者 · 8 项任务'],['👨🏻','爸爸','管理员 · 6 项任务'],['🧑🏻','小李（我）','成员 · 5 项任务']].map((m,i) => <View key={m[1]} style={[s.member,i<2&&s.memberLine]}><Text style={s.memberEmoji}>{m[0]}</Text><View style={{flex:1}}><Text style={s.profileName}>{m[1]}</Text><Text style={s.tiny}>{m[2]}</Text></View>{i===0&&<Text style={s.ownerBadge}>家庭主</Text>}<View style={s.online}/></View>)}</View>
      <View style={s.invite}><Text style={s.inviteEmoji}>🏡</Text><View style={{flex:1}}><Text style={s.tiny}>家庭邀请码</Text><Text style={s.code}>C0PAW6</Text></View><Text style={s.copy}>复制</Text></View>
      <View style={s.featureSection}><Section title="用品库存" action="家庭共享" />
        <View style={s.inventoryCard}>{[
          ['🥣','糖糖犬粮','剩余约 4 天','18%','#F09B3D'],
          ['💊','Mochi 益生菌','剩余 3 袋','30%',C.purple],
          ['🧻','猫砂','剩余约 12 天','62%',C.green],
        ].map(item=><View key={item[1]} style={s.inventoryRow}><View style={s.inventoryEmoji}><Text>{item[0]}</Text></View><View style={{flex:1}}><View style={s.inventoryTop}><Text style={s.inventoryTitle}>{item[1]}</Text><Text style={s.inventoryValue}>{item[2]}</Text></View><View style={s.inventoryTrack}><View style={[s.inventoryFill,{width:item[3] as `${number}%`,backgroundColor:item[4]}]}/></View></View></View>)}</View>
        <Pressable style={s.stockButton} onPress={() => notify('已创建犬粮补货提醒')}><Text style={s.stockButtonText}>＋ 添加补货提醒</Text></Pressable>
      </View>
      <View style={s.featureSection}><Section title="本月宠物账本" action="¥486" />
        <Pressable style={s.expenseCard} onPress={() => notify('家庭账本已更新')}><View style={s.expenseIcon}><Text style={s.expenseEmoji}>🧾</Text></View><View style={{flex:1}}><Text style={s.profileName}>疫苗与用品 3 笔</Text><Text style={s.tiny}>妈妈 ¥268 · 爸爸 ¥168 · 我 ¥50</Text></View><Text style={s.expenseAdd}>记一笔</Text></Pressable>
      </View>
      <View style={s.featureSection}><Section title="智能设备" action={deviceSynced?'刚刚同步':'2 台在线'} />
        <View style={s.deviceCard}><View style={s.deviceRow}><View style={s.deviceIcon}><Text style={s.deviceEmoji}>🥣</Text></View><View style={{flex:1}}><Text style={s.profileName}>客厅智能喂食器</Text><Text style={s.tiny}>{deviceSynced?'18:00 出粮 80g · 已自动记录':'在线 · 下一餐 18:00'}</Text></View><View style={s.deviceOnline}/></View><View style={s.deviceLine}/><View style={s.deviceRow}><View style={s.deviceIcon}><Text style={s.deviceEmoji}>💧</Text></View><View style={{flex:1}}><Text style={s.profileName}>循环饮水机</Text><Text style={s.tiny}>今日饮水 420 ml · 滤芯 68%</Text></View><View style={s.deviceOnline}/></View></View>
        <Pressable style={s.syncButton} onPress={syncDevice}><Text style={s.syncButtonText}>{deviceSynced?'✓ 已同步到家庭动态':'同步设备数据'}</Text></Pressable>
      </View>
    </ScrollView>
  );
}

function Nav({ tab, change }: { tab: Tab; change: (t: Tab) => void }) {
  const items: [Tab,string,string][] = [['today','⌂','今日'],['calendar','▦','日历'],['ai','✦','AI'],['health','♥','健康'],['family','♙','家庭']];
  return <View style={s.nav}>{items.map(x => <Pressable key={x[0]} style={s.navItem} onPress={() => change(x[0])}><Text style={[s.navIcon,tab===x[0]&&s.navIconOn,x[0]==='ai'&&s.navAi]}>{x[1]}</Text><Text style={[s.navLabel,tab===x[0]&&s.navLabelOn]}>{x[2]}</Text>{tab===x[0]&&<View style={s.navDot}/>}</Pressable>)}</View>;
}

function Paywall({ visible, close, subscribe }: { visible: boolean; close: () => void; subscribe: () => void }) {
  return <Modal visible={visible} transparent animationType="slide" onRequestClose={close}><View style={s.backdrop}><View style={s.sheet}><View style={s.handle}/><Pressable onPress={close} style={s.close}><Text style={s.closeText}>×</Text></Pressable><View style={s.payIcon}><Text style={s.payPaw}>🐾</Text></View><Text style={s.payKicker}>COPAW FAMILY PLUS</Text><Text style={s.payTitle}>照顾更多，也轻松更多</Text><Text style={s.sub}>一次订阅，全家共享所有高级功能</Text><View style={s.benefits}>{[['🐶','最多 10 只宠物','每只宠物都有独立档案'],['✦','Copaw AI 智能助理','任务生成、周报和就诊摘要'],['📋','完整健康记录','无限历史、照片与资料导出'],['🏡','宠物保姆模式','限时权限与自动交接报告']].map(b=><View key={b[1]} style={s.benefit}><Text style={s.benefitEmoji}>{b[0]}</Text><View style={{flex:1}}><Text style={s.benefitTitle}>{b[1]}</Text><Text style={s.tiny}>{b[2]}</Text></View><Text style={s.check}>✓</Text></View>)}</View><View style={s.price}><View><Text style={s.profileName}>年度方案</Text><Text style={s.save}>比月付节省 22%</Text></View><Text style={s.priceValue}>¥168<Text style={s.priceSmall}> / 年</Text></Text></View><Pressable style={s.trial} onPress={subscribe}><Text style={s.trialText}>免费试用 7 天</Text></Pressable><Text style={s.fine}>之后每年 ¥168，可随时取消 · Demo 不会产生真实扣款</Text></View></View></Modal>;
}

function FormModal({ visible, mode, pets, close, save, ai }: { visible: boolean; mode: 'pet'|'task'; pets: Pet[]; close: () => void; save: (value: string, petId?: string) => void; ai?: () => void }) {
  const [value,setValue]=useState(''); const [petId,setPetId]=useState(pets[0]?.id||'');
  return <Modal visible={visible} transparent animationType="slide" onRequestClose={close}><KeyboardAvoidingView style={s.backdrop} behavior={Platform.OS==='ios'?'padding':undefined}><View style={s.formSheet}><View style={s.handle}/><View style={s.formHead}><View><Text style={s.formTitle}>{mode==='pet'?'添加宠物':'新建照护任务'}</Text><Text style={s.sub}>{mode==='pet'?'为新伙伴创建独立档案':'安排后会同步给全家'}</Text></View>{mode==='task'&&<Pressable style={s.useAi} onPress={ai}><Text style={s.useAiText}>✦ 用 AI 创建</Text></Pressable>}</View>{mode==='pet'&&<View style={s.newPet}><Text style={s.newPetEmoji}>🐰</Text></View>}<Text style={s.inputLabel}>{mode==='pet'?'宠物名字':'任务名称'}</Text><TextInput autoFocus value={value} onChangeText={setValue} style={s.input} placeholder={mode==='pet'?'例如：豆包':'例如：清理猫砂盆'} placeholderTextColor="#A2AABA" />{mode==='task'&&<><Text style={s.inputLabel}>选择宠物</Text><View style={s.petOptions}>{pets.map(p=><Pressable key={p.id} onPress={()=>setPetId(p.id)} style={[s.petOption,petId===p.id&&s.petOptionOn]}><Text>{p.emoji}</Text><Text style={[s.petOptionText,petId===p.id&&s.petOptionTextOn]}>{p.name}</Text></Pressable>)}</View></>}<Pressable disabled={!value.trim()} style={[s.formButton,!value.trim()&&s.disabled]} onPress={()=>{save(value.trim(),petId);setValue('')}}><Text style={s.formButtonText}>{mode==='pet'?'创建宠物档案':'创建任务'}</Text></Pressable><Pressable onPress={close}><Text style={s.cancel}>取消</Text></Pressable></View></KeyboardAvoidingView></Modal>;
}

export default function App() {
  const [tab,setTab]=useState<Tab>('today');
  const [pets,setPets]=useState(petsSeed);
  const [tasks,setTasks]=useState(taskSeed);
  const [logs,setLogs]=useState(logSeed);
  const [healthRecords,setHealthRecords]=useState(healthSeed);
  const [selected,setSelected]=useState('all');
  const [pay,setPay]=useState(false);
  const [payContext,setPayContext]=useState<'plan'|'pet'|'sitter'>('plan');
  const [plus,setPlus]=useState(false);
  const [sitterActive,setSitterActive]=useState(false);
  const [deviceSynced,setDeviceSynced]=useState(false);
  const [petForm,setPetForm]=useState(false);
  const [taskForm,setTaskForm]=useState(false);
  const [toast,setToast]=useState('');

  const now = () => new Date().toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false});
  const addLog = (item: Pick<CareLog,'emoji'|'title'|'detail'|'tint'>,petId:string,member='我') => {
    setLogs(current => [{...item,id:String(Date.now()),petId,time:now(),member},...current]);
  };
  const addPet = () => {
    if(pets.length>=2&&!plus){setPayContext('pet');setPay(true);return;}
    setPetForm(true);
  };
  const advanceTask = (id:string) => {
    const old=tasks.find(task=>task.id===id);
    if(!old)return;
    if(old.status==='todo'&&old.assignee){setToast(`已提醒${old.assignee}处理「${old.title}」`);return;}
    setTasks(current=>current.map(task=>{
      if(task.id!==id)return task;
      if(task.status==='todo')return {...task,status:'claimed',assignee:'我'};
      if(task.status==='claimed')return {...task,status:'doing'};
      if(task.status==='doing')return {...task,status:'done'};
      return task;
    }));
    if(old.status==='todo')setToast('任务已由你领取，可以开始接力');
    if(old.status==='claimed')setToast(`正在进行「${old.title}」`);
    if(old.status==='doing'){
      const pet=pets.find(item=>item.id===old.petId);
      addLog({emoji:old.emoji,title:`${pet?.name||'宠物'}完成了${old.title}`,detail:old.detail,tint:old.tint},old.petId);
      setToast('完成记录已同步给全家');
    }
  };
  const syncDevice = () => {
    if(deviceSynced){setToast('设备数据已经是最新状态');return;}
    setDeviceSynced(true);
    addLog({emoji:'🥣',title:'喂食器自动完成出粮',detail:'80g · 设备自动记录',tint:'#FFF3DE'},pets[0]?.id||'dog','智能设备');
    setToast('喂食器数据已同步到家庭动态');
  };

  const screen=useMemo(()=>{
    if(tab==='calendar')return <Calendar tasks={tasks} pets={pets}/>;
    if(tab==='ai')return <AI pets={pets} create={task=>{setTasks(current=>[...current,task]);setTab('today');setToast('AI 任务已创建并同步给全家')}} saveScan={()=>{setHealthRecords(current=>[{id:String(Date.now()),petId:'cat',date:'今天',emoji:'💉',title:'AI 扫描 · 猫三联疫苗',detail:'接种于 2026/08/12 · 下次提醒已设置',tint:'#F0EBFF'},...current]);setTab('health');setToast('疫苗记录和下次提醒已保存')}}/>;
    if(tab==='health')return <Health pets={pets} records={healthRecords} addRecord={record=>{setHealthRecords(current=>[record,...current]);setToast('健康记录已同步给全家')}} notify={setToast}/>;
    if(tab==='family')return <Family pets={pets} plus={plus} addPet={addPet} pay={()=>{setPayContext('plan');setPay(true)}} unlockSitter={()=>{setPayContext('sitter');setPay(true)}} sitterActive={sitterActive} toggleSitter={()=>{setSitterActive(value=>!value);setToast(sitterActive?'保姆模式已关闭':'24 小时保姆模式已开启')}} deviceSynced={deviceSynced} syncDevice={syncDevice} notify={setToast}/>;
    return <Today pets={pets} tasks={tasks} logs={logs} selected={selected} setSelected={setSelected} addPet={addPet} addTask={()=>setTaskForm(true)} advance={advanceTask} quickLog={(item,petId)=>{const pet=pets.find(p=>p.id===petId);addLog({...item,title:`${pet?.name||'宠物'} · ${item.title}`},petId);setToast(`${item.title}已同步给全家`)}} notify={setToast}/>;
  },[tab,pets,tasks,logs,selected,plus,healthRecords,sitterActive,deviceSynced]);

  return <SafeAreaView style={s.root}><StatusBar style="dark"/><View style={s.shell}><Header notify={()=>setToast(`今天有 ${logs.length} 条家庭动态`)}/><View style={{flex:1}}>{screen}</View>{toast?<Pressable style={s.toast} onPress={()=>setToast('')}><Text style={s.toastText}>✓  {toast}</Text></Pressable>:null}<Nav tab={tab} change={next=>{setTab(next);setToast('')}}/></View><Paywall visible={pay} close={()=>setPay(false)} subscribe={()=>{setPlus(true);setPay(false);if(payContext==='pet')setPetForm(true);if(payContext==='sitter')setSitterActive(true);setToast(payContext==='sitter'?'家庭 Plus 已解锁，保姆模式已开启':'家庭 Plus 已在 Demo 中解锁')}}/><FormModal visible={petForm} mode="pet" pets={pets} close={()=>setPetForm(false)} save={name=>{const pet={id:String(Date.now()),name,type:'垂耳兔 · 刚刚加入',emoji:'🐰',tint:'#F2EAFF'};setPets(current=>[...current,pet]);setSelected(pet.id);setPetForm(false);setTab('today');setToast(`${name} 已加入家庭`)}}/><FormModal visible={taskForm} mode="task" pets={pets} close={()=>setTaskForm(false)} ai={()=>{setTaskForm(false);setTab('ai')}} save={(title,petId)=>{setTasks(current=>[...current,{id:String(Date.now()),petId:petId||pets[0]?.id||'dog',title,time:'18:00',detail:'手动创建 · 开放领取',emoji:'✓',tint:C.sky,status:'todo'}]);setTaskForm(false);setTab('today');setSelected('all');setToast('新任务已同步给全家')}}/></SafeAreaView>;
}

const shadow={shadowColor:'#18305C',shadowOffset:{width:0,height:8},shadowOpacity:.08,shadowRadius:18,elevation:3};
const s=StyleSheet.create({
  root:{flex:1,backgroundColor:'#E9EEF6',minWidth:0},shell:{flex:1,flexShrink:1,minWidth:0,width:'100%',maxWidth:520,alignSelf:'center',backgroundColor:C.bg,overflow:'hidden'},
  header:{height:66,paddingHorizontal:20,backgroundColor:'#FFFDF9',borderBottomWidth:1,borderBottomColor:'#F2EDE6',flexDirection:'row',alignItems:'center',justifyContent:'space-between',zIndex:3},brandRow:{flexDirection:'row',alignItems:'center',gap:9},logo:{width:36,height:36,borderRadius:13,backgroundColor:'#DCE9FF',alignItems:'center',justifyContent:'center',transform:[{rotate:'-4deg'}]},logoText:{fontSize:21},brand:{fontSize:23,fontWeight:'900',color:C.navy,letterSpacing:-.8},bell:{width:40,height:40,alignItems:'center',justifyContent:'center'},bellText:{fontSize:20},redDot:{position:'absolute',right:7,top:6,width:8,height:8,borderRadius:4,backgroundColor:'#F47C78',borderWidth:2,borderColor:'#FFF'},
  content:{padding:18,paddingBottom:120,width:'100%',maxWidth:'100%'},greeting:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:14},hello:{fontSize:24,fontWeight:'900',color:C.text,letterSpacing:-.5},sub:{fontSize:12,color:C.muted,marginTop:5},weather:{backgroundColor:'#FFF',borderWidth:1,borderColor:'#F0E7DC',borderRadius:18,paddingHorizontal:12,paddingVertical:9,fontSize:12,fontWeight:'700'},
  cuteHero:{height:171,borderRadius:25,backgroundColor:'#FFF5DC',overflow:'hidden',marginBottom:12,borderWidth:1,borderColor:'#F2E4C5',...shadow},heroImage:{position:'absolute',width:'100%',height:'100%',left:0,top:0},heroCopy:{position:'absolute',left:17,top:20,width:'48%'},heroKicker:{fontSize:8.5,color:'#D68A3B',fontWeight:'900',letterSpacing:1},heroTitle:{fontSize:20,lineHeight:26,color:C.navy,fontWeight:'900',marginTop:5,letterSpacing:-.5},heroCaption:{fontSize:9.5,color:'#7D6D5B',fontWeight:'600',marginTop:7},heroStreak:{position:'absolute',left:15,bottom:12,backgroundColor:'rgba(255,255,255,.9)',borderRadius:11,paddingHorizontal:9,paddingVertical:6},heroStreakText:{fontSize:8.5,color:'#A56A27',fontWeight:'900'},heroHeart:{position:'absolute',left:'44%',top:13,fontSize:22,color:'#F1A2A0',fontWeight:'900',transform:[{rotate:'12deg'}]},
  progress:{backgroundColor:'#E7F0FF',borderRadius:21,padding:18,overflow:'hidden',marginBottom:24,borderWidth:1,borderColor:'#D5E3FA'},blueOrb:{position:'absolute',width:120,height:120,borderRadius:60,backgroundColor:'rgba(255,255,255,.48)',right:-30,top:-55},progressTop:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},progressLabel:{color:'#6480B1',fontSize:11,fontWeight:'800'},progressValue:{color:C.navy,fontSize:22,fontWeight:'900',marginTop:5},progressTotal:{fontSize:14,color:'#7183A4'},percent:{width:52,height:52,borderRadius:26,borderWidth:5,borderColor:'#A8C4F4',backgroundColor:'#FFF',alignItems:'center',justifyContent:'center'},percentText:{color:C.blue,fontSize:11,fontWeight:'900'},track:{height:7,borderRadius:5,backgroundColor:'rgba(255,255,255,.9)',marginTop:15,overflow:'hidden'},fill:{height:'100%',backgroundColor:C.blue,borderRadius:5},progressFoot:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginTop:11},progressTip:{color:'#5D7297',fontSize:10,fontWeight:'700'},
  section:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:12},sectionTitle:{fontSize:18,fontWeight:'900',color:C.text,letterSpacing:-.3},link:{fontSize:12,color:C.blue,fontWeight:'800'},titleRow:{flexDirection:'row',alignItems:'center',gap:7},count:{minWidth:22,height:22,borderRadius:11,textAlign:'center',lineHeight:22,backgroundColor:C.sky,color:C.blue,fontSize:11,fontWeight:'900'},newTask:{backgroundColor:C.sky,borderRadius:11,paddingHorizontal:11,paddingVertical:7},newTaskText:{fontSize:11,color:C.blue,fontWeight:'900'},
  petStrip:{gap:9,paddingBottom:12},petChip:{height:55,minWidth:92,borderRadius:19,borderWidth:1,borderColor:C.line,backgroundColor:'#FFF',padding:8,flexDirection:'row',alignItems:'center',gap:7},petChipOn:{backgroundColor:'#EEF5FF',borderColor:'#91AFF1'},petAvatar:{width:36,height:36,borderRadius:14,alignItems:'center',justifyContent:'center'},petEmoji:{fontSize:22},petName:{fontSize:12,color:'#5A6578',fontWeight:'700'},petNameOn:{color:C.blue,fontWeight:'900'},addChip:{width:60,height:55,borderRadius:19,borderWidth:1,borderStyle:'dashed',borderColor:'#C7D1E3',alignItems:'center',justifyContent:'center'},addPlus:{fontSize:19,color:C.blue,fontWeight:'700'},addTiny:{fontSize:9,color:C.muted},
  moodCard:{backgroundColor:'#FFF1EE',borderWidth:1,borderColor:'#F5DCD7',borderRadius:20,padding:13,marginBottom:22,flexDirection:'row',alignItems:'center'},moodCopy:{flex:1,paddingRight:6},moodTitle:{fontSize:12,color:C.text,fontWeight:'900'},moodSub:{fontSize:8.5,color:'#9A7772',marginTop:4},moods:{flexDirection:'row',gap:5},moodButton:{width:42,height:46,borderRadius:13,alignItems:'center',justifyContent:'center'},moodButtonOn:{backgroundColor:'#FFF',borderWidth:1,borderColor:'#F1C3BB',...shadow},moodEmoji:{fontSize:18},moodLabel:{fontSize:7.5,color:'#A48883',marginTop:2,fontWeight:'700'},moodLabelOn:{color:'#D76C62',fontWeight:'900'},
  list:{gap:10},task:{minHeight:103,borderRadius:22,backgroundColor:'#FFF',borderWidth:1,borderColor:'#F0EAE3',padding:11,flexDirection:'row',alignItems:'center',...shadow},criticalTask:{borderLeftWidth:3,borderLeftColor:'#F08079'},taskIcon:{width:49,height:49,borderRadius:18,alignItems:'center',justifyContent:'center',marginRight:10},taskEmoji:{fontSize:25},taskBody:{flex:1,minWidth:0},taskTitle:{fontSize:14,color:C.text,fontWeight:'900',flexShrink:1},doneTitle:{color:'#848C99'},critical:{fontSize:8.5,color:'#E65F5C',backgroundColor:'#FFF0EF',paddingHorizontal:6,paddingVertical:3,borderRadius:8,fontWeight:'900'},taskMeta:{fontSize:9.5,color:C.muted,marginTop:5},owner:{fontSize:9.5,color:C.amber,fontWeight:'700',marginTop:7},ownerDone:{color:C.green},taskButton:{minWidth:56,height:32,borderRadius:12,alignItems:'center',justifyContent:'center',paddingHorizontal:8,marginLeft:6},doneBtn:{backgroundColor:C.greenBg},primaryBtn:{backgroundColor:C.blue},lightBtn:{backgroundColor:C.sky},taskButtonText:{fontSize:10,fontWeight:'900'},doneBtnText:{color:C.green},primaryBtnText:{color:'#FFF'},lightBtnText:{color:C.blue},demo:{textAlign:'center',fontSize:9,color:'#A1A9B6',marginTop:19},
  pageHead:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginBottom:20},pageTitle:{fontSize:26,fontWeight:'900',color:C.text,letterSpacing:-.7},month:{fontSize:10.5,fontWeight:'800',color:C.navy,backgroundColor:'#FFF',borderWidth:1,borderColor:C.line,borderRadius:11,paddingHorizontal:10,paddingVertical:9},calendar:{backgroundColor:'#FFF',borderRadius:22,padding:13,borderWidth:1,borderColor:C.line,...shadow},week:{flexDirection:'row'},weekText:{flex:1,textAlign:'center',fontSize:10,color:'#99A4B5',fontWeight:'700',marginBottom:5},day:{height:46,flex:1,borderRadius:14,alignItems:'center',justifyContent:'center'},dayOn:{backgroundColor:C.blue},dayText:{fontSize:12,color:C.text,fontWeight:'700'},dayOther:{color:'#C8CDD5'},dayTextOn:{color:'#FFF',fontWeight:'900'},dayDot:{width:4,height:4,borderRadius:2,backgroundColor:C.blue,marginTop:4},dayDotOn:{backgroundColor:'#FFF'},stats:{flexDirection:'row',backgroundColor:'#FFF',borderRadius:17,borderWidth:1,borderColor:C.line,marginTop:12,marginBottom:23,paddingVertical:14},stat:{flex:1,alignItems:'center'},divider:{width:1,backgroundColor:C.line},statBlue:{fontSize:16,fontWeight:'900',color:C.blue},statGreen:{fontSize:16,fontWeight:'900',color:C.green},statGold:{fontSize:16,fontWeight:'900',color:C.amber},statLabel:{fontSize:8.5,color:C.muted,marginTop:4},agenda:{flexDirection:'row',alignItems:'flex-start',minHeight:72},agendaTime:{width:48,fontSize:11,color:C.text,fontWeight:'800',marginTop:17},agendaDot:{width:8,height:8,borderRadius:4,marginTop:20,marginRight:9},agendaCard:{flex:1,backgroundColor:'#FFF',borderWidth:1,borderColor:C.line,borderRadius:14,padding:12,marginBottom:8},agendaTitle:{fontSize:12,color:C.text,fontWeight:'800'},
  aiHero:{height:178,borderRadius:25,backgroundColor:'#ECE7FF',alignItems:'center',justifyContent:'center',overflow:'hidden',marginBottom:13,borderWidth:1,borderColor:'#DED5FF',...shadow},aiOrb:{position:'absolute',width:140,height:140,borderRadius:70,backgroundColor:'rgba(255,255,255,.62)',right:-35,bottom:-60},aiLogo:{width:47,height:47,borderRadius:17,backgroundColor:'#FFF',alignItems:'center',justifyContent:'center',transform:[{rotate:'-3deg'}]},aiLogoText:{fontSize:27,color:C.purple,fontWeight:'900'},aiTitle:{fontSize:23,color:C.navy,fontWeight:'900',marginTop:8},aiSub:{fontSize:11,color:'#6E668E',marginTop:4},aiQuota:{fontSize:8.5,color:C.purple,fontWeight:'800',backgroundColor:'rgba(255,255,255,.78)',borderRadius:10,paddingHorizontal:9,paddingVertical:5,marginTop:11},composer:{backgroundColor:'#FFF',borderRadius:21,borderWidth:1,borderColor:'#E9E1DC',padding:12,marginBottom:19,...shadow},aiInput:{minHeight:72,maxHeight:120,fontSize:12.5,lineHeight:19,color:C.text,textAlignVertical:'top'},composerFoot:{borderTopWidth:1,borderTopColor:'#F1EDE8',paddingTop:10,flexDirection:'row',alignItems:'center',justifyContent:'space-between'},scan:{fontSize:10,color:C.muted,fontWeight:'700'},send:{backgroundColor:C.blue,borderRadius:13,paddingHorizontal:13,paddingVertical:9},disabled:{opacity:.4},sendText:{fontSize:10,color:'#FFF',fontWeight:'900'},
  parsed:{backgroundColor:'#FFF',borderRadius:19,borderWidth:1,borderColor:'#DDE5F4',padding:15,marginBottom:21,...shadow},parsedHead:{flexDirection:'row',alignItems:'center',gap:9,marginBottom:13},ok:{width:33,height:33,borderRadius:11,backgroundColor:C.greenBg,alignItems:'center',justifyContent:'center'},okText:{color:C.green,fontWeight:'900'},parsedTitle:{fontSize:13,color:C.text,fontWeight:'900'},tiny:{fontSize:9,color:C.muted,marginTop:3},aiBadge:{fontSize:9,color:C.purple,backgroundColor:'#EFEAFF',borderRadius:7,paddingHorizontal:7,paddingVertical:5,fontWeight:'900'},grid:{flexDirection:'row',flexWrap:'wrap',gap:7},field:{width:'48%',backgroundColor:'#F7F9FC',borderRadius:11,padding:9},fieldValue:{fontSize:10.5,color:C.text,fontWeight:'800',marginTop:4},medicine:{backgroundColor:'#F7F9FC',borderRadius:11,padding:10,marginTop:8},medicineText:{fontSize:11,color:C.text,fontWeight:'800',marginTop:4},warning:{fontSize:8.5,color:'#986312',lineHeight:14,backgroundColor:C.amberBg,borderRadius:9,padding:9,marginTop:9},confirm:{backgroundColor:C.blue,borderRadius:12,alignItems:'center',paddingVertical:11,marginTop:10},confirmText:{fontSize:11,color:'#FFF',fontWeight:'900'},
  prompt:{height:62,backgroundColor:'#FFF',borderRadius:15,borderWidth:1,borderColor:C.line,flexDirection:'row',alignItems:'center',padding:10,marginBottom:8},promptIcon:{width:38,height:38,borderRadius:12,backgroundColor:C.sky,alignItems:'center',justifyContent:'center',marginRight:9},promptTitle:{fontSize:11.5,color:C.text,fontWeight:'900'},chevron:{fontSize:20,color:'#A5AEBC',marginLeft:6},report:{backgroundColor:'#EDF1FF',borderWidth:1,borderColor:'#DBE2FF',borderRadius:17,padding:13,flexDirection:'row',alignItems:'center',marginTop:9},reportEmoji:{fontSize:23,backgroundColor:'#FFF',padding:9,borderRadius:12,marginRight:10},reportKicker:{fontSize:8,color:C.purple,fontWeight:'900'},reportTitle:{fontSize:11.5,color:C.navy,fontWeight:'800',marginTop:4},reportDetail:{backgroundColor:'#FFF',borderRadius:14,padding:13,marginHorizontal:3},reportLine:{fontSize:9.5,color:'#59657A',lineHeight:17},disclaimer:{textAlign:'center',fontSize:8.5,color:'#98A2B1',marginTop:16},
  settings:{fontSize:17,backgroundColor:'#FFF',borderWidth:1,borderColor:C.line,borderRadius:12,padding:9},plan:{backgroundColor:'#192F68',borderRadius:22,padding:18,marginBottom:23,overflow:'hidden',...shadow},planOrb:{position:'absolute',width:110,height:110,borderRadius:55,backgroundColor:'rgba(116,93,219,.3)',right:-20,top:-50},planHead:{flexDirection:'row',alignItems:'center',justifyContent:'space-between'},planKicker:{fontSize:8.5,color:'#AFC4FF',fontWeight:'900',letterSpacing:.7},planTitle:{fontSize:19,color:'#FFF',fontWeight:'900',marginTop:5},planPaw:{fontSize:34},planText:{fontSize:9.5,color:'#CAD7F8',marginTop:8},planCta:{alignSelf:'flex-start',fontSize:9.5,color:C.navy,fontWeight:'900',backgroundColor:'#FFF',borderRadius:10,paddingHorizontal:11,paddingVertical:8,marginTop:14},profile:{height:70,backgroundColor:'#FFF',borderRadius:16,borderWidth:1,borderColor:C.line,padding:10,flexDirection:'row',alignItems:'center'},profileAvatar:{width:47,height:47,borderRadius:15,alignItems:'center',justifyContent:'center',marginRight:10},profileEmoji:{fontSize:27},profileName:{fontSize:12.5,color:C.text,fontWeight:'900'},health:{fontSize:8,color:C.green,fontWeight:'800',backgroundColor:C.greenBg,borderRadius:7,paddingHorizontal:6,paddingVertical:5},addPetRow:{height:65,borderRadius:16,borderWidth:1,borderStyle:'dashed',borderColor:'#C8D2E3',padding:9,flexDirection:'row',alignItems:'center'},addPetIcon:{width:43,height:43,borderRadius:14,backgroundColor:C.sky,alignItems:'center',justifyContent:'center',marginRight:10},familyCard:{backgroundColor:'#FFF',borderRadius:17,borderWidth:1,borderColor:C.line,paddingHorizontal:12},member:{height:64,flexDirection:'row',alignItems:'center'},memberLine:{borderBottomWidth:1,borderBottomColor:'#EFF2F6'},memberEmoji:{fontSize:21,backgroundColor:'#F1F3F7',borderRadius:12,padding:8,marginRight:9},ownerBadge:{fontSize:8,color:'#B47A13',fontWeight:'800',backgroundColor:C.amberBg,borderRadius:6,padding:5,marginRight:8},online:{width:8,height:8,borderRadius:4,backgroundColor:C.green},invite:{backgroundColor:C.sky,borderWidth:1,borderColor:'#D8E2F2',borderRadius:16,padding:12,marginTop:11,flexDirection:'row',alignItems:'center'},inviteEmoji:{fontSize:22,backgroundColor:'#FFF',borderRadius:12,padding:9,marginRight:10},code:{fontSize:14,color:C.navy,fontWeight:'900',letterSpacing:2,marginTop:3},copy:{fontSize:9.5,color:'#FFF',backgroundColor:C.blue,borderRadius:9,paddingHorizontal:11,paddingVertical:8,fontWeight:'900'},
  nav:{position:'absolute',left:0,right:0,bottom:0,height:78,paddingTop:7,paddingBottom:8,backgroundColor:'#FFFDF9',borderTopWidth:1,borderTopColor:'#EEE7DE',flexDirection:'row',...shadow},navItem:{flex:1,alignItems:'center',justifyContent:'center'},navIcon:{fontSize:23,color:'#A49F9A',fontWeight:'700',height:27},navIconOn:{color:C.blue},navAi:{color:C.purple},navLabel:{fontSize:9,color:'#9A948F',fontWeight:'600'},navLabelOn:{color:C.blue,fontWeight:'900'},navDot:{width:4,height:4,borderRadius:2,backgroundColor:'#F29A91',marginTop:3},toast:{position:'absolute',left:24,right:24,bottom:88,minHeight:44,borderRadius:15,backgroundColor:'#263451',alignItems:'center',justifyContent:'center',paddingHorizontal:12,zIndex:5,...shadow},toastText:{fontSize:10.5,color:'#FFF',fontWeight:'800'},
  backdrop:{flex:1,backgroundColor:'rgba(10,19,36,.52)',justifyContent:'flex-end',alignItems:'center'},sheet:{width:'100%',maxWidth:520,backgroundColor:'#FFF',borderTopLeftRadius:29,borderTopRightRadius:29,paddingHorizontal:21,paddingTop:13,paddingBottom:22,alignItems:'center'},handle:{width:40,height:4,borderRadius:2,backgroundColor:'#D9DEE7',alignSelf:'center',marginBottom:10},close:{position:'absolute',right:17,top:16,width:31,height:31,borderRadius:16,backgroundColor:'#F1F3F7',alignItems:'center',justifyContent:'center',zIndex:2},closeText:{fontSize:20,color:C.muted},payIcon:{width:58,height:58,borderRadius:20,backgroundColor:C.sky,alignItems:'center',justifyContent:'center',marginTop:4},payPaw:{fontSize:32},payKicker:{fontSize:9,color:C.blue,fontWeight:'900',letterSpacing:1,marginTop:11},payTitle:{fontSize:22,color:C.text,fontWeight:'900',marginTop:5},benefits:{width:'100%',gap:7,marginTop:16},benefit:{minHeight:50,backgroundColor:'#F8F9FC',borderRadius:13,paddingHorizontal:10,flexDirection:'row',alignItems:'center'},benefitEmoji:{fontSize:18,backgroundColor:'#FFF',borderRadius:10,padding:7,marginRight:9},benefitTitle:{fontSize:10.5,color:C.text,fontWeight:'900'},check:{fontSize:14,color:C.green,fontWeight:'900'},price:{width:'100%',backgroundColor:C.sky,borderWidth:2,borderColor:C.blue,borderRadius:14,padding:11,marginTop:11,flexDirection:'row',alignItems:'center',justifyContent:'space-between'},save:{fontSize:8.5,color:C.blue,marginTop:3},priceValue:{fontSize:20,color:C.navy,fontWeight:'900'},priceSmall:{fontSize:9,color:C.muted},trial:{width:'100%',backgroundColor:C.blue,borderRadius:14,alignItems:'center',paddingVertical:13,marginTop:11},trialText:{fontSize:12,color:'#FFF',fontWeight:'900'},fine:{fontSize:7.8,color:'#969FAE',marginTop:8},
  formSheet:{width:'100%',maxWidth:520,backgroundColor:'#FFF',borderTopLeftRadius:28,borderTopRightRadius:28,paddingHorizontal:20,paddingTop:13,paddingBottom:21},formHead:{flexDirection:'row',alignItems:'flex-start',justifyContent:'space-between',marginBottom:17},formTitle:{fontSize:21,color:C.text,fontWeight:'900'},useAi:{backgroundColor:'#F0ECFF',borderRadius:10,paddingHorizontal:9,paddingVertical:8},useAiText:{fontSize:9.5,color:C.purple,fontWeight:'900'},newPet:{width:70,height:70,borderRadius:23,backgroundColor:'#F2EAFF',alignSelf:'center',alignItems:'center',justifyContent:'center',marginBottom:17},newPetEmoji:{fontSize:40},inputLabel:{fontSize:9.5,color:'#59657A',fontWeight:'900',marginBottom:7},input:{height:48,borderRadius:13,borderWidth:1,borderColor:'#DCE2EB',backgroundColor:'#FAFBFD',paddingHorizontal:12,fontSize:12.5,color:C.text,marginBottom:15},petOptions:{flexDirection:'row',gap:8,marginBottom:17},petOption:{height:45,minWidth:82,borderRadius:12,borderWidth:1,borderColor:C.line,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:5},petOptionOn:{backgroundColor:C.sky,borderColor:C.blue},petOptionText:{fontSize:10,color:C.muted,fontWeight:'700'},petOptionTextOn:{color:C.blue,fontWeight:'900'},formButton:{backgroundColor:C.blue,borderRadius:13,alignItems:'center',paddingVertical:13},formButtonText:{fontSize:11.5,color:'#FFF',fontWeight:'900'},cancel:{fontSize:10.5,color:C.muted,fontWeight:'700',textAlign:'center',paddingTop:13},
  doingTask:{borderColor:'#BFCDF4',backgroundColor:'#FBFCFF'},ownerDoing:{color:C.blue},
  quickStrip:{gap:9,paddingBottom:20},quickItem:{width:88,height:91,borderRadius:18,backgroundColor:'#FFF',borderWidth:1,borderColor:C.line,alignItems:'center',justifyContent:'center'},quickIcon:{width:38,height:38,borderRadius:13,alignItems:'center',justifyContent:'center'},quickEmoji:{fontSize:20},quickLabel:{fontSize:10.5,color:C.text,fontWeight:'900',marginTop:6},quickHint:{fontSize:7.5,color:C.blue,marginTop:2,fontWeight:'700'},
  storyCard:{backgroundColor:'#FFF0F3',borderWidth:1,borderColor:'#F4D7DE',borderRadius:20,padding:15,marginBottom:22},storyTop:{flexDirection:'row',alignItems:'center',justifyContent:'space-between'},storyKicker:{fontSize:9,color:'#C45F78',fontWeight:'900',letterSpacing:.4},storyAction:{fontSize:9.5,color:'#FFF',fontWeight:'900',backgroundColor:'#E7758D',borderRadius:9,paddingHorizontal:9,paddingVertical:6},storyTitle:{fontSize:13,color:C.navy,fontWeight:'900',lineHeight:19,marginTop:8},storyBody:{fontSize:10,color:'#775F66',lineHeight:17,marginTop:7},storyShare:{alignSelf:'flex-start',backgroundColor:'#FFF',borderRadius:9,paddingHorizontal:9,paddingVertical:7,marginTop:10},storyShareText:{fontSize:9,color:'#C45F78',fontWeight:'900'},
  handoffCard:{backgroundColor:'#FFF',borderRadius:18,borderWidth:1,borderColor:C.line,paddingHorizontal:12,marginBottom:22},logRow:{minHeight:62,flexDirection:'row',alignItems:'center'},logLine:{borderBottomWidth:1,borderBottomColor:'#EFF2F6'},logIcon:{width:37,height:37,borderRadius:12,alignItems:'center',justifyContent:'center',marginRight:9},logBody:{flex:1,minWidth:0},logTitle:{fontSize:10.5,color:C.text,fontWeight:'900'},syncDot:{width:7,height:7,borderRadius:4,backgroundColor:C.green,marginLeft:7},
  visitPackMini:{backgroundColor:C.sky,borderRadius:11,paddingHorizontal:12,paddingVertical:9},visitPackMiniText:{fontSize:10,color:C.blue,fontWeight:'900'},healthPets:{gap:9,paddingBottom:14},healthPet:{height:44,borderRadius:15,backgroundColor:'#FFF',borderWidth:1,borderColor:C.line,paddingHorizontal:11,flexDirection:'row',alignItems:'center',gap:6},healthPetOn:{backgroundColor:'#EEF5FF',borderColor:'#91AFF1'},healthPetEmoji:{fontSize:19},healthPetName:{fontSize:10.5,color:C.muted,fontWeight:'700'},healthPetNameOn:{color:C.blue,fontWeight:'900'},
  healthSummary:{backgroundColor:'#18366E',borderRadius:22,padding:17,marginBottom:12,overflow:'hidden'},healthSummaryHead:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},healthKicker:{fontSize:9.5,color:'#AFC5EE',fontWeight:'800'},healthScore:{fontSize:18,color:'#FFF',fontWeight:'900',marginTop:5},healthScoreValue:{fontSize:11,color:'#B9F0D4'},healthHeart:{width:46,height:46,borderRadius:16,backgroundColor:'rgba(255,255,255,.13)',alignItems:'center',justifyContent:'center'},healthHeartEmoji:{fontSize:23,color:'#FF9FA6'},healthMetrics:{height:62,backgroundColor:'rgba(255,255,255,.1)',borderRadius:14,flexDirection:'row',marginTop:14,paddingVertical:10},healthMetric:{flex:1,alignItems:'center'},metricValue:{fontSize:14,color:'#FFF',fontWeight:'900'},metricUnit:{fontSize:8,color:'#B9C8E6'},
  baselineAlert:{backgroundColor:'#FFF5E7',borderWidth:1,borderColor:'#F2DDB9',borderRadius:18,padding:13,flexDirection:'row',marginBottom:22},alertIcon:{width:40,height:40,borderRadius:13,backgroundColor:'#FFF',alignItems:'center',justifyContent:'center',marginRight:10},alertEmoji:{fontSize:21},alertBody:{flex:1},alertTitle:{fontSize:11.5,color:'#8B5B12',fontWeight:'900'},watchBadge:{fontSize:7.5,color:'#A4670E',backgroundColor:'#FFE5B8',borderRadius:7,paddingHorizontal:6,paddingVertical:4,fontWeight:'900'},alertText:{fontSize:9.5,color:'#866E4D',lineHeight:15,marginTop:6},alertFine:{fontSize:7.8,color:'#AA9272',marginTop:5},
  timeline:{backgroundColor:'#FFF',borderRadius:18,borderWidth:1,borderColor:C.line,padding:13},timelineRow:{minHeight:79,flexDirection:'row'},timelineRail:{width:44,alignItems:'center'},timelineIcon:{width:36,height:36,borderRadius:12,alignItems:'center',justifyContent:'center',zIndex:2},timelineLine:{position:'absolute',top:36,bottom:-1,width:2,backgroundColor:'#E8ECF2'},timelineContent:{flex:1,paddingLeft:5,paddingBottom:15},timelineDate:{fontSize:8.5,color:C.blue,fontWeight:'800'},timelineTitle:{fontSize:11.5,color:C.text,fontWeight:'900',marginTop:4},timelineDetail:{fontSize:9,color:C.muted,marginTop:5,lineHeight:14},addHealth:{borderWidth:1,borderStyle:'dashed',borderColor:'#AFC2E5',borderRadius:14,alignItems:'center',paddingVertical:11,marginTop:9},addHealthText:{fontSize:10,color:C.blue,fontWeight:'900'},visitPack:{backgroundColor:'#EDF1FF',borderWidth:1,borderColor:'#DBE2FF',borderRadius:17,padding:13,flexDirection:'row',alignItems:'center',marginTop:18},visitPackIcon:{width:44,height:44,borderRadius:14,backgroundColor:'#FFF',alignItems:'center',justifyContent:'center',marginRight:10},visitPackEmoji:{fontSize:22},visitPackTitle:{fontSize:11.5,color:C.navy,fontWeight:'900'},
  scanPreview:{backgroundColor:'#F7F9FC',borderRadius:13,padding:10,marginBottom:10,flexDirection:'row',alignItems:'center'},scanPaper:{width:62,height:74,borderRadius:8,backgroundColor:'#FFF',borderWidth:1,borderColor:'#DCE3ED',alignItems:'center',justifyContent:'center',marginRight:10},scanPaperEmoji:{fontSize:24},scanPaperText:{fontSize:7,color:C.muted,marginTop:5},scanFound:{fontSize:11,color:C.green,fontWeight:'900'},
  featureSection:{marginTop:23},sitterCard:{backgroundColor:'#FFF',borderWidth:1,borderColor:C.line,borderRadius:18,padding:13,flexDirection:'row',alignItems:'center',marginBottom:23},sitterCardOn:{backgroundColor:'#EDFAF4',borderColor:'#BCE8D1'},sitterIcon:{width:45,height:45,borderRadius:15,backgroundColor:C.sky,alignItems:'center',justifyContent:'center',marginRight:10},sitterIconOn:{backgroundColor:'#FFF'},sitterEmoji:{fontSize:23},sitterTitle:{fontSize:12,color:C.text,fontWeight:'900'},plusBadge:{fontSize:7.5,color:C.purple,backgroundColor:'#F0ECFF',borderRadius:6,paddingHorizontal:5,paddingVertical:3,fontWeight:'900'},sitterCode:{fontSize:9,color:C.green,fontWeight:'900',marginTop:6,letterSpacing:.5},toggle:{width:38,height:22,borderRadius:11,backgroundColor:'#D8DDE6',padding:3,marginLeft:8},toggleOn:{backgroundColor:C.green},toggleKnob:{width:16,height:16,borderRadius:8,backgroundColor:'#FFF'},toggleKnobOn:{alignSelf:'flex-end'},
  inventoryCard:{backgroundColor:'#FFF',borderWidth:1,borderColor:C.line,borderRadius:17,paddingHorizontal:12},inventoryRow:{height:59,flexDirection:'row',alignItems:'center'},inventoryEmoji:{width:36,height:36,borderRadius:12,backgroundColor:'#F6F7FA',alignItems:'center',justifyContent:'center',marginRight:9},inventoryTop:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},inventoryTitle:{fontSize:10.5,color:C.text,fontWeight:'900'},inventoryValue:{fontSize:8.5,color:C.muted},inventoryTrack:{height:4,borderRadius:2,backgroundColor:'#EDF0F4',overflow:'hidden',marginTop:6},inventoryFill:{height:'100%',borderRadius:2},stockButton:{borderWidth:1,borderStyle:'dashed',borderColor:'#AFC2E5',borderRadius:12,alignItems:'center',paddingVertical:9,marginTop:8},stockButtonText:{fontSize:9.5,color:C.blue,fontWeight:'900'},
  expenseCard:{backgroundColor:'#FFF',borderWidth:1,borderColor:C.line,borderRadius:17,padding:12,flexDirection:'row',alignItems:'center'},expenseIcon:{width:43,height:43,borderRadius:14,backgroundColor:'#FFF3DE',alignItems:'center',justifyContent:'center',marginRight:10},expenseEmoji:{fontSize:21},expenseAdd:{fontSize:9.5,color:C.blue,fontWeight:'900',backgroundColor:C.sky,borderRadius:9,paddingHorizontal:9,paddingVertical:7},deviceCard:{backgroundColor:'#FFF',borderWidth:1,borderColor:C.line,borderRadius:17,paddingHorizontal:12},deviceRow:{height:61,flexDirection:'row',alignItems:'center'},deviceIcon:{width:40,height:40,borderRadius:13,backgroundColor:C.sky,alignItems:'center',justifyContent:'center',marginRight:9},deviceEmoji:{fontSize:20},deviceOnline:{width:8,height:8,borderRadius:4,backgroundColor:C.green},deviceLine:{height:1,backgroundColor:'#EFF2F6'},syncButton:{backgroundColor:C.sky,borderRadius:11,alignItems:'center',paddingVertical:10,marginBottom:11},syncButtonText:{fontSize:9.5,color:C.blue,fontWeight:'900'},
});
