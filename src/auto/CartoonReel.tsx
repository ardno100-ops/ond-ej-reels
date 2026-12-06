import React from 'react';
import {AbsoluteFill, Audio, CalculateMetadataFunction, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {FONT, prog} from '../theme';
import {Desk, Guy, Laptop} from './FloorsReel';

/* CARTOON look – universal illustrated template (own style, same family as „Patro po patru“).
   A reel = list of scenes; each scene = one set (place) + badge on top + 1–3 caption pills.
   Timing for SFX mirrored in scripts/cartoon_audio.py. */

const GREEN = '#c5f29b';
const BG = '#06110c';
const DEEP = '#0b1f15';
const INK = '#1b1b1f';
const PAPER = '#f6f1e7';
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const ROOM_TOP = 400;
const FLOOR = 1000;

export type CartoonSet =
	| {k: 'street'; title?: string[]}
	| {k: 'office'; stamps?: boolean; phone?: boolean}
	| {k: 'cafe'; bubbles?: string[]}
	| {k: 'calendar'; label?: string}
	| {k: 'team'; n?: number}
	| {k: 'gym'}
	| {k: 'home'}
	| {k: 'think'; text: string}
	| {k: 'split'; left: string; right: string}
	| {k: 'big'; lines: {t: string; green?: boolean}[]; instant?: boolean}
	| {k: 'myth'; n: number; myth: string; truth: string}
	| {k: 'board'; title: string; items: string[]}
	| {k: 'ladder'; steps: string[]}
	| {k: 'cta'; word: string; sub: string; foot?: string};

export type CartoonScene = {dur: number; badge?: string; time?: string; caps?: string[]; set: CartoonSet};
export type CartoonSpec = {id: string; audio: string; debugSafe?: boolean; scenes: CartoonScene[]};

/* ---------- helpers ---------- */
const Room: React.FC<{wall: string; children?: React.ReactNode; window?: 'day' | 'night'; brick?: boolean}> = ({wall, children, window = 'day', brick}) => (
	<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
		<rect x={0} y={ROOM_TOP} width={1080} height={FLOOR - ROOM_TOP} fill={wall} />
		{brick ? Array.from({length: 15}).map((_, r) => <line key={r} x1={0} x2={1080} y1={ROOM_TOP + 40 + r * 40} y2={ROOM_TOP + 40 + r * 40} stroke="#00000020" strokeWidth={3} />) : null}
		<rect x={640} y={ROOM_TOP + 50} width={260} height={180} fill={window === 'day' ? '#2e5a3f' : '#0a1a12'} stroke={GREEN} strokeWidth={5} />
		{window === 'night' ? [0, 1, 2].map((i) => <rect key={i} x={660 + i * 80} y={ROOM_TOP + 120 - i * 20} width={50} height={110 + i * 20} fill="#143022" />) : <circle cx={850} cy={ROOM_TOP + 95} r={26} fill={GREEN} opacity={0.8} />}
		<line x1={770} x2={770} y1={ROOM_TOP + 50} y2={ROOM_TOP + 230} stroke={GREEN} strokeWidth={4} />
		<rect x={0} y={FLOOR} width={1080} height={70} fill={DEEP} />
		<line x1={0} x2={1080} y1={FLOOR} y2={FLOOR} stroke={GREEN} strokeWidth={4} opacity={0.7} />
		{children}
	</svg>
);

const Bubble: React.FC<{x: number; y: number; text: string; p: number; right?: boolean; green?: boolean}> = ({x, y, text, p, right, green}) => {
	const w = Math.max(180, text.length * 22 + 50);
	return (
		<g transform={`translate(${x} ${y}) scale(${p})`} opacity={p > 0 ? 1 : 0}>
			<rect x={right ? 0 : -w} y={-60} width={w} height={74} rx={22} fill={green ? GREEN : '#fff'} stroke={INK} strokeWidth={5} />
			<path d={right ? 'M 20 14 L 0 44 L 50 14 Z' : 'M -20 14 L 0 44 L -50 14 Z'} fill={green ? GREEN : '#fff'} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
			<text x={right ? w / 2 : -w / 2} y={-11} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill={INK}>
				{text}
			</text>
		</g>
	);
};

/* ---------- brand logo (tiger, zoomed, green ring) ---------- */
export const BrandLogo: React.FC = () => (
	<div style={{position: 'absolute', top: 268, right: 56, width: 124, height: 124, borderRadius: 62, overflow: 'hidden', border: `4px solid ${GREEN}`, boxShadow: `0 0 28px ${GREEN}88, 0 0 8px ${GREEN}`, background: BG}}>
		<Img src={staticFile('brand/logo.png')} style={{width: '100%', height: '100%', transform: 'scale(1.42)', transformOrigin: '50% 52%'}} />
	</div>
);

/* ---------- sets ---------- */
const SetView: React.FC<{s: CartoonSet; dur: number}> = ({s, dur}) => {
	const f = useCurrentFrame();
	const bob = Math.sin(f / 5) * 4;
	switch (s.k) {
		case 'street': {
			const zoom = interpolate(f, [0, dur], [1.08, 1], clamp);
			return (
				<AbsoluteFill style={{transform: `scale(${zoom})`}}>
					<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
						<rect x={0} y={0} width={1080} height={1920} fill={BG} />
						{Array.from({length: 9}).map((_, i) => {
							const w = 110 + ((i * 47) % 70);
							const h = 380 + ((i * 131) % 420);
							const x = -20 + i * 125;
							return (
								<g key={i}>
									<rect x={x} y={FLOOR - h} width={w} height={h} fill={i % 2 ? '#0d2318' : '#12301f'} />
									{Array.from({length: Math.floor(h / 70)}).map((_, r) =>
										[0, 1].map((c) => {
											const on = Math.sin(i * 7 + r * 3 + c * 11 + Math.floor(f / 30)) > 0.2;
											return <rect key={`${r}${c}`} x={x + 18 + c * (w / 2.2)} y={FLOOR - h + 24 + r * 70} width={22} height={30} fill={on ? GREEN : '#173a27'} opacity={on ? 0.85 : 1} />;
										}),
									)}
								</g>
							);
						})}
						<rect x={0} y={FLOOR} width={1080} height={300} fill={DEEP} />
						<Guy x={540 + interpolate(f, [0, dur], [-60, 60])} y={FLOOR + bob * 0.5} mood="ok" s={1.25} />
					</svg>
					{s.title ? (
						<div style={{position: 'absolute', top: 430, left: 50, right: 50, textAlign: 'center', fontFamily: FONT, fontWeight: 900}}>
							{s.title.map((t, i) => {
								const k = f - i * 7;
								const sc = interpolate(k, [0, 5, 9], [1.5, 0.96, 1], clamp);
								return (
									<div key={i} style={{fontSize: i === 0 ? 64 : 84, color: i === 0 ? '#fff' : GREEN, textShadow: '0 5px 0 #000', transform: `scale(${sc})`, opacity: k >= 0 ? 1 : 0}}>
										{t}
									</div>
								);
							})}
						</div>
					) : null}
				</AbsoluteFill>
			);
		}
		case 'office':
			return (
				<Room wall="#17402b" brick>
					<Desk x={600} y={FLOOR - 130} w={320} />
					<Laptop x={660} y={FLOOR - 130} />
					<Guy x={360} y={FLOOR + bob * 0.3} phone={s.phone} mood={f > dur / 2 ? 'happy' : 'ok'} s={1.2} />
					{s.stamps
						? Array.from({length: 7}).map((_, i) => {
								const yes = i === 3 || i === 6;
								const p = prog(f, 10 + i * 8, 6, Easing.out(Easing.back(2)));
								const x = 560 + (i % 4) * 110;
								const y = ROOM_TOP + 290 + Math.floor(i / 4) * 90;
								return (
									<g key={i} transform={`translate(${x} ${y}) scale(${p}) rotate(${yes ? -6 : 8})`} opacity={p > 0 ? 1 : 0}>
										<rect x={-46} y={-30} width={92} height={58} rx={10} fill={yes ? GREEN : '#e04848'} stroke={INK} strokeWidth={5} />
										<text y={14} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={32} fill={INK}>
											{yes ? 'ANO' : 'NE'}
										</text>
									</g>
								);
							})
						: null}
				</Room>
			);
		case 'cafe': {
			const bubbles = s.bubbles ?? [];
			return (
				<Room wall="#1d4a33">
					<ellipse cx={540} cy={FLOOR - 120} rx={190} ry={26} fill="#8a5a3c" stroke={INK} strokeWidth={5} />
					<rect x={530} y={FLOOR - 96} width={20} height={96} fill="#6c442c" stroke={INK} strokeWidth={3} />
					<rect x={470} y={FLOOR - 172} width={40} height={44} rx={6} fill="#fff" stroke={INK} strokeWidth={4} />
					<rect x={570} y={FLOOR - 172} width={40} height={44} rx={6} fill="#fff" stroke={INK} strokeWidth={4} />
					<Guy x={290} y={FLOOR + bob * 0.3} mood="happy" s={1.15} />
					<Guy x={790} y={FLOOR - bob * 0.3} mood={f > dur * 0.6 ? 'happy' : 'ok'} tie="#3a7bd5" hair="#7a4a2a" s={1.15} />
					{bubbles.map((b, i) => {
						const at = 8 + i * Math.floor((dur - 20) / Math.max(1, bubbles.length));
						const p = prog(f, at, 8, Easing.out(Easing.back(2)));
						const left = i % 2 === 0;
						return <Bubble key={i} x={left ? 260 : 820} y={ROOM_TOP + 250 + (i % 2) * 120} text={b} p={p} right={left} green={left} />;
					})}
				</Room>
			);
		}
		case 'calendar':
			return (
				<Room wall="#123323">
					<g transform={`translate(150 ${ROOM_TOP + 70})`}>
						<rect width={440} height={330} rx={16} fill={PAPER} stroke={INK} strokeWidth={6} />
						<rect width={440} height={56} rx={16} fill={INK} />
						<text x={220} y={40} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={32} fill={GREEN}>
							{s.label ?? 'TENTO TÝDEN'}
						</text>
						{Array.from({length: 15}).map((_, i) => {
							const p = prog(f, 6 + i * 4, 4);
							return <rect key={i} x={18 + (i % 5) * 84} y={74 + Math.floor(i / 5) * 84} width={72} height={70} rx={8} fill={p > 0 ? GREEN : '#ddd'} stroke={INK} strokeWidth={3} />;
						})}
					</g>
					<Guy x={800} y={FLOOR + bob * 0.3} mood="happy" s={1.2} />
				</Room>
			);
		case 'team':
			return (
				<Room wall="#163a28" window="day">
					{Array.from({length: s.n ?? 3}).map((_, i) => {
						const p = prog(f, 6 + i * 12, 10, Easing.out(Easing.back(1.6)));
						const x = 200 + i * 320;
						return (
							<g key={i} opacity={i === 0 ? 1 : p}>
								<Desk x={x + 40} y={FLOOR - 120} w={220} />
								<Laptop x={x + 70} y={FLOOR - 120} />
								<Guy x={x - 30} y={FLOOR} s={0.95} tie={['#9fe870', '#3a7bd5', '#e0a030'][i % 3]} hair={i === 2 ? '#7a4a2a' : INK} mood="happy" />
							</g>
						);
					})}
				</Room>
			);
		case 'gym': {
			const up = (Math.sin(f / 6) + 1) / 2;
			const barY = FLOOR - 330 - up * 70;
			return (
				<Room wall="#0f2a1d" window="night">
					{[0, 1, 2, 3].map((i) => (
						<g key={i}>
							<rect x={80 + i * 60} y={FLOOR - 140} width={14} height={140} fill="#444" />
							<circle cx={87 + i * 60} cy={FLOOR - 150} r={22} fill="#333" stroke={INK} strokeWidth={4} />
						</g>
					))}
					<Guy x={620} y={FLOOR} s={1.2} mood="happy" />
					<line x1={430} x2={810} y1={barY} y2={barY} stroke="#ccc" strokeWidth={12} strokeLinecap="round" />
					<rect x={410} y={barY - 50} width={30} height={100} rx={6} fill="#333" stroke={INK} strokeWidth={4} />
					<rect x={800} y={barY - 50} width={30} height={100} rx={6} fill="#333" stroke={INK} strokeWidth={4} />
				</Room>
			);
		}
		case 'home':
			return (
				<Room wall="#10281c" window="night">
					<rect x={180} y={FLOOR - 160} width={460} height={110} rx={30} fill="#7a5a9a" stroke={INK} strokeWidth={6} />
					<rect x={160} y={FLOOR - 220} width={60} height={170} rx={20} fill="#7a5a9a" stroke={INK} strokeWidth={6} />
					<rect x={600} y={FLOOR - 220} width={60} height={170} rx={20} fill="#7a5a9a" stroke={INK} strokeWidth={6} />
					<Guy x={410} y={FLOOR - 80} s={1.05} mood="happy" />
					<line x1={820} x2={820} y1={FLOOR - 300} y2={FLOOR} stroke={INK} strokeWidth={6} />
					<path d="M 770 690 L 870 690 L 850 620 L 790 620 Z" fill="#ffe08a" stroke={INK} strokeWidth={5} />
				</Room>
			);
		case 'think': {
			const p = prog(f, 8, 10, Easing.out(Easing.back(2)));
			return (
				<Room wall="#123323">
					<Guy x={540} y={FLOOR} s={1.3} mood="wow" />
					<circle cx={640} cy={FLOOR - 330} r={14} fill="#fff" stroke={INK} strokeWidth={4} opacity={prog(f, 2, 4)} />
					<circle cx={680} cy={FLOOR - 380} r={22} fill="#fff" stroke={INK} strokeWidth={4} opacity={prog(f, 5, 4)} />
					<g transform={`translate(540 ${ROOM_TOP + 130}) scale(${p})`}>
						<ellipse rx={380} ry={110} fill="#fff" stroke={INK} strokeWidth={6} />
						<text y={16} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={Math.min(50, 900 / Math.max(10, s.text.length) * 1.6)} fill={INK}>
							{s.text}
						</text>
					</g>
				</Room>
			);
		}
		case 'split': {
			const p = prog(f, 14, 12, Easing.inOut(Easing.cubic));
			return (
				<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
					<rect x={0} y={ROOM_TOP} width={540} height={FLOOR - ROOM_TOP} fill="#2b302d" />
					<rect x={540} y={ROOM_TOP} width={540} height={FLOOR - ROOM_TOP} fill="#17402b" />
					<line x1={540} x2={540} y1={ROOM_TOP} y2={FLOOR + 70} stroke={INK} strokeWidth={8} />
					<rect x={0} y={FLOOR} width={1080} height={70} fill={DEEP} />
					<g opacity={0.85}>
						<Guy x={200} y={FLOOR} s={0.95} mood="ok" tie="#888" />
						<Guy x={380} y={FLOOR} s={1.1} mood="ok" tie="#d23b3b" hair="#555" />
						<g transform="translate(270 520)">
							<circle r={50} fill="#fff" stroke={INK} strokeWidth={5} />
							<line x1={0} y1={0} x2={0} y2={-32} stroke={INK} strokeWidth={5} strokeLinecap="round" transform={`rotate(${f * 6})`} />
						</g>
					</g>
					<g opacity={p}>
						<Guy x={800} y={FLOOR} s={1.15} mood="happy" />
						<Laptop x={930} y={FLOOR - 120} />
						<Desk x={900} y={FLOOR - 120} w={220} />
					</g>
					<text x={270} y={ROOM_TOP + 60} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill="#fff">
						{s.left}
					</text>
					<text x={810} y={ROOM_TOP + 60} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={GREEN} opacity={p}>
						{s.right}
					</text>
				</svg>
			);
		}
		case 'big':
			return (
				<AbsoluteFill style={{background: `radial-gradient(ellipse 80% 55% at 50% 45%, #163a28 0%, ${BG} 70%)`}}>
					<div style={{position: 'absolute', top: 560, left: 50, right: 50, textAlign: 'center', fontFamily: FONT, fontWeight: 900}}>
						{s.lines.map((l, i) => {
							const k = s.instant ? 99 : f - 4 - i * 10;
							const sc = interpolate(k, [0, 5, 9], [1.6, 0.96, 1], clamp);
							return (
								<div key={i} style={{fontSize: 92, lineHeight: 1.1, color: l.green ? GREEN : '#fff', textShadow: '0 6px 0 #000', transform: `scale(${sc})`, opacity: k >= 0 ? 1 : 0}}>
									{l.t}
								</div>
							);
						})}
					</div>
				</AbsoluteFill>
			);
		case 'myth': {
			const stamp = prog(f, 30, 6, Easing.out(Easing.back(2.5)));
			const flip = interpolate(f, [52, 62], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
			const sx = Math.abs(Math.cos(flip * Math.PI));
			const truth = flip > 0.5;
			const enter = prog(f, 0, 10, Easing.out(Easing.back(1.6)));
			return (
				<AbsoluteFill style={{background: `radial-gradient(ellipse 80% 55% at 50% 45%, #163a28 0%, ${BG} 70%)`}}>
					<div style={{position: 'absolute', top: 470, left: 130, right: 130, height: 520, transform: `scale(${enter}) scaleX(${sx})`, borderRadius: 30, background: truth ? GREEN : DEEP, border: `5px solid ${truth ? '#fff' : '#d96b5b'}`, boxShadow: truth ? `0 0 60px ${GREEN}99` : '0 0 30px #00000088', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 40, fontFamily: FONT, textAlign: 'center'}}>
						<div style={{fontWeight: 900, fontSize: 34, letterSpacing: 6, color: truth ? DEEP : '#d96b5b'}}>{truth ? 'REALITA' : `MÝTUS #${s.n}`}</div>
						<div style={{marginTop: 24, fontWeight: 900, fontSize: 56, lineHeight: 1.15, color: truth ? DEEP : '#f1f7ec'}}>{truth ? s.truth : s.myth}</div>
					</div>
					{!truth && f >= 30 ? (
						<div style={{position: 'absolute', top: 900, left: 0, right: 150, display: 'flex', justifyContent: 'flex-end'}}>
							<div style={{transform: `scale(${2.2 - 1.2 * stamp}) rotate(-14deg)`, background: BG, opacity: stamp, border: '8px solid #e04848', color: '#e04848', fontFamily: FONT, fontWeight: 900, fontSize: 96, padding: '4px 30px', borderRadius: 16, letterSpacing: 6}}>NE!</div>
						</div>
					) : null}
				</AbsoluteFill>
			);
		}
		case 'board': {
			const n = s.items.length;
			const gap = Math.floor((dur - 24) / Math.max(1, n));
			return (
				<Room wall="#163a28">
					<rect x={340} y={ROOM_TOP + 40} width={680} height={430} rx={14} fill={PAPER} stroke={INK} strokeWidth={7} />
					<rect x={340} y={ROOM_TOP + 40} width={680} height={64} rx={14} fill={INK} />
					<text x={680} y={ROOM_TOP + 84} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill={GREEN}>{s.title}</text>
					<line x1={420} x2={420} y1={ROOM_TOP + 470} y2={FLOOR} stroke={INK} strokeWidth={8} />
					<line x1={940} x2={940} y1={ROOM_TOP + 470} y2={FLOOR} stroke={INK} strokeWidth={8} />
					{s.items.map((t, i) => {
						const p = prog(f, 12 + i * gap, 8, Easing.out(Easing.back(2)));
						const y = ROOM_TOP + 170 + i * (300 / Math.max(1, n));
						return (
							<g key={i} opacity={p > 0 ? 1 : 0}>
								<g transform={`translate(392 ${y - 12}) scale(${p})`}>
									<circle r={24} fill={GREEN} stroke={INK} strokeWidth={4} />
									<path d="M -11 0 L -3 9 L 12 -9" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
								</g>
								<text x={436} y={y} fontFamily={FONT} fontWeight={900} fontSize={36} fill={INK} opacity={p}>{t}</text>
							</g>
						);
					})}
					<Guy x={190} y={FLOOR + bob * 0.3} s={1.15} mood="happy" tie="#e0a030" hair="#555" />
					<line x1={230} x2={330} y1={FLOOR - 120} y2={ROOM_TOP + 300 + Math.sin(f / 8) * 20} stroke={INK} strokeWidth={6} strokeLinecap="round" />
				</Room>
			);
		}
		case 'ladder': {
			const n = s.steps.length;
			const gap = Math.floor((dur - 24) / Math.max(1, n));
			const W = Math.min(190, 900 / n);
			const H = Math.min(100, 470 / n);
			const at = Math.min(n - 1, Math.max(0, Math.floor((f - 10) / gap)));
			const k = interpolate(f, [10 + at * gap, 10 + at * gap + 8], [Math.max(0, at - 1), at], {...clamp, easing: Easing.out(Easing.cubic)});
			const gx = 90 + k * W + W / 2;
			const gy = FLOOR - (k + 1) * H - Math.abs(Math.sin(k * Math.PI)) * 30;
			return (
				<Room wall="#0f2a1d" window="night">
					{s.steps.map((t, i) => {
						const on = f >= 10 + i * gap;
						const words = t.split(' ');
						const lines = t.length > 9 && words.length > 1 ? [words.slice(0, Math.ceil(words.length / 2)).join(' '), words.slice(Math.ceil(words.length / 2)).join(' ')] : [t];
						return (
							<g key={i}>
								<rect x={90 + i * W} y={FLOOR - (i + 1) * H} width={W} height={(i + 1) * H} fill={on ? GREEN : '#1d4a33'} stroke={INK} strokeWidth={5} />
								{lines.map((l, j) => (
									<text key={j} x={90 + i * W + W / 2} y={FLOOR - (i + 1) * H + 34 + j * 28} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={24} fill={on ? INK : '#9fc79a'}>{l}</text>
								))}
							</g>
						);
					})}
					<Guy x={gx} y={gy} s={0.62} mood={at === n - 1 ? 'happy' : 'ok'} />
				</Room>
			);
		}
		case 'cta': {
			const w = prog(f, 12, 8, Easing.out(Easing.back(2)));
			return (
				<AbsoluteFill style={{background: `radial-gradient(ellipse 80% 55% at 50% 45%, #163a28 0%, ${BG} 70%)`}}>
					<div style={{position: 'absolute', top: 430, left: 60, right: 60, textAlign: 'center', fontFamily: FONT}}>
						<div style={{fontWeight: 800, fontSize: 42, color: '#bbb'}}>NAPIŠ DO KOMENTÁŘE</div>
						<div style={{marginTop: 20, display: 'inline-block', transform: `scale(${w}) rotate(-2deg)`, background: GREEN, color: INK, fontWeight: 900, fontSize: s.word.length > 6 ? 120 : 150, padding: '6px 40px', borderRadius: 24, border: `6px solid ${INK}`, boxShadow: `0 0 50px ${GREEN}88`}}>{s.word}</div>
						<div style={{marginTop: 40, fontWeight: 700, fontSize: 38, color: '#ddd', opacity: prog(f, 26, 10)}}>{s.sub}</div>
						{s.foot ? <div style={{position: 'absolute', top: 560, left: 30, right: 30, fontWeight: 500, fontSize: 22, color: '#999', opacity: prog(f, 36, 10)}}>{s.foot}</div> : null}
					</div>
				</AbsoluteFill>
			);
		}
		default:
			return null;
	}
};

const Badge: React.FC<{text: string; time?: string}> = ({text, time}) => {
	const f = useCurrentFrame();
	const p = prog(f, 3, 10, Easing.out(Easing.back(2)));
	return (
		<div style={{position: 'absolute', top: 280, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
			<div style={{transform: `scale(${p}) rotate(-2deg)`, textAlign: 'center', fontFamily: FONT}}>
				{time ? <div style={{display: 'inline-block', background: GREEN, color: INK, fontWeight: 900, fontSize: 28, letterSpacing: 3, padding: '6px 18px', borderRadius: '10px 10px 0 0', border: `4px solid ${INK}`, borderBottom: 'none'}}>🕒 {time}</div> : null}
				<div style={{background: DEEP, color: GREEN, fontWeight: 900, fontSize: 56, letterSpacing: 2, padding: '10px 30px', borderRadius: 14, border: `4px solid ${GREEN}`, boxShadow: `0 0 30px ${GREEN}55`}}>{text}</div>
			</div>
		</div>
	);
};

const Caps: React.FC<{caps: string[]; dur: number}> = ({caps, dur}) => {
	const f = useCurrentFrame();
	const each = dur / caps.length;
	const i = Math.min(caps.length - 1, Math.floor(f / each));
	const p = prog(f, i * each, 6);
	return (
		<div style={{position: 'absolute', top: 1150, left: 80, right: 150, display: 'flex', justifyContent: 'center'}}>
			<div style={{opacity: p, transform: `translateY(${(1 - p) * 10}px)`, background: 'rgba(6,17,12,0.92)', color: '#f1f7ec', fontFamily: FONT, fontWeight: 800, fontSize: 46, lineHeight: 1.25, padding: '14px 26px', borderRadius: 16, textAlign: 'center', border: `3px solid ${GREEN}66`}}>{caps[i]}</div>
		</div>
	);
};

const SceneView: React.FC<{s: CartoonScene; last: boolean}> = ({s, last}) => {
	const f = useCurrentFrame();
	const fade = last ? 1 : interpolate(f, [s.dur - 5, s.dur], [1, 0], clamp);
	const inn = interpolate(f, [0, 5], [0, 1], clamp);
	return (
		<AbsoluteFill style={{opacity: Math.min(fade, s.set.k === 'street' || (s.set.k === 'big' && s.set.instant) ? 1 : inn), background: BG}}>
			<SetView s={s.set} dur={s.dur} />
			{s.badge ? <Badge text={s.badge} time={s.time} /> : null}
			{s.caps && s.caps.length ? <Caps caps={s.caps} dur={s.dur} /> : null}
		</AbsoluteFill>
	);
};

export const CartoonReel: React.FC<CartoonSpec> = ({scenes, audio, debugSafe}) => {
	let from = 0;
	return (
		<AbsoluteFill style={{background: BG, overflow: 'hidden'}}>
			{scenes.map((s, i) => {
				const el = (
					<Sequence key={i} from={from} durationInFrames={s.dur} name={`${i + 1}. ${s.set.k}`}>
						<SceneView s={s} last={i === scenes.length - 1} />
					</Sequence>
				);
				from += s.dur;
				return el;
			})}
			<BrandLogo />
			{debugSafe ? (
				<AbsoluteFill style={{pointerEvents: 'none'}}>
					<div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 250, background: 'rgba(255,0,80,0.28)'}} />
					<div style={{position: 'absolute', bottom: 0, left: 0, right: 0, height: 560, background: 'rgba(255,0,80,0.28)'}} />
					<div style={{position: 'absolute', top: 1000, right: 0, width: 130, bottom: 560, background: 'rgba(255,0,80,0.28)'}} />
				</AbsoluteFill>
			) : null}
			{audio ? <Audio src={staticFile(audio)} /> : null}
		</AbsoluteFill>
	);
};

export const calcCartoonMeta: CalculateMetadataFunction<CartoonSpec> = ({props}) => ({durationInFrames: Math.max(30, props.scenes.reduce((a, s) => a + s.dur, 0))});
export const CARTOON_DEFAULT: CartoonSpec = {id: 'cartoon', audio: '', scenes: [{dur: 90, set: {k: 'street', title: ['DEN', 'FINANČNÍHO PORADCE']}}]};
