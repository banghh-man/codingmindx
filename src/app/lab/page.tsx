import Guide from "@/components/microbit/guide";
import "../microbit.css";
import "../studio.css";
import "../lab-theme.css";
export const metadata = {
  icons: { icon: "/microbit/mindx.svg" },
  title: "Xưởng nghiên cứu · micro:bit",
};
export default function Lab() {
  return <Guide lab />;
}
