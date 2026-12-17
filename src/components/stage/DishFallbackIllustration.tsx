import type { Dish3DMetadata, LightingPresetId, StageRenderStatus } from '../../types/domain';

export interface DishFallbackIllustrationProps {
  dish: Dish3DMetadata;
  lightingPreset: LightingPresetId;
  status: StageRenderStatus;
  errorMessage: string | null;
  onRetry3D?: () => void;
}

/**
 * Illustrated inline SVG fallback plates rendered when WebGL is unavailable
 * (?webgl=fallback or restricted GPU) or during context loss.
 * Preserves culinary art direction, daylight/candlelight ambiance adaptation,
 * explicit diagnostic messaging, and interactive hotspot overlay compatibility.
 */
export function DishFallbackIllustration({
  dish,
  lightingPreset,
  status,
  errorMessage,
  onRetry3D,
}: DishFallbackIllustrationProps) {
  const isCandlelight = lightingPreset === 'candlelight';
  const isContextLost = status === 'context-lost';
  const strokeMain = isCandlelight ? '#D4A85F' : '#231710';
  const shadowFill = isCandlelight ? '#0A0604' : '#231710';
  const shadowOpacity = isCandlelight ? 0.62 : 0.16;

  return (
    <div
      className="stage-fallback-wrap"
      data-testid="webgl-fallback"
      data-fallback-dish={dish.id}
    >
      <div
        className="stage-diagnostic-banner"
        role="status"
        aria-live="polite"
        data-testid="webgl-fallback-banner"
      >
        <div className="stage-diagnostic-text">
          <strong>{isContextLost ? '3D Context Paused' : 'Illustrated Plate Mode'}</strong>
          {errorMessage ??
            'Interactive WebGL hardware acceleration is unavailable in this browser session. You are viewing our archival illustrated plate with full dish switching, ambiance preview, and tasting notes.'}
        </div>
        {onRetry3D && (
          <button
            type="button"
            className="btn-ghost"
            style={{ minHeight: '34px', padding: '5px 12px', fontSize: '0.7rem' }}
            onClick={onRetry3D}
          >
            {isContextLost ? 'Restore 3D Table' : 'Retry 3D View'}
          </button>
        )}
      </div>

      <div className="stage-fallback-illustration">
        {dish.id === 'tagliatelle-al-tartufo' && (
          <svg
            className="stage-fallback-svg"
            data-testid="dish-fallback-svg"
            viewBox="0 0 360 250"
            fill="none"
            role="img"
            aria-label="Illustrated plate of Tagliatelle al Tartufo in a speckled ceramic stoneware bowl"
          >
            <ellipse cx="180" cy="206" rx="118" ry="22" fill={shadowFill} opacity={shadowOpacity} />
            {/* Hand-thrown stoneware bowl */}
            <path
              d="M68 126C68 178 112 204 180 204C248 204 292 178 292 126H68Z"
              fill={isCandlelight ? '#D8CCB8' : '#EFE5D3'}
              stroke={strokeMain}
              strokeWidth="3"
            />
            {/* Stoneware mineral speckles */}
            <circle cx="112" cy="168" r="1.8" fill="#5C4334" opacity="0.65" />
            <circle cx="148" cy="184" r="1.5" fill="#5C4334" opacity="0.6" />
            <circle cx="218" cy="176" r="1.8" fill="#5C4334" opacity="0.65" />
            <circle cx="250" cy="156" r="1.6" fill="#5C4334" opacity="0.6" />
            {/* Bowl interior & terracotta rim stripe */}
            <ellipse
              cx="180"
              cy="126"
              rx="112"
              ry="28"
              fill="#FAF6EE"
              stroke="#A84A28"
              strokeWidth="3.5"
            />
            {/* Golden egg-yolk tagliatelle nest */}
            <path
              d="M94 124C112 72 248 72 266 124C240 139 120 139 94 124Z"
              fill="#E2BE6B"
              stroke="#8F5E1E"
              strokeWidth="2.4"
            />
            <path
              d="M108 119C132 82 228 82 252 119M120 126C146 95 214 95 240 126M136 112C156 92 204 92 224 112"
              stroke="#B8832A"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path
              d="M116 113C144 92 216 92 244 113"
              stroke="#F7E4A6"
              strokeWidth="2"
              strokeLinecap="round"
              opacity="0.85"
            />
            {/* Shaved Norcia black winter truffle discs */}
            <g transform="rotate(-14 148 94)">
              <ellipse cx="148" cy="94" rx="19" ry="10" fill="#231710" stroke="#9A8876" strokeWidth="1.2" />
              <path d="M137 94C144 90 152 98 159 93" stroke="#9A8876" strokeWidth="0.9" opacity="0.7" />
            </g>
            <g transform="rotate(18 206 90)">
              <ellipse cx="206" cy="90" rx="18" ry="9.5" fill="#2E1E16" stroke="#9A8876" strokeWidth="1.2" />
              <path d="M196 90C202 86 210 93 216 89" stroke="#9A8876" strokeWidth="0.9" opacity="0.7" />
            </g>
            <g transform="rotate(4 176 110)">
              <ellipse cx="176" cy="110" rx="15" ry="8" fill="#231710" stroke="#9A8876" strokeWidth="1.1" />
            </g>
            {/* Grated Parmigiano flecks */}
            <circle cx="132" cy="108" r="2" fill="#FAF6EE" />
            <circle cx="164" cy="86" r="2.2" fill="#FAF6EE" />
            <circle cx="192" cy="103" r="2" fill="#FAF6EE" />
            <circle cx="222" cy="106" r="2.1" fill="#FAF6EE" />
            {/* Sweet basil crown */}
            <path d="M170 76C177 52 204 52 200 72C190 80 176 82 170 76Z" fill="#4F5D44" stroke="#231710" strokeWidth="1.5" />
            <path d="M172 75C180 68 188 64 196 63" stroke="#A6C18E" strokeWidth="1.2" strokeLinecap="round" />
          </svg>
        )}

        {dish.id === 'pizza-margherita' && (
          <svg
            className="stage-fallback-svg"
            data-testid="dish-fallback-svg"
            viewBox="0 0 360 250"
            fill="none"
            role="img"
            aria-label="Illustrated plate of Pizza Margherita Napoletana on an olive-wood peel"
          >
            <ellipse cx="168" cy="194" rx="126" ry="28" fill={shadowFill} opacity={shadowOpacity} />
            {/* Olive-wood paddle peel + handle */}
            <path
              d="M44 134C44 90 100 60 166 60C226 60 276 84 286 120L334 112C342 111 348 117 348 125V137C348 145 342 151 334 150L286 146C274 182 226 206 166 206C100 206 44 178 44 134Z"
              fill="#A87442"
              stroke={strokeMain}
              strokeWidth="2.8"
            />
            <circle cx="330" cy="131" r="6" fill={isCandlelight ? '#231710' : '#EFE5D3'} stroke={strokeMain} strokeWidth="1.6" />
            {/* Blistered Neapolitan cornicione crust */}
            <ellipse cx="166" cy="130" rx="106" ry="60" fill="#D5A264" stroke="#231710" strokeWidth="3" />
            {/* Leopard-spot wood-fired blisters */}
            <ellipse cx="82" cy="112" rx="9" ry="5" transform="rotate(-24 82 112)" fill="#2B180E" />
            <ellipse cx="122" cy="79" rx="10" ry="4.5" transform="rotate(-8 122 79)" fill="#231710" />
            <ellipse cx="222" cy="84" rx="10" ry="4.5" transform="rotate(14 222 84)" fill="#2B180E" />
            <ellipse cx="256" cy="132" rx="7" ry="11" fill="#231710" />
            <ellipse cx="196" cy="182" rx="11" ry="4.5" fill="#2B180E" />
            <ellipse cx="106" cy="172" rx="9" ry="4.5" transform="rotate(18 106 172)" fill="#231710" />
            {/* San Marzano crushed tomato pool */}
            <ellipse cx="166" cy="130" rx="84" ry="45" fill="#B02A1E" stroke="#8A1E15" strokeWidth="2" />
            {/* Melted fior di latte mozzarella puddles */}
            <ellipse cx="132" cy="116" rx="22" ry="12" fill="#FAF4E6" />
            <ellipse cx="196" cy="114" rx="20" ry="11" fill="#FAF4E6" />
            <ellipse cx="152" cy="148" rx="24" ry="13" fill="#FAF4E6" />
            <ellipse cx="208" cy="144" rx="18" ry="11" fill="#FAF4E6" />
            <ellipse cx="166" cy="126" rx="16" ry="10" fill="#FAF4E6" />
            {/* Fresh sweet basil leaves */}
            <path d="M156 126C162 110 182 110 179 124C172 132 162 133 156 126Z" fill="#3F662B" stroke="#231710" strokeWidth="1.2" />
            <path d="M126 116C128 106 142 106 140 116C135 120 129 121 126 116Z" fill="#4F5D44" />
            <path d="M194 142C198 132 212 133 209 143C203 147 198 147 194 142Z" fill="#3F662B" />
          </svg>
        )}

        {dish.id === 'tiramisu-della-casa' && (
          <svg
            className="stage-fallback-svg"
            data-testid="dish-fallback-svg"
            viewBox="0 0 360 250"
            fill="none"
            role="img"
            aria-label="Illustrated plate of Tiramisu della Casa in a fluted ivory porcelain pedestal coupe with brass spoon"
          >
            <ellipse cx="176" cy="208" rx="112" ry="20" fill={shadowFill} opacity={shadowOpacity} />
            {/* Fluted porcelain saucer */}
            <ellipse cx="176" cy="190" rx="108" ry="26" fill="#EFE5D3" stroke={strokeMain} strokeWidth="2.4" />
            {/* Pedestal foot & coupe bowl */}
            <path d="M142 184L154 162H198L210 184H142Z" fill="#FAF6EE" stroke={strokeMain} strokeWidth="2.2" />
            <path
              d="M96 128C96 158 130 172 176 172C222 172 256 158 256 128H96Z"
              fill="#FAF6EE"
              stroke={strokeMain}
              strokeWidth="2.6"
            />
            {/* Layered Tiramisu square cut */}
            <rect x="116" y="76" width="120" height="72" rx="4" fill="#F4E9D2" stroke="#231710" strokeWidth="2.4" />
            {/* Espresso-soaked savoiardi strata */}
            <rect x="117" y="102" width="118" height="14" fill="#4A2A1B" />
            <rect x="117" y="130" width="118" height="14" fill="#3D2216" />
            {/* Mascarpone cream wave highlights */}
            <path d="M124 94C138 89 152 97 166 93C180 89 194 97 208 93C218 90 224 94 228 94" stroke="#E6D2AB" strokeWidth="2" />
            {/* Velvet Dutch-process cocoa cap */}
            <path
              d="M112 78H240V65C240 60 235 56 229 56H123C117 56 112 60 112 65V78Z"
              fill="#462517"
              stroke="#231710"
              strokeWidth="2"
            />
            {/* Three roasted espresso beans */}
            <ellipse cx="160" cy="54" rx="10" ry="5.5" transform="rotate(-12 160 54)" fill="#231710" stroke="#D4A85F" strokeWidth="1.2" />
            <ellipse cx="180" cy="51" rx="10" ry="5.5" transform="rotate(8 180 51)" fill="#231710" stroke="#D4A85F" strokeWidth="1.2" />
            <ellipse cx="198" cy="55" rx="9" ry="5" transform="rotate(20 198 55)" fill="#231710" stroke="#D4A85F" strokeWidth="1.2" />
            {/* Burnished brass tasting spoon */}
            <path d="M242 184L296 146" stroke="#C59B4E" strokeWidth="6" strokeLinecap="round" />
            <ellipse cx="236" cy="188" rx="14" ry="7" transform="rotate(-32 236 188)" fill="#C59B4E" stroke="#6E4E1B" strokeWidth="1.5" />
          </svg>
        )}

        {dish.id === 'espresso-cannolo' && (
          <svg
            className="stage-fallback-svg"
            data-testid="dish-fallback-svg"
            viewBox="0 0 360 250"
            fill="none"
            role="img"
            aria-label="Illustrated plate of Porcelain Espresso Demitasse and Sicilian Cannolo with Bronte pistachio"
          >
            <ellipse cx="176" cy="204" rx="124" ry="22" fill={shadowFill} opacity={shadowOpacity} />
            {/* Porcelain saucer with terracotta kiln rim */}
            <ellipse cx="136" cy="182" rx="76" ry="22" fill="#EFE5D3" stroke={strokeMain} strokeWidth="2.4" />
            <ellipse cx="136" cy="182" rx="64" ry="16" stroke="#A84A28" strokeWidth="2" />
            {/* Fluted porcelain demitasse cup */}
            <path
              d="M84 96H184V146C184 168 164 180 134 180C104 180 84 168 84 146V96Z"
              fill="#FAF6EE"
              stroke={strokeMain}
              strokeWidth="2.6"
            />
            <path d="M88 112H180" stroke="#A84A28" strokeWidth="3.2" />
            <path d="M184 110C208 110 208 148 184 148" stroke="#FAF6EE" strokeWidth="7" strokeLinecap="round" />
            <path d="M184 110C208 110 208 148 184 148" stroke={strokeMain} strokeWidth="2.4" strokeLinecap="round" fill="none" />
            {/* Tiger-stripe espresso crema */}
            <ellipse cx="134" cy="96" rx="50" ry="14" fill="#A6652E" stroke="#231710" strokeWidth="2" />
            <ellipse cx="134" cy="96" rx="34" ry="8" fill="#C98B4D" opacity="0.8" />
            <path d="M114 96C124 91 144 101 154 95" stroke="#4D2612" strokeWidth="2" strokeLinecap="round" />
            {/* Gentle rising steam wisps */}
            <path d="M120 74C118 58 130 56 128 40" stroke={isCandlelight ? '#D4A85F' : '#8C725B'} strokeWidth="2.2" strokeLinecap="round" opacity="0.72" />
            <path d="M144 76C142 60 154 58 152 42" stroke={isCandlelight ? '#D4A85F' : '#8C725B'} strokeWidth="2.2" strokeLinecap="round" opacity="0.6" />
            {/* Cannolo Siciliano */}
            <g transform="rotate(-18 256 164)">
              <rect x="200" y="142" width="112" height="44" rx="18" fill="#B56E32" stroke="#231710" strokeWidth="2.6" />
              <path d="M222 146C240 156 266 156 286 146" stroke="#7F4118" strokeWidth="2" />
              <circle cx="200" cy="164" r="18" fill="#FBF6EC" stroke="#231710" strokeWidth="2" />
              <circle cx="312" cy="164" r="18" fill="#FBF6EC" stroke="#231710" strokeWidth="2" />
              {/* Bronte pistachio & candied orange peel */}
              <circle cx="195" cy="158" r="3.6" fill="#4F5D44" />
              <circle cx="203" cy="168" r="3.4" fill="#6B8C42" />
              <rect x="192" y="166" width="5" height="5" fill="#D97224" />
              <circle cx="314" cy="158" r="3.6" fill="#6B8C42" />
              <circle cx="308" cy="170" r="3.4" fill="#4F5D44" />
              <rect x="315" y="165" width="5" height="5" fill="#D97224" />
            </g>
          </svg>
        )}

        <p className="stage-fallback-caption">
          {dish.title} · {isCandlelight ? 'Lume di Candela' : 'Pomeriggio'} Plate Study
        </p>
      </div>
    </div>
  );
}
