import type { MenuCourseFolio, PrintEraId } from '../../types/domain';

interface EraProp {
  era: PrintEraId;
}

/**
 * Era-adaptive corner ornaments positioned strictly in the folio frame margins.
 * - belle-epoque: Engraved acanthus scroll flourishes (34×34, #B68945 brass)
 * - art-deco: Stepped architectural ziggurat brackets (28×28, #231710 + #B68945)
 * - mid-century: Hand-cut woodblock terracotta diamond stamps (16×16, #A84A28 + #231710)
 */
export function FolioCorners({ era }: EraProp) {
  const positions = ['tl', 'tr', 'bl', 'br'] as const;

  if (era === 'belle-epoque') {
    return (
      <>
        {positions.map((pos) => (
          <svg
            key={pos}
            className={`folio-corner folio-corner--${pos}`}
            viewBox="0 0 40 40"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.35"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M2 38V6C2 3.8 3.8 2 6 2H38" />
            <path d="M8 30C8 18 14 10 30 8" />
            <path d="M8 18C12 18 18 12 18 8" />
            <path d="M13 26C14 19 19 14 26 13" strokeOpacity="0.65" />
            <circle cx="13" cy="13" r="2.1" fill="currentColor" />
          </svg>
        ))}
      </>
    );
  }

  if (era === 'art-deco') {
    return (
      <>
        {positions.map((pos) => (
          <svg
            key={pos}
            className={`folio-corner folio-corner--${pos}`}
            viewBox="0 0 32 32"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M2 30V10H10V2H30" />
            <path d="M6 30V14H14V6H30" stroke="#B68945" strokeWidth="1.25" />
            <rect x="3" y="3" width="4" height="4" fill="#B68945" stroke="none" />
          </svg>
        ))}
      </>
    );
  }

  // mid-century (1958 Trattoria Woodblock)
  return (
    <>
      {positions.map((pos) => (
        <svg
          key={pos}
          className={`folio-corner folio-corner--${pos}`}
          viewBox="0 0 20 20"
          fill="none"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M10 1L19 10L10 19L1 10Z" fill="#A84A28" />
          <path d="M10 5L15 10L10 15L5 10Z" fill="#231710" />
          <circle cx="10" cy="10" r="1.6" fill="#FAF6EE" />
        </svg>
      ))}
    </>
  );
}

/**
 * Era-adaptive horizontal ornamental divider placed under folio/course headings.
 */
export function EraDivider({ era }: EraProp) {
  if (era === 'belle-epoque') {
    return (
      <div className="era-divider" aria-hidden="true">
        <svg width="240" height="20" viewBox="0 0 240 20" fill="none" focusable="false">
          <line x1="4" y1="10" x2="88" y2="10" stroke="#B68945" strokeWidth="0.95" />
          <line x1="152" y1="10" x2="236" y2="10" stroke="#B68945" strokeWidth="0.95" />
          <path
            d="M94 10C103 3 111 3 120 10C129 3 137 3 146 10C137 17 129 17 120 10C111 17 103 17 94 10Z"
            stroke="#6B2328"
            strokeWidth="1.15"
          />
          <circle cx="120" cy="10" r="2.3" fill="#B68945" />
          <circle cx="88" cy="10" r="1.3" fill="#B68945" />
          <circle cx="152" cy="10" r="1.3" fill="#B68945" />
        </svg>
      </div>
    );
  }

  if (era === 'art-deco') {
    return (
      <div className="era-divider" aria-hidden="true">
        <svg width="260" height="22" viewBox="0 0 260 22" fill="none" focusable="false">
          <line x1="0" y1="15" x2="98" y2="15" stroke="#231710" strokeWidth="1.5" />
          <line x1="162" y1="15" x2="260" y2="15" stroke="#231710" strokeWidth="1.5" />
          <line x1="16" y1="19" x2="104" y2="19" stroke="#B68945" strokeWidth="0.95" />
          <line x1="156" y1="19" x2="244" y2="19" stroke="#B68945" strokeWidth="0.95" />
          <path d="M108 16L130 3L152 16" stroke="#231710" strokeWidth="1.5" />
          <path d="M118 16L130 8.5L142 16" stroke="#B68945" strokeWidth="1.25" />
          <line x1="130" y1="3" x2="130" y2="16" stroke="#B68945" strokeWidth="1.1" />
        </svg>
      </div>
    );
  }

  // mid-century (1958 2-plate letterpress rule with terracotta diamond)
  return (
    <div className="era-divider" aria-hidden="true">
      <svg width="260" height="16" viewBox="0 0 260 16" fill="none" focusable="false">
        <line x1="0" y1="8" x2="112" y2="8" stroke="#231710" strokeWidth="1.8" />
        <line x1="148" y1="8" x2="260" y2="8" stroke="#231710" strokeWidth="1.8" />
        <line x1="20" y1="11.5" x2="108" y2="11.5" stroke="#A84A28" strokeWidth="0.9" />
        <line x1="152" y1="11.5" x2="240" y2="11.5" stroke="#A84A28" strokeWidth="0.9" />
        <path d="M130 2L137 8L130 14L123 8Z" fill="#A84A28" />
        <circle cx="130" cy="8" r="1.8" fill="#FAF6EE" />
      </svg>
    </div>
  );
}

/**
 * Hand-cut 2-color linocut culinary vignettes (72×58px) for the 5 authentic menu folios.
 */
export function CourseVignette({
  motif,
}: {
  motif: MenuCourseFolio['vignetteMotif'];
}) {
  return (
    <svg
      className="course-vignette"
      width="72"
      height="58"
      viewBox="0 0 72 58"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="2" y="2" width="68" height="54" rx="2" fill="#EFE5D3" stroke="#231710" strokeWidth="1.8" />

      {motif === 'olive' && (
        <>
          {/* Ceramic burrata plate & rustic bread + olive sprig */}
          <ellipse cx="36" cy="42" rx="22" ry="7.5" fill="#FAF6EE" stroke="#231710" strokeWidth="1.7" />
          <ellipse cx="34" cy="39" rx="11" ry="6" fill="#FAF6EE" stroke="#A84A28" strokeWidth="1.6" />
          <path d="M27 38C30 35 38 35 41 38" stroke="#231710" strokeWidth="1.2" strokeLinecap="round" />
          {/* Olive branch */}
          <path d="M13 24C22 19 36 15 57 17" stroke="#231710" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M18 22C16 14 23 10 27 14C24 19 21 22 18 22Z" fill="#4F5D44" />
          <path d="M35 17C37 10 45 9 47 14C43 18 39 19 35 17Z" fill="#4F5D44" />
          <path d="M46 18C49 23 55 24 58 20C54 17 50 16 46 18Z" fill="#4F5D44" />
          <circle cx="29" cy="21" r="2.8" fill="#231710" />
          <circle cx="43" cy="22" r="2.6" fill="#A84A28" />
        </>
      )}

      {motif === 'wheat' && (
        <>
          {/* Striped stoneware pasta bowl, twirled tagliatelle & woodblock fork */}
          <path d="M14 34C14 44 23 49 36 49C49 49 58 44 58 34H14Z" fill="#231710" />
          <path d="M18 38H54" stroke="#F6EFE2" strokeWidth="1.5" strokeDasharray="4 3" />
          <path d="M20 32C24 22 48 22 52 32" stroke="#A84A28" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M25 31C28 25 44 25 47 31" stroke="#231710" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="31" cy="26" r="1.8" fill="#231710" />
          <circle cx="39" cy="24" r="1.8" fill="#231710" />
          <path d="M44 10L38 24M48 11L42 25M52 13L45 25" stroke="#231710" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M49 18L59 7" stroke="#A84A28" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M15 24C15 17 22 14 26 17C23 22 19 25 15 24Z" fill="#4F5D44" />
        </>
      )}

      {motif === 'rosemary' && (
        <>
          {/* Brick wood-fired oven arch + copper braising pan + rosemary sprig */}
          <path d="M14 45V27C14 16 24 10 36 10C48 10 58 16 58 27V45H14Z" fill="#231710" />
          <path d="M23 45V30C23 23 29 18 36 18C43 18 49 23 49 30V45H23Z" fill="#A84A28" />
          <path d="M28 45C29 36 33 31 36 27C39 32 43 36 44 45H28Z" fill="#FAF6EE" />
          <line x1="10" y1="46" x2="62" y2="46" stroke="#231710" strokeWidth="2" />
          {/* Rosemary needles */}
          <path d="M11 19L23 11" stroke="#4F5D44" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M14 14L15 18M18 11L19 15M56 16L62 11" stroke="#4F5D44" strokeWidth="1.6" strokeLinecap="round" />
        </>
      )}

      {motif === 'espresso' && (
        <>
          {/* Octagonal Italian stovetop moka pot + curled steam + cannolo */}
          <path d="M24 27H42L45 48H21L24 27Z" fill="#231710" />
          <path d="M22 15H44L41 27H25L22 15Z" fill="#A84A28" stroke="#231710" strokeWidth="1.4" />
          <path d="M26 15L33 10L40 15" fill="#231710" />
          <path d="M44 17C50 17 51 24 45 25" stroke="#231710" strokeWidth="2" fill="none" />
          <path d="M22 17L17 20" stroke="#231710" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="33" y1="15" x2="33" y2="48" stroke="#FAF6EE" strokeWidth="1.1" strokeOpacity="0.65" />
          {/* Steam wisps */}
          <path d="M51 14C51 10 55 10 55 6" stroke="#231710" strokeWidth="1.3" strokeLinecap="round" />
          <path d="M56 16C56 12 60 12 60 8" stroke="#A84A28" strokeWidth="1.3" strokeLinecap="round" />
          {/* Mini cannolo accent */}
          <rect x="46" y="40" width="16" height="7" rx="3" fill="#A84A28" stroke="#231710" strokeWidth="1.2" />
          <circle cx="46" cy="43.5" r="2.2" fill="#FAF6EE" />
          <circle cx="62" cy="43.5" r="2.2" fill="#FAF6EE" />
        </>
      )}

      {motif === 'amphora' && (
        <>
          {/* Straw-wrapped Chianti fiasco carafe + stemmed wine coupe */}
          <path d="M25 11H31V20C36 23 39 29 39 36C39 43 34 48 28 48C22 48 17 43 17 36C17 29 20 23 25 20V11Z" fill="#6B2328" stroke="#231710" strokeWidth="1.5" />
          {/* Straw basket hatch */}
          <path d="M17.5 34H38.5M18 39H38M20 44H36" stroke="#EFE5D3" strokeWidth="1.3" />
          <path d="M23 33L21 46M28 33V47M33 33L35 46" stroke="#EFE5D3" strokeWidth="1.1" />
          {/* Stemmed wine glass */}
          <path d="M46 21H59L57 31C56 34 54 35 52.5 35C51 35 49 34 48 31L46 21Z" fill="#FAF6EE" stroke="#231710" strokeWidth="1.5" />
          <path d="M47.5 26H57.5L56.5 31C55.5 33.5 54 34.5 52.5 34.5C51 34.5 49.5 33.5 48.5 31L47.5 26Z" fill="#6B2328" />
          <line x1="52.5" y1="35" x2="52.5" y2="47" stroke="#231710" strokeWidth="1.6" />
          <line x1="47" y1="47" x2="58" y2="47" stroke="#231710" strokeWidth="1.8" />
        </>
      )}
    </svg>
  );
}

/**
 * Centered engraved compass/fleuron ornament for the Menu Empty Filter/Search state.
 */
export function EmptyMenuOrnament() {
  return (
    <svg
      width="64"
      height="64"
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="32" cy="32" r="28" stroke="#7D5B24" strokeWidth="1.2" strokeDasharray="3 3" />
      <circle cx="32" cy="32" r="22" stroke="#231710" strokeWidth="1.2" />
      <path d="M32 10L36 28L54 32L36 36L32 54L28 36L10 32L28 28L32 10Z" stroke="#7D5B24" strokeWidth="1.3" fill="#EFE5D3" />
      <circle cx="32" cy="32" r="3.5" fill="#A84A28" />
    </svg>
  );
}

/**
 * Est. 1958 Bellavista Circular Letterpress Seal for Hero Colophon & Reservation Card.
 */
export function ColophonSeal() {
  return (
    <svg
      width="52"
      height="52"
      viewBox="0 0 56 56"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="28" cy="28" r="26" stroke="#231710" strokeWidth="1.5" />
      <circle cx="28" cy="28" r="22" stroke="#B68945" strokeWidth="1" />
      <path d="M18 28H38" stroke="#B68945" strokeWidth="0.9" />
      <text
        x="28"
        y="24"
        textAnchor="middle"
        fill="#231710"
        fontSize="8.5"
        fontWeight="700"
        letterSpacing="1.6"
        fontFamily="Avenir Next, Optima, sans-serif"
      >
        EST.
      </text>
      <text
        x="28"
        y="37"
        textAnchor="middle"
        fill="#A84A28"
        fontSize="11.5"
        fontWeight="700"
        letterSpacing="1.2"
        fontFamily="Didot, Georgia, serif"
      >
        1958
      </text>
    </svg>
  );
}
