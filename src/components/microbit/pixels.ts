export const icons: Record<string, string> = {
  heart: "0101011111111110111000100",
  happy: "0000001010000001000101110",
  yes: "0000000001000101010001000",
  no: "1000101010001000101010001",
};
export const pixels = (display: string) =>
  icons[display] ?? (/^[01]{25}$/.test(display) ? display : "0".repeat(25));
export const digits = [
  "0111010001100011000101110",
  "0010001100001000010001110",
  "1111000001011101000011111",
  "1111000001011100000111110",
  "1001010010111110001000010",
  "1111110000111100000111110",
  "0111010000111101000101110",
  "1111100010001000100001000",
  "0111010001011101000101110",
  "0111010001011110000101110",
];
// Five rows per character, with a blank column between letters.
const letters = [
  "0e111f1111",
  "1e111e111e",
  "0f1010100f",
  "1e1111111e",
  "1f101e101f",
  "1f101e1010",
  "0f1017110f",
  "11111f1111",
  "0e0404040e",
  "070202120c",
  "11121c1211",
  "101010101f",
  "111b151111",
  "1119151311",
  "0e1111110e",
  "1e111e1010",
  "0e1111150f",
  "1e111e1211",
  "0f100e011e",
  "1f04040404",
  "111111110e",
  "1111110a04",
  "1111151b11",
  "110a040a11",
  "110a040404",
  "1f0204081f",
];
export function* scrollFrames(value: string) {
  const rows = Array<string>(5).fill("00000");
  for (const ch of value
    .slice(0, 128)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replaceAll("Đ", "D")) {
    const hex =
      letters[ch.charCodeAt(0) - 65] ??
      (
        {
          "!": "0404040004",
          "?": "0e11020404",
          "-": "00001f0000",
          ".": "0000000004",
        } as Record<string, string>
      )[ch] ??
      "0000000000";
    for (let i = 0; i < 5; i++) {
      rows[i] +=
        (digits[parseInt(ch)]?.slice(i * 5, i * 5 + 5) ??
          parseInt(hex.slice(i * 2, i * 2 + 2), 16)
            .toString(2)
            .padStart(5, "0")) + "0";
    }
  }
  for (let i = 0; i < rows[0].length; i++)
    yield rows.map((r) => r.slice(i, i + 5).padEnd(5, "0")).join("");
}
