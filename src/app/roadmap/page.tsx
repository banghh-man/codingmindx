import { Roadmap } from "./roadmap";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ course?: string }>;
}) {
  return <Roadmap course={(await searchParams).course} />;
}
