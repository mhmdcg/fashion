import type { ReactNode } from "react";
import type { Silhouette } from "../data/types";

type Props = {
  kind: Silhouette;
  ink: string;
  ground: string;
};

function tone(hex: string): "light" | "dark" {
  const value = hex.replace("#", "");
  const red = Number.parseInt(value.slice(0, 2), 16);
  const green = Number.parseInt(value.slice(2, 4), 16);
  const blue = Number.parseInt(value.slice(4, 6), 16);
  return (red * 299 + green * 587 + blue * 114) / 1000 > 168 ? "light" : "dark";
}

export function Garment({ kind, ink, ground }: Props) {
  const detail = tone(ink) === "light" ? "rgba(28,25,21,0.28)" : "rgba(255,250,246,0.62)";
  return (
    <svg className="garment" viewBox="0 0 200 240" aria-hidden="true">
      {draw(kind, ink, detail, ground)}
    </svg>
  );
}

function body(d: string, ink: string, extra?: ReactNode) {
  const light = tone(ink) === "light";
  return (
    <>
      <path
        d={d}
        fill={ink}
        stroke={light ? "rgba(28,25,21,0.55)" : "rgba(28,25,21,0.22)"}
        strokeWidth={light ? 2.4 : 2}
        strokeLinejoin="round"
      />
      {extra}
    </>
  );
}

function line(d: string, detail: string, width = 3) {
  return (
    <path d={d} fill="none" stroke={detail} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
  );
}

function draw(kind: Silhouette, ink: string, detail: string, ground: string) {
  switch (kind) {
    case "tee":
      return body(
        "M78 42c12 14 32 14 44 0l22 20 18 48-24 10-10-32v104H72V88L62 120 38 110l18-48Z",
        ink,
        <>
          {line("M92 56c6 12 10 12 16 0", detail)}
          {line("M100 68v118", detail, 2)}
        </>,
      );
    case "shirt":
      return body(
        "M74 58 52 78 36 122l22 10 12-34v96h60v-96l12 34 22-10-16-44-22-20-10 14H84Z",
        ink,
        <>
          <path d="M84 52 100 78 92 90 70 60Z" fill={detail} />
          <path d="M116 52 100 78 108 90 130 60Z" fill={detail} />
          {line("M100 78v116", detail, 2)}
        </>,
      );
    case "knit":
      return body(
        "M76 40c14 16 34 16 48 0l24 22 16 40-22 10-8-24v112H66V88l-8 24-22-10 16-40Z",
        ink,
        <>
          {line("M90 54c8 10 12 10 20 0", detail)}
          {line("M66 168h68M66 178h68M66 188h68", detail, 2)}
        </>,
      );
    case "dress":
      return body(
        "M86 36h8l4 28h18l6 22 22 8-14 122H70L56 94l22-8 6-22h16Z",
        ink,
        line("M100 68v28M78 96h44", detail, 2),
      );
    case "trousers":
      return body(
        "M58 40h84l6 22-8 150h-28l-6-96-6 96H60L52 62Z",
        ink,
        line("M58 62h84M100 62v36", detail, 2),
      );
    case "skirt":
      return body(
        "M62 58h76l4 18L164 204H36L58 76Z",
        ink,
        line("M62 76h76", detail),
      );
    case "coat":
      return body(
        "M70 32c10 12 50 12 60 0l18 22 12 150H40L52 54Z",
        ink,
        <>
          <path d="M86 46 100 132 78 150 64 58Z" fill={detail} />
          <path d="M114 46 100 132 122 150 136 58Z" fill={detail} />
          {line("M100 132v62", detail, 2)}
        </>,
      );
    case "jacket":
      return body(
        "M46 70 28 96l22 16 10-22v92h80V90l10 22 22-16-18-26c-12 12-40 14-62 0Z",
        ink,
        <>
          <path d="M86 64 100 126 84 126 68 78Z" fill={detail} />
          <path d="M114 64 100 126 116 126 132 78Z" fill={detail} />
          {line("M100 126v50", detail, 2)}
        </>,
      );
    case "sneaker":
      return (
        <>
          {body("M34 156c2-34 22-46 48-40l30-16c28-12 58 2 70 30l6 26H34Z", ink)}
          <path d="M22 156h164a10 10 0 0 1 0 18H28a10 10 0 0 1 0-18Z" fill="#1c1915" />
          {line("M52 132h34M60 122h22M70 112h16", detail, 3)}
          {line("M48 148h92", "rgba(255,250,246,0.7)", 3)}
        </>
      );
    case "boot":
      return (
        <>
          {body("M70 42h50v86h58c16 0 22 14 22 28v14H52v-20h18V42Z", ink)}
          <path d="M82 74h28v34H82Z" fill={detail} />
          <path d="M52 158h148v12H52Z" fill="#1c1915" />
        </>
      );
    case "loafer":
      return (
        <>
          {body("M36 150c8-36 40-48 74-40 28 6 52 4 70 22l8 18H36Z", ink)}
          <path d="M78 118h48v12H78Z" fill={detail} />
          <path d="M24 154h160a9 9 0 0 1 0 16H30a9 9 0 0 1 0-16Z" fill="#1c1915" />
        </>
      );
    case "bag":
      return (
        <>
          <path d="M72 86 V70c0-20 12-30 28-30s28 10 28 30v16" fill="none" stroke={ink} strokeWidth="8" />
          {body("M48 90h104l10 112H38Z", ink, line("M58 132h84", detail, 2))}
        </>
      );
    case "scarf":
      return (
        <>
          <path d="M38 78h124l-12 28H52Z" fill={ink} />
          <path d="M58 106h96l-18 92H76Z" fill={ink} stroke="rgba(28,25,21,0.28)" strokeLinejoin="round" />
          {line("M70 124h64", detail, 2)}
        </>
      );
    case "glasses":
      return (
        <>
          <rect x="22" y="78" width="68" height="48" rx="24" fill="none" stroke={ink} strokeWidth="8" />
          <rect x="110" y="78" width="68" height="48" rx="24" fill="none" stroke={ink} strokeWidth="8" />
          <path d="M90 102h20M14 96H8M186 96h8" stroke={ink} strokeWidth="8" strokeLinecap="round" />
        </>
      );
    case "belt":
      return (
        <>
          <rect x="18" y="104" width="164" height="28" rx="4" fill={ink} />
          <rect x="36" y="92" width="34" height="52" rx="4" fill={ground} stroke={ink} strokeWidth="4" />
          <rect x="46" y="108" width="14" height="20" rx="2" fill={detail} />
        </>
      );
    case "cap":
      return (
        <>
          {body("M58 118c0-42 84-42 86 0 2 12-10 20-22 20H78c-12 0-22-8-20-20Z", ink)}
          <path d="M36 124c22 22 108 22 132 0 4 18-12 28-32 28H64c-20 0-32-10-28-28Z" fill={ink} />
          {line("M100 84v48", detail, 2)}
        </>
      );
    default:
      return null;
  }
}
