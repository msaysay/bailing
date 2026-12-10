// 全组件演示片。每个 <Scene> 就是一种镜头的标准用法，可直接复制到你的成片里改数据。
import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {
  BarChart, BigNumber, BrushInset, Confetti, CurveLabel, DrawnArrow, GlassCard, LightBg, MangaBurst, Mascot, MemeInsert, NewsCollage, StepCards, TvInsert, WatermarkText, YieldCurve, Board3D, Broll, ChapterTag, ChartCard, Chip, ColorBars, Connector, CountryCard, CountryTitle, FlipTile, FloatCard,
  FlowCard, HeadlineTranslate, Host, Interstitial, KeywordCard, LineChart, NameTag, NodeLabel, PipCircle, PipRect, QuizLowerThird, QuoteCard,
  QuoteLines, RatioCard, SeriesTitle, SmokeRing, Stamp, StatCard, Subtitle, TextBehindHost, Tile, WrongChip, color, useFontsReady,
} from '../lib';
import type {Cue} from '../lib';

const walk = (n: number, seed: number, start: number, drift: number, vol: number) => {
  let s = seed, v = start; const out: number[] = [];
  for (let i = 0; i < n; i++) { s = (s * 16807) % 2147483647; v += drift + ((s / 2147483647) - 0.5) * vol; out.push(v); }
  return out;
};
const fr = walk(160, 7, 1.2, 0.022, 0.22), de = walk(160, 11, 0.6, 0.014, 0.18), it = walk(160, 23, 2.4, 0.012, 0.26), gr = walk(160, 31, 2.6, 0.008, 0.24);

// [起始帧, 时长, 字幕]
const scenes: [string, number, string[]][] = [
  ['host', 90, ['最近几个月', '很多国家同时滑入债务陷阱']],
  ['chart', 210, ['长期国债收益率', '纷纷达到最高点', '法国甚至比意大利还高', '我们放大看这一段']],
  ['number', 90, ['国债总额已经突破了', '惊人的40万亿美元']],
  ['keyword', 50, ['就是通货膨胀']],
  ['flow', 200, ['伊朗打仗', '霍尔木兹海峡被封', '导致原油价格上涨', '物价上涨', '各国央行就得加息']],
  ['behind', 45, ['这不合理呀']],
  ['inter', 60, ['此乃奇怪点一']],
  ['light1', 200, ['其实利率不是一个数字', '而是一条曲线', '1个月的利率', '30年的利率', '都是不一样的']],
  ['light2', 120, ['市场卖国债', '长期利率就上涨', '政府借债成本就越高']],
  ['light3', 110, ['各国的长期国债', '被市场大量抛售']],
  ['country', 75, ['咱先来说法国']],
  ['stat', 130, ['政府开支占GDP的百分之多少', '57%啊', '债务接近120%']],
  ['collage', 120, ['退休年龄往后推两年', '再削减100亿欧元']],
  ['cards', 170, ['就是议会的割裂', '日本是开流节源', '美国呢']],
  ['quiz', 120, ['美国最大的外国债主是谁', '不是中国', '也不是日本']],
  ['compare', 150, ['央行没那么在乎收益率', '但对冲基金就不一样了']],
  ['ratio', 130, ['一年收入5.4万亿', '就要花至少1.14万亿', '超过20%的收入']],
  ['manga', 50, ['']],
  ['area', 170, ['这个是黄金的占比', '这个是美债的占比', '持续美元化的过程', '现在反过来了']],
  ['bar', 90, ['日本央行', '减少购买量']],
  ['headline', 120, ['英国计划削减福利', '这也不让']],
  ['tv', 80, ['当时英国有个小报', '还搞了个直播']],
  ['meme', 50, ['']],
  ['quote', 130, ['', '']],
  ['literary', 130, ['你是怎么破产的', '分两步', '然后突然一下']],
  ['timeline', 170, ['需求萎靡', '供给还好', '央行拼命刺激', '降息', '量化宽松']],
  ['bars', 15, ['']],
  ['title', 105, ['']],
];
export const showcaseDuration = scenes.reduce((a, s) => a + s[1], 0);

const Scene: React.FC<{id: string; children: React.ReactNode}> = ({id, children}) => {
  let from = 0;
  for (const s of scenes) { if (s[0] === id) break; from += s[1]; }
  const sc = scenes.find((s) => s[0] === id)!;
  const cues: Cue[] = sc[2].map((t, i) => ({start: (i * sc[1]) / sc[2].length / 30, end: ((i + 1) * sc[1]) / sc[2].length / 30, text: t}));
  return (
    <Sequence from={from} durationInFrames={sc[1]} name={id}>
      {children}
      {!['quote', 'meme', 'manga'].includes(id) && <Subtitle cues={cues.filter((c) => c.text)} />}
    </Sequence>
  );
};

export const Showcase: React.FC = () => {
  useFontsReady();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Scene id="host">
        <Host />
        <Sequence from={30}><ChapterTag title="直接原因" en="Direct Cause" /></Sequence>
        <Sequence from={50}><FloatCard title={'前两年\n通胀更猛啊'} tag="奇怪点一" x={130} y={170} /></Sequence>
        <Sequence from={58}><FloatCard title={'长期\nvs 短期'} tag="奇怪点二" x={1460} y={170} bg={color.navy} /></Sequence>
      </Scene>

      <Scene id="chart">
        <Broll dim={0.6} />
        <ChartCard title="各国长期国债收益率" en="Long-term Government Bond Yields" tilt={{y: 3, z: -1}}>
          <LineChart
            series={[{name: '法国', data: fr, color: '#c2185b', at: 8}, {name: '德国', data: de, color: '#e8a23a', at: 40}, {name: '意大利', data: it, color: '#4caf50', at: 80}, {name: '希腊', data: gr, color: '#3b6fd8', at: 95}]}
            yMin={0} yMax={7} yTicks={7} focus={{name: '法国', at: 120}} window={{from: 0.78, to: 0.97, at: 160}}
          />
        </ChartCard>
        <PipCircle corner="bl" />
      </Scene>

      <Scene id="number"><BigNumber title="美国国债总额" en="U.S. National Debt" from={20453290395319} to={40000000000000} landAt={56} /></Scene>

      <Scene id="keyword"><KeywordCard title="通货膨胀" en="Inflation" /><ChapterTag title="直接原因" en="Direct Cause" sfx={false} /></Scene>

      <Scene id="flow">
        <Board3D width={1700} height={1900} tiltX={0} bg="#1d3a3f" cam={[{at: 0, x: 850, y: 380}, {at: 80, x: 850, y: 640, dur: 11}, {at: 150, x: 850, y: 900, dur: 11}]} whipSfx={false}>
          <div style={{position: 'absolute', inset: 40, border: '4px solid #c99a9a', borderRadius: 18, background: 'linear-gradient(160deg,#2c5057,#4a2a5c)'}} />
          <FlowCard x={680} y={120} title="伊朗打仗" en="War in Iran" at={4} />
          <Connector from={[760, 290]} to={[640, 400]} at={34} />
          <FlowCard x={300} y={420} title={'霍尔木兹\n海峡被封'} en="Strait of Hormuz Blocked" at={40} h={190} />
          <Connector from={[670, 510]} to={[840, 510]} at={74} />
          <FlowCard x={870} y={440} title="油价上涨" en="Oil Prices Rise" at={80} />
          <Connector from={[1040, 610]} to={[1040, 740]} at={114} />
          <FlowCard x={870} y={760} title="物价上涨" en="Consumer Prices Rise" at={120} />
          <Connector from={[850, 840]} to={[680, 840]} at={154} />
          <FlowCard x={320} y={770} title="央行加息" en="Central Banks Raise Rates" at={160} accent="#a8324a" />
        </Board3D>
        <ChapterTag title="直接原因" en="Direct Cause" sfx={false} />
      </Scene>

      <Scene id="behind"><Host /><TextBehindHost left="这不" right="合理" /><ChapterTag title="疑点" en="Doubts" skin="wine" sfx={false} /></Scene>
      <Scene id="inter">
        <Interstitial title="奇怪点一" chip="前两年通胀更猛啊" />
      </Scene>

      <Scene id="light1">
        <LightBg>
          <GlassCard title="利率曲线" en="Yield Curve" tilt={-2}>
            <YieldCurve points={[{label: '1天', value: 3.55}, {label: '1个月', value: 3.62}, {label: '1年', value: 3.8}, {label: '2年', value: 3.95}, {label: '5年', value: 4.2}, {label: '10年', value: 4.5}, {label: '30年', value: 4.8}]} build={30} focus={[{i: 1, at: 84, to: 118}, {i: 6, at: 122, to: 158}]} jitter={[162, 200]} />
            <CurveLabel x={250} y={300} title="央行" en="Central Bank" at={70} />
          </GlassCard>
          <Mascot x={60} y={640} mood="point" at={6} hair="#5b3a2a" body="#f0e6d2" />
          <Mascot x={1560} y={660} mood="idle" at={10} body="#8a5cc7" hair="#6a3fa0" flip />
        </LightBg>
        <PipCircle />
      </Scene>

      <Scene id="light2">
        <LightBg>
          <StepCards steps={[{title: '市场卖国债', en: 'Bond Sell-off', at: 4}, {title: '长期利率上涨', en: 'Long-term Rates Rise', at: 44}, {title: '政府借债成本上升', en: 'Borrowing Costs Rise', at: 84, accent: '#e08a3a'}]} />
        </LightBg>
        <PipCircle />
      </Scene>

      <Scene id="light3">
        <LightBg>
          <GlassCard title="利率曲线" en="Yield Curve">
            <YieldCurve points={[{label: '1天', value: 3.55}, {label: '1个月', value: 3.62}, {label: '1年', value: 3.8}, {label: '2年', value: 3.95}, {label: '5年', value: 4.2}, {label: '10年', value: 4.5}, {label: '30年', value: 4.8}]} raised={[3.55, 3.62, 3.94, 4.28, 4.78, 5.1, 5.42]} riseAt={24} />
            <CurveLabel x={330} y={170} title="抛售国债" en="Bond Sell-off" colorHex="#8a7cf0" at={12} />
          </GlassCard>
          <Sequence from={60}><Mascot x={520} y={560} mood="cheer" hair="#5b3a2a" body="#f0e6d2" /><Mascot x={800} y={580} mood="cheer" body="#8a5cc7" hair="#6a3fa0" /><Mascot x={1080} y={580} mood="cheer" body="#e08a3a" hair="#b5622a" /></Sequence>
          <Confetti at={60} />
        </LightBg>
      </Scene>

      <Scene id="country">
        <CountryTitle title="法国" en="France" flag={<div style={{width: 300, height: 200, display: 'flex', boxShadow: '0 10px 30px rgba(0,0,0,.3)'}}><div style={{flex: 1, background: '#2b4c9b'}} /><div style={{flex: 1, background: '#f2f2f2'}} /><div style={{flex: 1, background: '#c8363e'}} /></div>} />
      </Scene>

      <Scene id="stat">
        <Broll blur={40} tint="#3b2a55" dim={0.35} />
        <StatCard header="法国" top="政府债务总额" topEn="Government Debt" bottom="GDP" bottomEn="国内生产总值" value={120} rollFrom={90} rollAt={52} rollDur={48} />
        <PipRect />
        <ChapterTag title="法国" en="France" skin="purple" sfx={false} />
      </Scene>

      <Scene id="collage">
        <NewsCollage
          clippings={[{headline: 'Government to raise pension age as deficit widens', x: 60, y: 40, rotate: -6, photo: true}, {headline: 'Unions plan more protests over reform', x: 700, y: -40, rotate: 4}, {headline: 'PM wants to cut 2 public holidays to save money', x: 1180, y: 380, rotate: -3, photo: true}, {headline: 'Budget gap: what happens next', x: 260, y: 600, rotate: 5}]}
          lines={[{text: '领取养老金的年龄从62岁提高至64岁', bold: ['提高至64岁'], at: 16}, {text: '再削减100亿欧元', bold: ['100亿欧元'], at: 66}]}
        />
        <ChapterTag title="法国" en="France" skin="purple" sfx={false} />
      </Scene>

      <Scene id="cards">
        <Board3D width={2400} height={1400} tiltX={28} cam={[{at: 0, x: 1200, y: 560, scale: 0.95}, {at: 110, x: 1500, y: 600, scale: 1.25, dur: 8}]}>
          <NodeLabel x={1040} y={60} text="各国情况不同" at={6} rotate={0} />
          <Connector from={[1200, 130]} to={[640, 210]} at={10} dashed arrow={false} colorHex="#fff" width={4} />
          <Connector from={[1200, 130]} to={[1200, 210]} at={10} dashed arrow={false} colorHex="#fff" width={4} />
          <Connector from={[1200, 130]} to={[1760, 210]} at={10} dashed arrow={false} colorHex="#fff" width={4} />
          <CountryCard x={480} y={220} name="法国" en="FRANCE" lightAt={14} unlightAt={56} sub="政治僵局" subAt={22} />
          <CountryCard x={1035} y={220} name="日本" en="JAPAN" lightAt={60} unlightAt={112} sub="“开流节源”" subAt={70} subColor={color.wine} />
          <CountryCard x={1590} y={220} name="美国" en="UNITED STATES" lightAt={118} sub="买家变了" subAt={130} subColor={color.navy} />
        </Board3D>
        <PipCircle />
      </Scene>

      <Scene id="quiz">
        <Host />
        <QuizLowerThird question="美国最大的外国债主是谁？" en="Who is America's largest foreign creditor?" />
        <Sequence from={48}><WrongChip text="中国" x={1260} y={250} /></Sequence>
        <Sequence from={80}><WrongChip text="日本" x={420} y={300} /></Sequence>
        <ChapterTag title="买家变了" en="Buyers Changed" skin="navy" sfx={false} />
      </Scene>

      <Scene id="compare">
        <Board3D width={1920} height={1080} tiltX={0} cam={[{at: 0, x: 760, y: 540}]}>
          <div style={{position: 'absolute', left: 560, top: 70, width: 1180, height: 900, borderRadius: 18, border: '1.5px solid rgba(240,236,150,.4)', background: 'rgba(10,10,10,.7)'}} />
          <NodeLabel x={1010} y={40} text="美国国债买家" rotate={0} sfx={false} />
          <Tile x={660} y={150} w={440} h={150} title="各国央行" en="Central Banks" bg={color.navy} colorAt={0} activeFrom={10} activeTo={78} />
          <div style={{position: 'absolute', left: 1118, top: 180, fontSize: 70, color: '#e9dcc0', fontWeight: 900}}>»</div>
          <Tile x={1200} y={150} w={440} h={150} title="对冲基金" en="Hedge Funds" bg={color.wine} colorAt={0} activeFrom={82} />
          <FlipTile x={750} y={400} value="低" bg={color.navy} flipAt={40} label="价格敏感度" h={360} />
          <FlipTile x={1290} y={400} value="高" bg={color.red} flipAt={112} label="价格敏感度" h={360} />
        </Board3D>
        <PipRect x={120} y={150} w={400} h={700} />
      </Scene>

      <Scene id="ratio">
        <Broll blur={40} tint="#5a1c24" dim={0.4} />
        <RatioCard title="偿债率" top="偿债支出" bottom="收入" topValue="$1.14万亿" bottomValue="$5.4万亿" result=">20%" times={{top: 44, bottom: 8, result: 90}} />
        <PipRect />
        <ChapterTag title="美国" en="United States" skin="navy" sfx={false} />
      </Scene>

      <Scene id="manga"><MangaBurst left="开源" right="节流" /></Scene>

      <Scene id="area">
        <Broll dim={0.8} tint="#1b2238" />
        <ChartCard title="各国央行储备：黄金 vs 美债" en="Central Bank Reserves: Gold vs Treasuries" variant="dark" enter="cut" sfx={false}>
          <LineChart dark series={[{name: '黄金', data: walk(120, 5, 6.2, -0.035, 0.25), color: '#c9b03a', area: true, at: 6, reveal: 'draw'}, {name: '美债', data: walk(120, 9, 1.2, 0.018, 0.22), color: '#3b6fd8', area: true, at: 44, reveal: 'draw'}]} yMin={0} yMax={7} yTicks={7} yFormat={(v) => `${(v * 10).toFixed(0)}%`} />
          <DrawnArrow from={[820, 420]} to={[1100, 560]} at={86} />
          <DrawnArrow from={[820, 760]} to={[1100, 690]} at={98} colorHex="#8fb2ff" />
          <WatermarkText text="美元化" x={640} y={640} at={104} out={140} />
          <WatermarkText text="去美元化" x={1560} y={250} vertical at={144} size={110} />
          <BrushInset x={90} y={120} w={360} h={230} seed={4} at={10}><Broll tint="#4a5a7a" /></BrushInset>
        </ChartCard>
        <PipCircle />
        <ChapterTag title="买家变了" en="Buyers Changed" skin="navy" sfx={false} />
      </Scene>

      <Scene id="bar">
        <Broll dim={0.75} tint="#3a1010" />
        <ChartCard title="日本央行每月购债量" en="BOJ Monthly Bond Purchases" variant="dark" enter="cut" sfx={false}>
          <BarChart data={[5.7, 5.6, 5.4, 5.3, 5, 4.9, 4.7, 4.5, 4.3, 4.1, 4, 3.8, 3.6, 3.4, 3.3, 3.1, 2.9].map((v, i) => ({value: v, label: i % 3 === 0 ? `${((i + 6) % 12) + 1}月` : undefined}))} arrow={{at: 44}} unit="(单位:万亿日元)" />
        </ChartCard>
      </Scene>

      <Scene id="headline">
        <HeadlineTranslate headline="UK targets $6.5 bln in welfare and disability cuts" source="World · Business · Markets" zh="英国计划削减65亿美元福利及残障补助" highlight={['削减', '残障补助']} />
        <Sequence from={74}><Stamp text="CANCELED" x={560} y={470} /></Sequence>
        <PipCircle />
      </Scene>

      <Scene id="tv">
        <TvInsert logo="STAR" banner="直播：能不能比这颗生菜撑得久" inset={<Broll tint="#7a9a5a" />}><Broll tint="#2a3a55" /></TvInsert>
        <PipCircle />
        <ChapterTag title="英国" en="United Kingdom" skin="navy" sfx={false} />
      </Scene>

      <Scene id="meme"><MemeInsert left="刺" right="激"><Broll tint="#7a2a2a" /></MemeInsert></Scene>

      <Scene id="quote">
        <Broll tint="#1c2c4a" />
        <QuoteCard lines={[{zh: '照这么下去，', en: 'The way it’s going now,', at: 8}, {zh: '会出现债务危机的。', en: 'there will be some kind of bond crisis.', at: 40}]} role="某银行CEO" name="受访者" />
        <NameTag name="受访者" role="示例身份" x={150} y={760} at={6} />
      </Scene>

      <Scene id="literary">
        <QuoteLines lines={[{zh: '你是怎么破产的？', en: '“How did you go bankrupt?”', at: 4}, {zh: '分两步  慢慢的', en: 'Two ways. Gradually', at: 46}, {zh: '然后突然一下', en: 'Then suddenly', at: 88}]}><Broll tint="#555" /></QuoteLines>
        <PipRect />
      </Scene>

      <Scene id="timeline">
        <Board3D width={2400} height={1500} tiltX={30} cam={[{at: 0, x: 1200, y: 460, scale: 1.1}, {at: 70, x: 1200, y: 900, scale: 1.2, dur: 10}]}>
          <NodeLabel x={1020} y={120} text="后次贷危机时代" at={2} rotate={0} sfx={false} />
          <Connector from={[1200, 190]} to={[1200, 250]} at={4} dashed arrow={false} colorHex="#fff" width={4} />
          <Tile x={880} y={260} w={300} h={230} title="需求" sub="萎靡" brush bg={color.magenta} at={0} colorAt={10} />
          <Tile x={1220} y={260} w={300} h={230} title="供给" sub="还好" brush at={0} />
          <Connector from={[1200, 500]} to={[1200, 590]} at={44} dashed colorHex="#fff" width={4} />
          <NodeLabel x={1080} y={590} text="物价萎靡 ↓" at={48} rotate={0} />
          <SmokeRing x={1200} y={620} at={50} />
          <Tile x={880} y={720} w={300} h={170} title="刺激" en="Stimulus" bg={color.purple} at={60} colorAt={84} />
          <Tile x={1220} y={720} w={300} h={170} title="发债" en="Issue Debt" bg={color.navy} at={60} />
          <Chip x={930} y={910} text="降息" at={86} fillAt={110} activeTo={138} />
          <Chip x={930} y={980} text="量化宽松" at={90} fillAt={140} />
        </Board3D>
        <PipCircle />
        <ChapterTag title="后危机阶段" en="Post-Crisis Period" skin="purple" sfx={false} />
      </Scene>

      <Scene id="bars"><ColorBars /></Scene>
      <Scene id="title"><SeriesTitle kicker="各国政府" title="债务脱身术" en="HOW GOVERNMENTS DEAL WITH DEBT" /></Scene>

    </AbsoluteFill>
  );
};
