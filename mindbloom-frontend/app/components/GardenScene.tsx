"use client";

import { motion } from "framer-motion";
import { GARDEN_THEMES, GROWTH_STAGES } from "../../lib/garden";
import type { GardenPlant, GardenState } from "../../lib/types";

type Props = {
  garden: GardenState;
  compact?: boolean;
  selectedPlantId?: string | null;
  onSelectPlant?: (id: string) => void;
};

const FLOWER_COLORS: Record<string, { petal: string; inner: string }> = {
  "flower-lotus": { petal: "#A78BFA", inner: "#67DDEB" },
  "flower-lavender": { petal: "#8B7CF6", inner: "#E9A6D5" },
  "flower-cherry": { petal: "#E9A6D5", inner: "#FFF3F8" },
  "flower-sunflower": { petal: "#F3C96B", inner: "#E59A4F" }
};

const BUTTERFLY_COLORS: Record<string, string> = {
  "butterfly-cyan": "#67DDEB",
  "butterfly-lavender": "#A78BFA",
  "butterfly-rose": "#E9A6D5"
};

function PlantIllustration({
  plant,
  x,
  y,
  flowerId,
  selected,
  onClick
}: {
  plant: GardenPlant;
  x: number;
  y: number;
  flowerId: string;
  selected: boolean;
  onClick?: () => void;
}) {
  const colors = FLOWER_COLORS[flowerId] || FLOWER_COLORS["flower-lotus"];
  const stageInfo = GROWTH_STAGES.find(s => s.stage === plant.stage) ?? GROWTH_STAGES[0];

  return (
    <g
      transform={`translate(${x}, ${y})`}
      style={{ cursor: onClick ? "pointer" : "default" }}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-label={`${plant.name} — Stage ${plant.stage}: ${stageInfo.name}`}
      onKeyDown={e => {
        if (onClick && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onClick();
        }
      }}
    >
      {/* Soil mound + subtle glow when selected */}
      {selected && (
        <ellipse cx="0" cy="4" rx="34" ry="11" fill="none" stroke="#67DDEB" strokeWidth="1.8" strokeDasharray="4 3" opacity="0.85" />
      )}
      <ellipse cx="0" cy="4" rx="26" ry="7" fill="rgba(10, 14, 24, 0.55)" />
      <ellipse cx="0" cy="2" rx="22" ry="5" fill="rgba(117, 214, 176, 0.16)" />

      <g className="animate-sway">
        {/* Stage 1: Seed */}
        {plant.stage === 1 && (
          <g>
            <ellipse cx="0" cy="-2" rx="6" ry="4" fill="#C4A67A" />
            <circle cx="0" cy="-4" r="10" fill={colors.inner} opacity="0.16" />
          </g>
        )}

        {/* Stage 2: Sprout */}
        {plant.stage === 2 && (
          <g>
            <path d="M0 2 Q-2 -14 0 -24" stroke="#75D6B0" strokeWidth="3" strokeLinecap="round" fill="none" />
            <path d="M0 -18 Q-12 -24 -10 -13 Q-5 -10 0 -18 Z" fill="#75D6B0" />
            <path d="M0 -20 Q12 -28 11 -16 Q5 -13 0 -20 Z" fill="#9EE6C9" />
          </g>
        )}

        {/* Stage 3: Small Plant */}
        {plant.stage === 3 && (
          <g>
            <path d="M0 2 Q-2 -20 0 -38" stroke="#63C79F" strokeWidth="3.4" strokeLinecap="round" fill="none" />
            <path d="M0 -16 Q-18 -24 -14 -10 Q-7 -7 0 -16 Z" fill="#59BA94" />
            <path d="M0 -22 Q18 -30 15 -14 Q7 -11 0 -22 Z" fill="#75D6B0" />
            <path d="M0 -34 Q-12 -44 -7 -29 Q-2 -28 0 -34 Z" fill="#9EE6C9" />
            <path d="M0 -34 Q12 -44 7 -29 Q2 -28 0 -34 Z" fill="#75D6B0" />
          </g>
        )}

        {/* Stage 4: Growing Plant */}
        {plant.stage === 4 && (
          <g>
            <path d="M0 2 Q-3 -26 1 -52" stroke="#59BA94" strokeWidth="4" strokeLinecap="round" fill="none" />
            <path d="M0 -16 Q-22 -26 -17 -9 Q-8 -6 0 -16 Z" fill="#4BA884" />
            <path d="M0 -24 Q22 -34 18 -15 Q8 -12 0 -24 Z" fill="#75D6B0" />
            <path d="M0 -36 Q-18 -48 -13 -31 Q-5 -28 0 -36 Z" fill="#75D6B0" />
            <path d="M1 -40 Q17 -50 13 -33 Q5 -31 1 -40 Z" fill="#9EE6C9" />
            {/* Closed bud */}
            <path d="M1 -52 Q-7 -62 1 -68 Q9 -62 1 -52 Z" fill={colors.petal} opacity="0.88" />
          </g>
        )}

        {/* Stage 5: Mature Plant */}
        {plant.stage === 5 && (
          <g>
            <path d="M0 2 Q-4 -30 0 -64" stroke="#4FA884" strokeWidth="4.2" strokeLinecap="round" fill="none" />
            <path d="M0 -14 Q-24 -26 -18 -8 Q-9 -4 0 -14 Z" fill="#3F8E6F" />
            <path d="M0 -22 Q24 -34 18 -14 Q9 -10 0 -22 Z" fill="#59BA94" />
            <path d="M-1 -38 Q-20 -52 -15 -33 Q-6 -29 -1 -38 Z" fill="#75D6B0" />
            <path d="M0 -42 Q20 -56 15 -36 Q6 -32 0 -42 Z" fill="#9EE6C9" />
            {/* Opening blossom */}
            <circle cx="0" cy="-68" r="14" fill={colors.petal} opacity="0.22" />
            <path d="M0 -60 Q-11 -72 -4 -80 Q0 -73 0 -60 Z" fill={colors.petal} />
            <path d="M0 -60 Q11 -72 4 -80 Q0 -73 0 -60 Z" fill={colors.petal} />
            <circle cx="0" cy="-68" r="5" fill={colors.inner} />
          </g>
        )}

        {/* Stage 6: Blooming Flower */}
        {plant.stage === 6 && (
          <g>
            <path d="M0 2 Q-4 -36 0 -76" stroke="#4FA884" strokeWidth="4.5" strokeLinecap="round" fill="none" />
            <path d="M0 -16 Q-26 -28 -20 -8 Q-10 -4 0 -16 Z" fill="#3F8E6F" />
            <path d="M0 -26 Q26 -38 20 -16 Q10 -12 0 -26 Z" fill="#59BA94" />
            <path d="M-1 -44 Q-22 -58 -16 -36 Q-6 -32 -1 -44 Z" fill="#75D6B0" />
            <path d="M0 -48 Q22 -62 16 -40 Q6 -36 0 -48 Z" fill="#9EE6C9" />
            {/* Luminous halo */}
            <circle cx="0" cy="-82" r="24" fill={colors.petal} opacity="0.22" />
            {/* Petals */}
            {[0, 60, 120, 180, 240, 300].map(angle => (
              <ellipse
                key={angle}
                cx="0"
                cy="-94"
                rx="7.5"
                ry="15"
                fill={colors.petal}
                opacity="0.92"
                transform={`rotate(${angle}, 0, -82)`}
              />
            ))}
            <circle cx="0" cy="-82" r="7" fill={colors.inner} />
            <circle cx="0" cy="-82" r="3" fill="#FFFFFF" opacity="0.85" />
          </g>
        )}
      </g>
    </g>
  );
}

export default function GardenScene({ garden, compact = false, selectedPlantId, onSelectPlant }: Props) {
  const theme = GARDEN_THEMES[garden.selectedTheme] || GARDEN_THEMES.moonlight;
  const { customization } = garden;
  const butterflyColor = BUTTERFLY_COLORS[customization.butterflyId] || "#67DDEB";
  const visiblePlants = garden.plants.slice(0, 6);
  const slotX = [170, 275, 385, 505, 615, 725];
  const slotY = [322, 336, 316, 332, 318, 334];

  return (
    <div
      className={`garden-canvas ${compact ? "compact" : ""}`}
      style={{ background: theme.skyGradient }}
    >
      {/* Ambient radial light */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background: `radial-gradient(circle at 72% 24%, ${theme.ambientGlow}, transparent 52%)`
        }}
      />

      {!compact && (
        <div className="garden-hud-top">
          <div className="garden-pill">
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: theme.particleColor, boxShadow: `0 0 10px ${theme.particleColor}` }} />
            {theme.name} · Level {garden.gardenLevel}
          </div>
          <div className="garden-pill">
            {garden.plants.filter(p => p.stage === 6).length} Blooming · {garden.gardenPoints} Serenity Pts
          </div>
        </div>
      )}

      <svg
        viewBox="0 0 900 390"
        preserveAspectRatio="xMidYMid slice"
        style={{ width: "100%", height: compact ? 220 : 380, display: "block", position: "relative", zIndex: 2 }}
        role="img"
        aria-label="Interactive Mind Garden illustration"
      >
        <defs>
          <radialGradient id="celestialGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={theme.particleColor} stopOpacity="0.45" />
            <stop offset="100%" stopColor={theme.particleColor} stopOpacity="0" />
          </radialGradient>
          <linearGradient id="pondGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#67DDEB" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#A78BFA" stopOpacity="0.25" />
          </linearGradient>
        </defs>

        {/* Stars / Sky sparkles */}
        {[
          [90, 52], [185, 34], [260, 78], [340, 44], [460, 62], [560, 38], [645, 74], [810, 46]
        ].map(([sx, sy], idx) => (
          <circle
            key={idx}
            cx={sx}
            cy={sy}
            r={idx % 2 === 0 ? 1.7 : 1.1}
            fill="#F5F3FF"
            className="animate-firefly"
            style={{ animationDelay: `${idx * 0.45}s` }}
          />
        ))}

        {/* Moon or Sun */}
        <circle cx="715" cy="96" r="68" fill="url(#celestialGlow)" />
        {garden.selectedTheme === "sunrise" || garden.selectedTheme === "spring" ? (
          <g>
            <circle cx="715" cy="96" r="27" fill={garden.selectedTheme === "spring" ? "#F7E6A2" : "#F3C96B"} opacity="0.9" />
            <circle cx="715" cy="96" r="36" fill={garden.selectedTheme === "spring" ? "#75D6B0" : "#F3C96B"} opacity="0.18" />
          </g>
        ) : (
          <g>
            <circle cx="715" cy="96" r="24" fill="#F5F3FF" opacity="0.9" />
            <circle cx="725" cy="89" r="20" fill={garden.selectedTheme === "lavender" ? "#1d163b" : "#12162f"} />
          </g>
        )}

        {/* Rolling Hills */}
        <path d="M0 280 Q210 215 440 265 T900 245 L900 390 L0 390 Z" fill={theme.hillBack} opacity="0.85" />
        <path d="M0 305 Q280 260 540 300 T900 282 L900 390 L0 390 Z" fill={theme.hillFront} />
        <path d="M0 336 Q450 315 900 338 L900 390 L0 390 Z" fill={theme.groundColor} />

        {/* Selected Tree on Left */}
        <g transform="translate(86, 298)" className="animate-sway">
          <path d="M0 0 Q-4 -48 2 -96" stroke="#4D3D4A" strokeWidth="10" strokeLinecap="round" fill="none" />
          <path d="M0 -64 Q-24 -84 -38 -94" stroke="#4D3D4A" strokeWidth="5" strokeLinecap="round" fill="none" />
          <path d="M2 -72 Q26 -90 36 -102" stroke="#4D3D4A" strokeWidth="5" strokeLinecap="round" fill="none" />
          {customization.treeId === "tree-sakura" ? (
            <g opacity="0.92">
              <circle cx="-24" cy="-102" r="34" fill="#E9A6D5" opacity="0.72" />
              <circle cx="24" cy="-106" r="32" fill="#E9A6D5" opacity="0.78" />
              <circle cx="0" cy="-124" r="38" fill="#F4C2E4" opacity="0.85" />
            </g>
          ) : customization.treeId === "tree-pine" ? (
            <g opacity="0.92">
              <polygon points="0,-168 -42,-92 42,-92" fill="#2A6B66" />
              <polygon points="0,-140 -48,-68 48,-68" fill="#35857C" />
              <polygon points="0,-112 -52,-44 52,-44" fill="#429E92" />
            </g>
          ) : (
            <g opacity="0.9">
              <ellipse cx="0" cy="-108" rx="52" ry="38" fill="#2D6A62" />
              <ellipse cx="-26" cy="-94" rx="28" ry="26" fill="#3C877A" />
              <ellipse cx="28" cy="-92" rx="28" ry="26" fill="#4BA893" />
              <path d="M-38 -82 Q-40 -52 -36 -30" stroke="#75D6B0" strokeWidth="2.5" opacity="0.55" fill="none" />
              <path d="M36 -80 Q38 -52 34 -32" stroke="#75D6B0" strokeWidth="2.5" opacity="0.55" fill="none" />
            </g>
          )}
        </g>

        {/* Selected Decoration on Right */}
        {customization.decorId === "decor-pond" ? (
          <g transform="translate(795, 344)">
            <ellipse cx="0" cy="0" rx="56" ry="16" fill="url(#pondGrad)" stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" />
            <ellipse cx="-14" cy="-2" rx="18" ry="4" fill="rgba(255,255,255,0.2)" />
          </g>
        ) : customization.decorId === "decor-chimes" ? (
          <g transform="translate(808, 240)" className="animate-sway">
            <line x1="-20" y1="0" x2="20" y2="0" stroke="#A8ADC5" strokeWidth="3" strokeLinecap="round" />
            {[-12, -4, 4, 12].map((cx, i) => (
              <line key={cx} x1={cx} y1="0" x2={cx} y2={24 + (i % 2) * 10} stroke="#A78BFA" strokeWidth="2.5" />
            ))}
            <circle cx="0" cy="18" r="14" fill="rgba(167,139,250,0.18)" />
          </g>
        ) : (
          <g transform="translate(806, 304)">
            <rect x="-2" y="0" width="4" height="38" fill="#4D4A66" />
            <ellipse cx="0" cy="-6" rx="14" ry="17" fill="#F3C96B" opacity="0.88" />
            <circle cx="0" cy="-6" r="28" fill="#F3C96B" opacity="0.22" />
            <line x1="-12" y1="-6" x2="12" y2="-6" stroke="rgba(16,19,35,0.35)" strokeWidth="1.2" />
          </g>
        )}

        {/* Selected Stones */}
        <g transform="translate(120, 352)">
          {customization.stoneId === "stone-cairn" ? (
            <g>
              <ellipse cx="0" cy="0" rx="22" ry="8" fill="#5E6482" />
              <ellipse cx="0" cy="-9" rx="16" ry="6" fill="#7D84A6" />
              <ellipse cx="0" cy="-16" rx="11" ry="4.5" fill="#A8ADC5" />
            </g>
          ) : customization.stoneId === "stone-crystal" ? (
            <g>
              <polygon points="-14,4 -8,-20 2,-16 8,4" fill="#A78BFA" opacity="0.88" />
              <polygon points="2,4 10,-14 18,-6 16,4" fill="#67DDEB" opacity="0.78" />
              <circle cx="2" cy="-8" r="20" fill="#A78BFA" opacity="0.18" />
            </g>
          ) : (
            <g>
              <ellipse cx="-14" cy="2" rx="13" ry="6" fill="#5E6482" />
              <ellipse cx="4" cy="4" rx="10" ry="5" fill="#7D84A6" />
              <ellipse cx="18" cy="1" rx="8" ry="4" fill="#6D7394" />
            </g>
          )}
        </g>

        {/* Selected Small Plants */}
        {[220, 445, 670].map((px, i) => (
          <g key={px} transform={`translate(${px}, 356)`} opacity="0.88">
            {customization.plantId === "plant-bamboo" ? (
              <g>
                <line x1="-4" y1="0" x2="-4" y2="-28" stroke="#75D6B0" strokeWidth="3" />
                <line x1="4" y1="0" x2="4" y2="-22" stroke="#59BA94" strokeWidth="3" />
              </g>
            ) : customization.plantId === "plant-clover" ? (
              <g>
                <circle cx="-5" cy="-5" r="4.5" fill="#75D6B0" />
                <circle cx="5" cy="-5" r="4.5" fill="#67DDEB" opacity="0.85" />
                <circle cx="0" cy="-10" r="4.5" fill="#9EE6C9" />
              </g>
            ) : (
              <g>
                <path d="M0 0 Q-12 -14 -16 -6" stroke="#75D6B0" strokeWidth="2.4" fill="none" strokeLinecap="round" />
                <path d="M0 0 Q0 -18 2 -10" stroke="#9EE6C9" strokeWidth="2.4" fill="none" strokeLinecap="round" />
                <path d="M0 0 Q12 -14 16 -6" stroke="#59BA94" strokeWidth="2.4" fill="none" strokeLinecap="round" />
              </g>
            )}
          </g>
        ))}

        {/* Interactive Plants */}
        {visiblePlants.map((plant, idx) => (
          <PlantIllustration
            key={plant.id}
            plant={plant}
            x={slotX[idx % slotX.length]}
            y={slotY[idx % slotY.length]}
            flowerId={customization.flowerId}
            selected={selectedPlantId === plant.id}
            onClick={onSelectPlant ? () => onSelectPlant(plant.id) : undefined}
          />
        ))}

        {/* Floating Butterflies */}
        <g className="animate-float" transform="translate(310, 175)">
          <ellipse cx="-6" cy="-2" rx="7" ry="5" fill={butterflyColor} opacity="0.88" transform="rotate(-20 -6 -2)" />
          <ellipse cx="6" cy="-2" rx="7" ry="5" fill={butterflyColor} opacity="0.88" transform="rotate(20 6 -2)" />
          <ellipse cx="-4" cy="4" rx="5" ry="3.5" fill={butterflyColor} opacity="0.65" />
          <ellipse cx="4" cy="4" rx="5" ry="3.5" fill={butterflyColor} opacity="0.65" />
        </g>

        <g className="animate-float" style={{ animationDelay: "1.8s" }} transform="translate(570, 155) scale(0.85)">
          <ellipse cx="-6" cy="-2" rx="7" ry="5" fill={butterflyColor} opacity="0.85" transform="rotate(-20 -6 -2)" />
          <ellipse cx="6" cy="-2" rx="7" ry="5" fill={butterflyColor} opacity="0.85" transform="rotate(20 6 -2)" />
          <ellipse cx="-4" cy="4" rx="5" ry="3.5" fill={butterflyColor} opacity="0.6" />
          <ellipse cx="4" cy="4" rx="5" ry="3.5" fill={butterflyColor} opacity="0.6" />
        </g>

        {/* Ambient fireflies / particles */}
        {[
          [240, 230], [420, 195], [530, 240], [660, 200], [360, 255]
        ].map(([fx, fy], idx) => (
          <motion.circle
            key={idx}
            cx={fx}
            cy={fy}
            r="2.6"
            fill={theme.particleColor}
            animate={{ opacity: [0.25, 0.95, 0.25], y: [0, -8, 0] }}
            transition={{ duration: 3.5 + idx * 0.5, repeat: Infinity, ease: "easeInOut" }}
          />
        ))}
      </svg>
    </div>
  );
}
