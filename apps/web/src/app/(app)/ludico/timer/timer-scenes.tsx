import type { CSSProperties, ReactNode } from "react";
import motion from "./timer-animations.module.css";
import { BananaScene } from "./banana-scene";

export type TimerThemeKey =
  | "sapinho"
  | "hipopotamo"
  | "lagarta"
  | "ninho"
  | "tartarugas"
  | "caleidoscopio"
  | "jardim"
  | "elevador"
  | "bananas";

export type TimerTheme = {
  key: TimerThemeKey;
  label: string;
  descricao: string;
  unidade: [singular: string, plural: string];
  fundo: string;
};

export const TIMER_THEMES: TimerTheme[] = [
  { key: "sapinho", label: "O sapinho do lago", descricao: "Pulos, moscas e um pato amigo", unidade: ["mosca", "moscas"], fundo: "#1E4A5C" },
  { key: "hipopotamo", label: "O hipopótamo guloso", descricao: "NHAC! Uma melancia por passo", unidade: ["melancia", "melancias"], fundo: "#2C5236" },
  { key: "lagarta", label: "Da lagarta à borboleta", descricao: "Folhas, casulo e voo", unidade: ["folha", "folhas"], fundo: "#2E5A38" },
  { key: "ninho", label: "O ovo do ninho", descricao: "Toc-toc até o filhote nascer", unidade: ["toc", "toques"], fundo: "#6A3A4C" },
  { key: "tartarugas", label: "As tartaruguinhas", descricao: "Da areia até o mar", unidade: ["tartaruguinha", "tartaruguinhas"], fundo: "#1C4766" },
  { key: "caleidoscopio", label: "Caleidoscópio mágico", descricao: "Um anel de cada vez", unidade: ["anel", "anéis"], fundo: "#160B2E" },
  { key: "jardim", label: "O jardim do regador", descricao: "Água de verdade, flor por flor", unidade: ["flor", "flores"], fundo: "#5A3A26" },
  { key: "elevador", label: "O elevador", descricao: "Andar por andar", unidade: ["andar", "andares"], fundo: "#22405E" },
  { key: "bananas", label: "O macaco das bananas", descricao: "Uma banana de cada vez", unidade: ["banana", "bananas"], fundo: "#5B7D3E" },
];

export const TIMER_THEME_BY_KEY = Object.fromEntries(
  TIMER_THEMES.map((tema) => [tema.key, tema]),
) as Record<TimerThemeKey, TimerTheme>;

const ease = (value: number) => 1 - Math.pow(1 - Math.max(0, Math.min(1, value)), 3);
const stepStyle = (visible: boolean): CSSProperties => ({
  opacity: visible ? 1 : 0,
  transform: visible ? "scale(1)" : "scale(.55)",
  transformOrigin: "center",
  transition: "opacity 500ms ease, transform 500ms ease",
});

function SceneShell({ children, label, className = "" }: { children: ReactNode; label: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 800 460"
      role="img"
      aria-label={label}
      className={`block h-full w-full ${className}`}
      preserveAspectRatio="xMidYMid meet"
    >
      {children}
    </svg>
  );
}

function Sun({ x = 690, y = 72, color = "#FFE89A" }: { x?: number; y?: number; color?: string }) {
  return <circle cx={x} cy={y} r="32" fill={color} opacity=".96" />;
}

function Clouds({ tint = "#FFFFFF" }: { tint?: string }) {
  return (
    <g fill={tint} opacity=".88">
      <ellipse cx="100" cy="70" rx="38" ry="10" />
      <ellipse cx="130" cy="66" rx="25" ry="13" />
      <ellipse cx="580" cy="96" rx="34" ry="9" />
      <ellipse cx="607" cy="92" rx="22" ry="12" />
    </g>
  );
}

function FrogScene({ progress }: { progress: number }) {
  const completed = Math.min(5, Math.floor(progress * 5.001));
  const frogX = 88 + ease(progress) * 535;
  const pads = [190, 320, 450, 580, 690];
  return (
    <SceneShell label="O sapinho atravessa o lago enquanto as moscas desaparecem">
      <rect width="800" height="460" fill="#93C9E0" />
      <rect width="800" height="240" fill="#D6A0D8" />
      <path d="M0 210 Q145 115 300 205 T800 185 V270 H0Z" fill="#A984D0" />
      <path d="M0 235 Q155 165 330 225 T800 210 V282 H0Z" fill="#7D69B2" opacity=".78" />
      <Sun x={650} y={92} />
      <path d="M0 270 H800 V460 H0Z" fill="#68BED0" />
      {pads.map((x, index) => (
        <g key={x}>
          <ellipse cx={x} cy={355 + (index % 2) * 22} rx="58" ry="15" fill="#247D8D" opacity=".35" />
          <path d={`M${x - 48} ${345 + (index % 2) * 22} q48 -28 96 0 l-34 8 q-35 8 -62 -8Z`} fill="#7BC65B" />
          <circle cx={x} cy={345 + (index % 2) * 22} r="18" fill="#FFF9E7" stroke="#4F8B3F" strokeWidth="3" />
          <text x={x} y={352 + (index % 2) * 22} textAnchor="middle" fontSize="18" fontWeight="800" fill="#201530">{index + 1}</text>
        </g>
      ))}
      {[0, 1, 2, 3, 4].map((index) => (
        <g key={index} style={stepStyle(index >= completed)} transform={`translate(${195 + index * 112} ${235 + (index % 2) * 34})`}>
          <g className={motion.fly} style={{ animationDelay: `${index * -.27}s` }}>
            <ellipse cx="-7" cy="-5" rx="8" ry="4" fill="#E6F7FF" />
            <ellipse cx="7" cy="-5" rx="8" ry="4" fill="#E6F7FF" />
            <circle r="6" fill="#28173D" />
            <circle cx="2" cy="-2" r="1.5" fill="#FFFFFF" />
          </g>
        </g>
      ))}
      <g style={{ transform: `translateX(${frogX - 88}px)`, transition: "transform 500ms linear" }}>
        <g className={motion.bob}>
          <ellipse cx="88" cy="367" rx="54" ry="15" fill="#275C66" opacity=".35" />
          <ellipse cx="88" cy="342" rx="47" ry="35" fill="#65B83E" />
          <circle cx="67" cy="311" r="18" fill="#78CA4F" />
          <circle cx="109" cy="311" r="18" fill="#78CA4F" />
          <circle cx="67" cy="309" r="10" fill="#FFFFFF" /><circle cx="109" cy="309" r="10" fill="#FFFFFF" />
          <circle cx="70" cy="309" r="5" fill="#1E2432" /><circle cx="106" cy="309" r="5" fill="#1E2432" />
          <ellipse cx="88" cy="346" rx="28" ry="21" fill="#D7F1A8" />
          <path d="M74 335 Q88 348 102 335" fill="none" stroke="#245B32" strokeWidth="4" strokeLinecap="round" />
          <circle cx="51" cy="335" r="7" fill="#F68FA4" opacity=".7" /><circle cx="125" cy="335" r="7" fill="#F68FA4" opacity=".7" />
        </g>
      </g>
      <g transform="translate(752 344)">
        <ellipse rx="46" ry="42" fill="#70B84A" />
        <path d="M0 -24 v-52" stroke="#41823C" strokeWidth="6" />
        {[0, 1, 2, 3, 4, 5].map((i) => <ellipse key={i} transform={`rotate(${i * 60}) translate(0 -79)`} rx="18" ry="31" fill="#FF74A8" />)}
        <circle cy="-79" r="15" fill="#FFC400" />
      </g>
    </SceneShell>
  );
}

function HippoScene({ progress }: { progress: number }) {
  const completed = Math.min(5, Math.floor(progress * 5.001));
  const mouthOpen = progress > 0 && (progress * 5) % 1 > 0.72;
  return (
    <SceneShell label="O hipopótamo come uma melancia a cada etapa">
      <rect width="800" height="460" fill="#BFE9F4" />
      <Clouds />
      <Sun />
      <path d="M0 255 Q210 220 400 255 T800 240 V460 H0Z" fill="#9DD477" />
      {[80, 230, 390, 560, 720].map((x) => <g key={x}><rect x={x} y="170" width="12" height="92" fill="#75522C" /><ellipse cx={x + 6} cy="166" rx="38" ry="15" fill="#55963C" /></g>)}
      <g transform="translate(178 322)" className={motion.breathe}>
        <ellipse cy="73" rx="132" ry="24" fill="#5A7C3B" opacity=".3" />
        <ellipse rx="108" ry="69" fill="#9875D0" />
        <circle cx="80" cy="-37" r="58" fill="#9875D0" />
        <circle cx="53" cy="-78" r="13" fill="#8C69C5" /><circle cx="105" cy="-78" r="13" fill="#8C69C5" />
        <circle cx="60" cy="-48" r="7" fill="#201530" /><circle cx="98" cy="-48" r="7" fill="#201530" />
        <ellipse cx="80" cy="-15" rx="43" ry={mouthOpen ? 29 : 19} fill="#CFADEB" />
        <path d={mouthOpen ? "M49 -15 Q80 28 111 -15 Q80 4 49 -15" : "M55 -8 Q80 8 105 -8"} fill={mouthOpen ? "#542A5C" : "none"} stroke="#542A5C" strokeWidth="4" strokeLinecap="round" />
        <circle cx="61" cy="-20" r="4" fill="#6A4A96" /><circle cx="99" cy="-20" r="4" fill="#6A4A96" />
      </g>
      {[0, 1, 2, 3, 4].map((index) => {
        const x = 420 + index * 70;
        return <g key={index} style={stepStyle(index >= completed)} transform={`translate(${x} ${352 - (index % 2) * 12})`}><path d="M-26 0 A26 26 0 0 1 26 0Z" fill="#F06477" stroke="#3F9A55" strokeWidth="8" /><circle cx="-9" cy="-8" r="2" fill="#372339" /><circle cx="8" cy="-5" r="2" fill="#372339" /></g>;
      })}
      <text x="610" y="422" textAnchor="middle" fontSize="18" fontWeight="700" fill="#31562B">Uma melancia por passo</text>
    </SceneShell>
  );
}

function ButterflyScene({ progress }: { progress: number }) {
  const completed = Math.min(5, Math.floor(progress * 5.001));
  const caterpillar = Math.max(0, 1 - progress / .48);
  const cocoon = progress > .3 && progress < .72 ? Math.min(1, (progress - .3) * 7, (.72 - progress) * 7) : 0;
  const butterfly = Math.max(0, Math.min(1, (progress - .58) / .25));
  return (
    <SceneShell label="A lagarta come as folhas, forma um casulo e vira borboleta">
      <rect width="800" height="460" fill="#D9F4FB" />
      <Sun />
      <path d="M0 355 Q220 315 430 350 T800 335 V460 H0Z" fill="#B4DE8B" />
      <path d="M0 235 Q260 205 800 220" stroke="#6F4B2D" strokeWidth="16" fill="none" strokeLinecap="round" />
      {[0, 1, 2, 3, 4].map((index) => (
        <g key={index} style={stepStyle(index >= completed)} transform={`translate(${305 + index * 82} ${208 - (index % 2) * 12}) rotate(${index % 2 ? 18 : -18})`}>
          <ellipse rx="18" ry="34" fill="#73B953" />
          <path d="M0 -27 V27" stroke="#43883B" strokeWidth="2" />
        </g>
      ))}
      <g style={{ opacity: caterpillar, transform: `translateX(${ease(progress / .48) * 225}px)`, transition: "transform 400ms linear, opacity 400ms ease" }}>
        {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={95 + i * 23} cy={208 - (i % 2) * 5} r={i === 4 ? 18 : 15} fill={i === 4 ? "#F4C642" : "#69B843"} />)}
        <circle cx="193" cy="201" r="3" fill="#1E2432" /><path d="M185 184 q-4 -17 -12 -19 M197 184 q5 -17 13 -20" stroke="#493C2E" strokeWidth="2" fill="none" />
      </g>
      <g style={{ opacity: cocoon, transformOrigin: "400px 226px", transform: `scale(${.7 + cocoon * .3})`, transition: "all 400ms ease" }}>
        <path d="M400 230 v-43" stroke="#6F4B2D" strokeWidth="4" />
        <ellipse cx="400" cy="242" rx="29" ry="51" fill="#D6B66D" />
        <path d="M380 220 Q405 235 418 205 M378 246 Q404 260 422 231 M381 272 Q402 281 419 258" stroke="#AF8A48" strokeWidth="4" fill="none" />
      </g>
      <g style={{ opacity: butterfly, transform: `translate(${460 + butterfly * 170}px ${215 - Math.sin(butterfly * Math.PI) * 100}px) scale(${.65 + butterfly * .35})`, transformOrigin: "center", transition: "all 500ms ease" }}>
        <g className={motion.flutter}>
          <path d="M0 0 C-62 -66 -104 -20 -55 28 C-96 82 -28 88 0 25Z" fill="#F49AC2" stroke="#6B3D8E" strokeWidth="5" />
          <path d="M0 0 C62 -66 104 -20 55 28 C96 82 28 88 0 25Z" fill="#F5C34D" stroke="#6B3D8E" strokeWidth="5" />
          <ellipse cy="20" rx="9" ry="39" fill="#563678" />
          <path d="M-3 -16 q-17 -25 -28 -18 M3 -16 q17 -25 28 -18" stroke="#563678" strokeWidth="4" fill="none" strokeLinecap="round" />
        </g>
      </g>
      <text x="400" y="412" textAnchor="middle" fontSize="20" fontWeight="750" fill="#365D39">Folhas → casulo → voo</text>
    </SceneShell>
  );
}

function NestScene({ progress }: { progress: number }) {
  const completed = Math.min(5, Math.floor(progress * 5.001));
  const hatch = ease(Math.max(0, (progress - .65) / .35));
  return (
    <SceneShell label="O ovo recebe cinco toques e o filhote nasce">
      <rect width="800" height="460" fill="#FFDCC9" />
      <Sun x={95} y={72} color="#FFF0C8" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => <circle key={i} cx={210 + i * 82} cy={62 + (i % 3) * 35} r={4 + (i % 2) * 2} fill={i % 2 ? "#F6A5C9" : "#FFF9E8"} />)}
      <path d="M0 310 Q230 272 800 286" stroke="#6C452B" strokeWidth="22" fill="none" strokeLinecap="round" />
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${75 + i * 145} ${306 - i % 2 * 10} l-28 -24`} stroke="#5D8F42" strokeWidth="8" strokeLinecap="round" />)}
      <g transform="translate(405 268)">
        <ellipse cy="33" rx="116" ry="31" fill="#8C5E38" />
        <path d="M-106 24 Q0 77 106 24" fill="#A87849" />
        <g style={{ transform: `translateY(${-hatch * 34}px)`, transition: "transform 500ms ease" }}>
          <g className={hatch < .5 ? motion.wiggle : undefined}>
            <ellipse cy="-31" rx="50" ry="65" fill="#F9F7EE" />
            {completed > 0 && <path d="M-12 -85 l16 21 -19 12 22 20 -17 18" fill="none" stroke="#A7B8C0" strokeWidth={4 + completed * .5} strokeLinecap="round" strokeLinejoin="round" />}
          </g>
        </g>
        <g style={{ opacity: hatch, transform: `translateY(${42 - hatch * 82}px) scale(${.6 + hatch * .4})`, transformOrigin: "center", transition: "all 500ms ease" }}>
          <circle cy="-8" r="42" fill="#7EC5E7" />
          <circle cx="-13" cy="-16" r="5" fill="#202236" /><circle cx="13" cy="-16" r="5" fill="#202236" />
          <path d="M0 -2 l17 9 -17 9 -17 -9Z" fill="#F0A63A" />
          <path d="M-25 15 q25 25 50 0" fill="#A7DDF2" />
        </g>
      </g>
      {[0, 1, 2, 3, 4].map((i) => <g key={i} style={stepStyle(i >= completed)} transform={`translate(${230 + i * 85} 404)`}><circle r="18" fill="#FFF9EA" stroke="#C2768E" strokeWidth="3" /><text y="7" textAnchor="middle" fontSize="18" fontWeight="800" fill="#6A3A4C">{i + 1}</text></g>)}
    </SceneShell>
  );
}

function Turtle({ x, y, scale = 1, visible = true, delay = 0 }: { x: number; y: number; scale?: number; visible?: boolean; delay?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`} style={{ opacity: visible ? 1 : .18, transition: "all 500ms ease" }}><g className={motion.swim} style={{ animationDelay: `${delay}s` }}><ellipse rx="28" ry="20" fill="#57B676" /><path d="M-20 0 Q0 -26 20 0 Q0 19 -20 0Z" fill="#79C95D" stroke="#328D62" strokeWidth="3" /><circle cx="31" cy="-3" r="10" fill="#79C95D" /><circle cx="34" cy="-6" r="2" fill="#213039" /><path d="M-18 13 l-13 10 M18 13 l13 10 M-17 -12 l-14 -8 M17 -12 l14 -8" stroke="#57B676" strokeWidth="7" strokeLinecap="round" /></g></g>;
}

function TurtlesScene({ progress }: { progress: number }) {
  const completed = Math.min(5, Math.floor(progress * 5.001));
  return (
    <SceneShell label="Cinco tartaruguinhas atravessam a praia e chegam ao mar">
      <rect width="800" height="460" fill="#FFC09B" />
      <Sun x={650} y={96} />
      <path d="M0 205 H800 V330 H0Z" fill="#4FAFCB" />
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M0 ${225 + i * 28} q32 -12 64 0 t64 0 t64 0 t64 0 t64 0 t64 0 t64 0 t64 0 t64 0 t64 0 t64 0 t64 0`} fill="none" stroke="#C7F4F2" strokeWidth="3" opacity=".8" />)}
      <path d="M0 326 Q300 300 800 325 V460 H0Z" fill="#F5D59A" />
      {[0, 1, 2, 3, 4].map((i) => {
        const local = Math.max(0, Math.min(1, progress * 5 - i));
        return <Turtle key={i} x={115 + i * 125} y={405 - ease(local) * 155} scale={.75 + (i % 2) * .08} visible={i <= completed} delay={i * -.22} />;
      })}
      <g transform="translate(730 400)"><circle r="17" fill="#F36F55" /><circle cx="-15" cy="-5" r="12" fill="#F36F55" /><circle cx="15" cy="-5" r="12" fill="#F36F55" /><circle cx="-7" cy="-10" r="3" fill="#23243A" /><circle cx="7" cy="-10" r="3" fill="#23243A" /></g>
      <text x="400" y="446" textAnchor="middle" fontSize="18" fontWeight="750" fill="#7C5A2D">Da areia até o mar, uma de cada vez</text>
    </SceneShell>
  );
}

function KaleidoscopeScene({ progress }: { progress: number }) {
  const completed = Math.min(5, Math.floor(progress * 5.001));
  const colors = ["#FFBE3D", "#FF6F91", "#9A7CFF", "#4ED5C7", "#F9F871", "#FF8A5B"];
  return (
    <SceneShell label="O caleidoscópio ganha formas e anéis luminosos">
      <rect width="800" height="460" fill="#130725" />
      {[0, 1, 2, 3, 4].map((ring) => <circle key={ring} cx="400" cy="230" r={65 + ring * 42} fill="none" stroke={colors[ring]} strokeWidth="2" strokeDasharray="4 12" opacity={ring < completed ? .85 : .2} />)}
      <g style={{ transform: `rotate(${progress * 180}deg)`, transformOrigin: "400px 230px", transition: "transform 700ms linear" }}>
        <g className={motion.spin}>
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => (
            <g key={i} transform={`rotate(${i * 30} 400 230)`} style={stepStyle(i / 12 <= Math.max(.08, progress))}>
              <path d="M400 215 C374 162 386 128 400 92 C414 128 426 162 400 215Z" fill={colors[i % colors.length]} opacity=".92" />
              <circle cx="400" cy="118" r="7" fill="#FFF8D7" />
            </g>
          ))}
        </g>
      </g>
      <circle cx="400" cy="230" r="54" fill="#281047" stroke="#FFCF4A" strokeWidth="5" />
      {[0, 1, 2, 3, 4, 5].map((i) => <ellipse key={i} cx="400" cy="190" rx="14" ry="38" fill={colors[i]} transform={`rotate(${i * 60} 400 230)`} opacity=".9" />)}
      <circle cx="400" cy="230" r="13" fill="#FFF6CD" />
      {[0, 1, 2, 3, 4].map((i) => <circle key={i} className={motion.sparkle} style={{ animationDelay: `${i * -.31}s` }} cx={85 + i * 155} cy={65 + (i % 2) * 330} r={3 + i % 3} fill={colors[(i + 2) % colors.length]} opacity=".8" />)}
    </SceneShell>
  );
}

function GardenScene({ progress }: { progress: number }) {
  const completed = Math.min(5, Math.floor(progress * 5.001));
  const waterX = 132 + ease(progress) * 525;
  return (
    <SceneShell label="O regador passa pelos vasos e as flores desabrocham">
      <rect width="800" height="460" fill="#CDEBFA" />
      <Clouds />
      <Sun />
      <path d="M0 320 Q250 285 800 310 V460 H0Z" fill="#A6D381" />
      <rect x="55" y="362" width="690" height="20" rx="8" fill="#9C673B" />
      {[0, 1, 2, 3, 4].map((i) => {
        const bloomed = i < completed;
        const x = 135 + i * 132;
        return <g key={i} transform={`translate(${x} 355)`}><path d="M-32 10 h64 l-9 72 h-46Z" fill={["#C9794E", "#E19751", "#BC6E6E", "#C77B45", "#A76C55"][i]} /><path d="M0 8 v-78" stroke="#4E9A4A" strokeWidth="7" /><path d="M0 -34 q-32 -14 -35 14 q22 5 35 -4 M0 -48 q31 -15 35 13 q-22 7 -35 -3" fill="#70B854" />{bloomed ? <g style={stepStyle(true)}>{[0, 1, 2, 3, 4, 5].map((p) => <ellipse key={p} transform={`rotate(${p * 60}) translate(0 -83)`} rx="14" ry="25" fill={["#FF78A7", "#9B7BFF", "#F6C945", "#FF8C62", "#6ACDE0"][i]} />)}<circle cy="-83" r="12" fill="#FFD34D" /></g> : <circle cy="-76" r="15" fill="#6DAE50" />}</g>;
      })}
      <g style={{ transform: `translateX(${waterX - 132}px)`, transition: "transform 500ms linear" }}>
        <g className={motion.bob}>
          <path d="M77 126 h82 q22 0 22 22 v47 H77Z" fill="#68BFD2" stroke="#377E93" strokeWidth="5" />
          <path d="M159 143 q74 0 78 50 q-42 3 -63 -18" fill="none" stroke="#377E93" strokeWidth="13" strokeLinecap="round" />
          <path d="M78 144 q-48 -12 -54 43" fill="none" stroke="#377E93" strokeWidth="10" strokeLinecap="round" />
          <path className={motion.pour} d="M28 191 q25 22 54 52" fill="none" stroke="#59BEE0" strokeWidth="5" strokeDasharray="8 11" opacity={progress < 1 ? 1 : 0} />
        </g>
      </g>
    </SceneShell>
  );
}

function ElevatorScene({ progress }: { progress: number }) {
  const floor = Math.min(5, Math.floor(progress * 5.001));
  const carY = 365 - ease(progress) * 255;
  return (
    <SceneShell label="O elevador sobe andar por andar até o próximo passo">
      <rect width="800" height="460" fill="#9AD5EE" />
      <Clouds />
      <rect x="220" y="52" width="360" height="408" rx="8" fill="#F5E8D0" />
      <rect x="250" y="82" width="300" height="378" fill="#E5C98B" />
      {[0, 1, 2, 3, 4].map((i) => {
        const y = 375 - i * 65;
        return <g key={i}><line x1="250" y1={y + 32} x2="550" y2={y + 32} stroke="#D1A963" strokeWidth="5" /><circle cx="272" cy={y} r="15" fill={i < floor ? "#FFBA00" : "#FFFFFF"} stroke="#7250A4" strokeWidth="3" /><text x="272" y={y + 6} textAnchor="middle" fontSize="15" fontWeight="800" fill="#3D285B">{i + 1}</text><rect x="330" y={y - 19} width="34" height="35" rx="3" fill={i < floor ? "#9DDDF0" : "#C8E6ED"} /><rect x="390" y={y - 19} width="34" height="35" rx="3" fill="#C8E6ED" /><rect x="450" y={y - 19} width="34" height="35" rx="3" fill="#C8E6ED" /></g>;
      })}
      <g style={{ transform: `translateY(${carY - 365}px)`, transition: "transform 600ms linear" }}>
        <rect x="590" y="325" width="145" height="92" rx="16" fill="#1E123A" stroke="#8B63B8" strokeWidth="5" />
        <text x="630" y="382" textAnchor="middle" fontSize="44" fontWeight="850" fill="#FFBA00">{Math.max(1, floor)}</text>
        <path className={motion.arrowPulse} d="M691 372 l12 -17 12 17Z" fill="#66D28D" />
        <text x="663" y="403" textAnchor="middle" fontSize="12" fontWeight="700" fill="#FFFFFF">até o próximo passo</text>
      </g>
      <rect x="300" y="31" width="200" height="40" rx="20" fill="#6B1FA8" />
      <text x="400" y="57" textAnchor="middle" fontSize="15" fontWeight="800" fill="#FFFFFF">IR PARA O COMBINADO</text>
      <path d="M0 420 Q110 372 220 418 V460 H0Z M580 420 Q690 365 800 410 V460 H580Z" fill="#82BD72" />
    </SceneShell>
  );
}

export function TimerScene({ tema, progresso, duracaoSegundos = 300 }: { tema: TimerThemeKey; progresso: number; duracaoSegundos?: number }) {
  const progress = Math.max(0, Math.min(1, progresso));
  switch (tema) {
    case "sapinho": return <FrogScene progress={progress} />;
    case "hipopotamo": return <HippoScene progress={progress} />;
    case "lagarta": return <ButterflyScene progress={progress} />;
    case "ninho": return <NestScene progress={progress} />;
    case "tartarugas": return <TurtlesScene progress={progress} />;
    case "caleidoscopio": return <KaleidoscopeScene progress={progress} />;
    case "jardim": return <GardenScene progress={progress} />;
    case "elevador": return <ElevatorScene progress={progress} />;
    case "bananas": return <BananaScene progresso={progress} duracaoSegundos={duracaoSegundos} />;
  }
}
