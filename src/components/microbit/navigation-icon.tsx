type IconName =
  | "catalog"
  | "ketnoi"
  | "den"
  | "mua"
  | "hongngoai"
  | "sieum"
  | "studio"
  | "projects"
  | "homework";

export function NavigationIcon({ name }: { name: IconName }) {
  return (
    <svg
      className="lesson-color-icon"
      viewBox="0 0 40 40"
      fill="none"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {name === "catalog" && (
        <>
          <rect
            x="5"
            y="5"
            width="30"
            height="30"
            rx="5"
            fill="#202331"
            stroke="#080d21"
          />
          {[0, 1, 2, 3, 4].flatMap((row) =>
            [0, 1, 2, 3, 4].map((col) => (
              <rect
                key={`${row}-${col}`}
                x={11 + col * 4}
                y={10 + row * 4}
                width="2.5"
                height="2.5"
                rx=".6"
                fill="#ff3a4c"
              />
            )),
          )}
          {[11, 20, 29].map((x) => (
            <circle key={x} cx={x} cy="31" r="2" fill="#ffd542" />
          ))}
        </>
      )}
      {name === "ketnoi" && (
        <g stroke="#087fff" strokeWidth="3.4">
          <path d="m16 25-3 3a6 6 0 0 1-9-8l7-7a6 6 0 0 1 9 0M24 15l3-3a6 6 0 0 1 9 8l-7 7a6 6 0 0 1-9 0M13 26l14-14" />
        </g>
      )}
      {name === "den" && (
        <>
          <rect
            x="12"
            y="3"
            width="16"
            height="34"
            rx="8"
            fill="#293242"
            stroke="#111a2b"
          />
          <circle cx="20" cy="10" r="4.2" fill="#ff4655" />
          <circle cx="20" cy="20" r="4.2" fill="#ffd544" />
          <circle cx="20" cy="30" r="4.2" fill="#57d75c" />
        </>
      )}
      {name === "mua" && (
        <>
          <path
            d="M9 24a7 7 0 0 1-1-14 11 11 0 0 1 21-1 7.5 7.5 0 1 1 2 15Z"
            fill="#39b6ff"
            stroke="#078be8"
          />
          <g stroke="#079dff" strokeWidth="3.5">
            <path d="m10 30-2 4m12-5-2 5m12-4-2 4" />
          </g>
        </>
      )}
      {name === "hongngoai" && (
        <g stroke="#9934f6" strokeWidth="3">
          <circle cx="20" cy="20" r="3" fill="#a844ff" stroke="none" />
          <path d="M13 13a10 10 0 0 0 0 14m14-14a10 10 0 0 1 0 14M7 7a18 18 0 0 0 0 26M33 7a18 18 0 0 1 0 26" />
        </g>
      )}
      {name === "sieum" && (
        <g transform="rotate(40 20 20)">
          <rect
            x="12"
            y="3"
            width="16"
            height="34"
            rx="3"
            fill="#ffe166"
            stroke="#ef8d00"
          />
          <g stroke="#da7400">
            <path d="M12 10h7m-7 7h5m-5 7h7m-7 7h5" />
          </g>
        </g>
      )}
      {name === "studio" && (
        <>
          <path d="m21 6 8 8-8 10-8-8Z" fill="#8b72ff" stroke="#3f31d3" />
          <path
            d="m17 8 4-5 10 9-3 4M13 21a10 10 0 1 0 17 7M10 35h24M22 27v8"
            stroke="#4533d5"
          />
          <path d="m13 17-3 4 5 5 4-4" fill="#38c7ff" stroke="#087adc" />
        </>
      )}
      {name === "projects" && (
        <>
          <path
            d="M15 25 7 26l1-9 7-3m10 11 1 8 8-1 3-8"
            fill="#ff495f"
            stroke="#e80035"
          />
          <path
            d="M11 27C10 14 23 4 36 4c0 13-10 26-23 25Z"
            fill="#f4f7ff"
            stroke="#19254f"
          />
          <circle cx="26" cy="14" r="4" fill="#40beff" stroke="#176fbd" />
          <path d="m10 30-5 5m11-3-4 5" stroke="#ffb120" strokeWidth="3" />
        </>
      )}
      {name === "homework" && (
        <>
          <rect
            x="5"
            y="5"
            width="25"
            height="31"
            rx="4"
            fill="#fff"
            stroke="#0586f9"
          />
          <path d="M11 12h12m-12 7h9m-9 7h7" stroke="#4561d6" />
          <path d="m21 30-5 2 1-6L32 8l6 5Z" fill="#ffd841" stroke="#f28a00" />
          <path d="m32 8 3-3 5 5-2 3" fill="#ff5770" stroke="#e72e52" />
        </>
      )}
    </svg>
  );
}
