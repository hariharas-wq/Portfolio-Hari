/**
 * Cartoon Hari for the game: swept-up hair, dark rectangular glasses, short beard,
 * maroon tee with a sparkle, bead necklace and a black watch on the waving arm.
 * Animated in CSS (globals.css, "Game"): bob, blink, wave, and a moving mouth while talking.
 */
export default function Avatar({ talking = false, waving = true, size = 220 }: { talking?: boolean; waving?: boolean; size?: number }) {
  const beads = Array.from({ length: 15 }, (_, i) => {
    const t = i / 14; // along a U from the left of the collar to the right
    const x = 91 + 38 * t;
    const y = 186 + Math.sin(t * Math.PI) * 40;
    return <circle key={i} cx={x} cy={y} r={2.3} />;
  });
  return (
    <div className={`avatar ${talking ? "is-talking" : ""} ${waving ? "is-waving" : ""}`} style={{ width: size }} aria-hidden>
      <svg viewBox="0 0 220 260" className="avatar__svg">
        <defs>
          <linearGradient id="av-shirt" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#6a3333" />
            <stop offset="1" stopColor="#3f1f22" />
          </linearGradient>
          <linearGradient id="av-skin" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#c08560" />
            <stop offset="1" stopColor="#9a6143" />
          </linearGradient>
          <clipPath id="av-frame">
            <rect x="0" y="0" width="220" height="260" />
          </clipPath>
        </defs>

        <g clipPath="url(#av-frame)">
          <g className="avatar__body">
            {/* shirt and neck */}
            <path d="M26 262 C28 206 62 186 110 183 C158 186 192 206 194 262 Z" fill="url(#av-shirt)" />
            <path d="M94 150 h32 v30 c0 10 -32 10 -32 0 Z" fill="#8f5a3e" />
            <path d="M86 184 C96 200 124 200 134 184 C126 190 94 190 86 184 Z" fill="#7d4c34" />
            {/* sparkle on the tee */}
            <path d="M156 212 l2.2 7 7 2.2 -7 2.2 -2.2 7 -2.2 -7 -7 -2.2 7 -2.2 Z" fill="#f3e9e0" opacity="0.9" />
            {/* bead necklace */}
            <g fill="#1c1716">{beads}</g>
            <path d="M110 226 l4 5 -4 6 -4 -6 Z" fill="#2a2120" />

            {/* head */}
            <ellipse cx="66" cy="116" rx="7" ry="12" fill="#a86d4d" />
            <ellipse cx="154" cy="116" rx="7" ry="12" fill="#a86d4d" />
            <path d="M66 104 C66 70 86 58 110 58 C134 58 154 70 154 104 C154 142 138 168 110 168 C82 168 66 142 66 104 Z" fill="url(#av-skin)" />
            {/* beard and moustache */}
            <path d="M68 122 C70 156 90 170 110 170 C130 170 150 156 152 122 C146 144 132 154 110 154 C88 154 74 144 68 122 Z" fill="#241713" opacity="0.62" />
            <path d="M95 141 Q110 134 125 141 Q110 145 95 141 Z" fill="#241713" opacity="0.8" />
            {/* mouth: a smile, swapped for an open mouth while talking */}
            <path className="avatar__smile" d="M100 148 Q110 156 120 148" stroke="#3b1a14" strokeWidth="2.6" fill="none" strokeLinecap="round" />
            <ellipse className="avatar__talk" cx="110" cy="150" rx="7" ry="4.5" fill="#3b1410" />
            {/* nose */}
            <path d="M110 112 Q106 127 110 131 Q114 132 117 129" stroke="#7f4c33" strokeWidth="2" fill="none" strokeLinecap="round" />
            {/* eyes (blink) */}
            <g className="avatar__eyes" fill="#1a1210">
              <circle cx="88" cy="112" r="3.8" />
              <circle cx="132" cy="112" r="3.8" />
            </g>
            {/* eyebrows */}
            <path d="M76 96 Q88 89 101 95" stroke="#16110f" strokeWidth="4.2" fill="none" strokeLinecap="round" />
            <path d="M119 95 Q132 89 144 96" stroke="#16110f" strokeWidth="4.2" fill="none" strokeLinecap="round" />
            {/* glasses */}
            <g stroke="#111114" strokeWidth="3.4" fill="rgba(200,230,255,0.08)">
              <rect x="72" y="101" width="31" height="22" rx="7" />
              <rect x="117" y="101" width="31" height="22" rx="7" />
            </g>
            <path d="M103 109 Q110 105 117 109 M72 108 L64 106 M148 108 L156 106" stroke="#111114" strokeWidth="3" fill="none" />
            <path d="M76 104 l6 0" stroke="#fff" strokeWidth="1.6" opacity="0.5" strokeLinecap="round" />
            <path d="M121 104 l6 0" stroke="#fff" strokeWidth="1.6" opacity="0.5" strokeLinecap="round" />
            {/* hair: thick and swept up */}
            <path
              d="M62 106 C56 70 70 40 98 32 C112 20 132 22 144 32 C162 40 168 70 158 106 C154 88 150 80 144 74 C136 80 120 82 108 78 C98 84 84 82 78 78 C70 86 66 94 62 106 Z"
              fill="#15100e"
            />
            <path d="M84 40 C96 26 120 20 140 30 C128 28 112 30 100 38 Z" fill="#2a211d" />
          </g>

          {/* waving arm, pivoting at the shoulder */}
          <g className="avatar__arm">
            <path d="M54 218 L40 190" stroke="#5c2c2c" strokeWidth="24" strokeLinecap="round" />
            <path d="M40 192 L28 146" stroke="#a86d4d" strokeWidth="15" strokeLinecap="round" />
            <rect x="24" y="160" width="16" height="11" rx="3" fill="#111" transform="rotate(-14 32 165)" />
            <circle cx="25" cy="133" r="12" fill="#b07656" />
            <g stroke="#b07656" strokeWidth="5.5" strokeLinecap="round">
              <path d="M16 128 L11 114" />
              <path d="M22 124 L20 108" />
              <path d="M28 124 L30 108" />
              <path d="M34 128 L39 115" />
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
}
