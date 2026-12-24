import { redirect } from "next/navigation";
import { courseRoot } from "@/components/microbit/routes";
export default function Scratch() {
  redirect(courseRoot + "/lesson0");
}
