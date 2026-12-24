import Image from "next/image";

export default function Brand({
  variant = "microLAB",
  priority = false,
  inverse = false,
}: {
  variant?: "microLAB" | "coding-space";
  priority?: boolean;
  inverse?: boolean;
}) {
  return (
    <div
      className={`brand-lockup${inverse ? " brand-lockup-inverse" : ""}`}
      aria-hidden="true"
    >
      <Image
        className="brand-mindx"
        src="/brand/mindx.png"
        alt=""
        width={1724}
        height={773}
        priority={priority}
        unoptimized
        style={{
          width: "var(--brand-mindx-width)",
          height: "auto",
          objectFit: "contain",
        }}
      />
      <span className="brand-rule" />
      <div className="brand-product">
        {variant === "coding-space" ? (
          <Image
            src={inverse ? "/brand/coding-space-inverse.svg" : "/brand/coding-space.svg"}
            width={43}
            height={43}
            alt=""
            unoptimized
            style={{ width: "var(--brand-board-size)", height: "auto" }}
          />
        ) : inverse ? (
          <svg
            viewBox="0 0 64 60"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            style={{
              width: "var(--brand-board-size)",
              height: "var(--brand-board-size)",
            }}
          >
            <rect x="2" y="2" width="60" height="56" rx="9" />
            <rect x="24" y="7" width="17" height="8" rx="4" />
            <circle cx="29" cy="11" r="1" fill="currentColor" stroke="none" />
            <circle cx="36" cy="11" r="1" fill="currentColor" stroke="none" />
            {[0, 1, 2, 3, 4].flatMap((row) =>
              [0, 1, 2, 3, 4].map((col) => (
                <circle
                  key={`${row}-${col}`}
                  cx={24 + col * 4}
                  cy={22 + row * 4}
                  r="1.1"
                  fill="currentColor"
                  stroke="none"
                />
              )),
            )}
            {[8, 48].map((x) => (
              <rect key={x} x={x} y="24" width="8" height="8" rx="2" />
            ))}
            {[10, 21, 32, 43, 54].map((x) => (
              <g key={x}>
                <circle cx={x} cy="47" r="3.5" />
                <path d={`M${x - 2} 51v6m4-6v6`} strokeWidth="1.2" />
              </g>
            ))}
          </svg>
        ) : (
          <svg
            viewBox="0 0 64 60"
            fill="none"
            style={{
              width: "var(--brand-board-size)",
              height: "var(--brand-board-size)",
            }}
          >
            <rect x="1" y="1" width="62" height="58" rx="10" fill="#111" />
            <path d="M11 1h18L1 27V11A10 10 0 0 1 11 1Z" fill="#ee192f" />
            <path d="m15 1-3 10 9-5-3 9L33 1" fill="#ee192f" />
            <rect
              x="25"
              y="5"
              width="20"
              height="10"
              rx="5"
              stroke="white"
              strokeWidth="2"
            />
            <circle cx="31" cy="10" r="1.5" fill="white" />
            <circle cx="39" cy="10" r="1.5" fill="white" />
            {[0, 1, 2, 3, 4].flatMap((row) =>
              [0, 1, 2, 3, 4].map((col) => (
                <rect
                  key={`${row}-${col}`}
                  x={22 + col * 5}
                  y={21 + row * 5}
                  width="3.2"
                  height="3.2"
                  rx=".5"
                  fill="#ff3445"
                />
              )),
            )}
            {[7, 49].map((x) => (
              <g key={x}>
                <rect x={x} y="27" width="9" height="9" rx="2" fill="#a6abb1" />
                <circle cx={x + 4.5} cy="31.5" r="2.8" fill="#202124" />
              </g>
            ))}
            <path
              d="M3 49h58v.5A9.5 9.5 0 0 1 51.5 59h-39A9.5 9.5 0 0 1 3 49.5Z"
              fill="#f3d226"
            />
            {[10, 21, 32, 43, 54].map((x) => (
              <g key={x}>
                <circle
                  cx={x}
                  cy="49"
                  r="4.7"
                  fill="#111"
                  stroke="#f3d226"
                  strokeWidth="2"
                />
                <path
                  d={`M${x - 2} 55v4m4-4v4`}
                  stroke="#111"
                  strokeWidth="1.2"
                />
              </g>
            ))}
          </svg>
        )}
        <span
          className={
            variant === "coding-space"
              ? "brand-name coding-space-name"
              : "brand-name"
          }
        >
          {variant === "coding-space" ? (
            <>
              Coding <b>Space</b>
            </>
          ) : (
            <>
              micro<b>LAB</b>
            </>
          )}
        </span>
      </div>
    </div>
  );
}
