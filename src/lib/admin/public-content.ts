import "server-only";
import { connection } from "next/server";
import { BookOpen } from "lucide-react";
import { tracks as originals } from "@/app/roadmap/curriculum";
import { upcoming } from "@/components/coding-courses";
import type { Exercise, Slide } from "./model";
import { readSystem } from "./repository";

export async function getSlides(): Promise<Slide[]> {
  await connection();
  return (await readSystem()).slides
    .sort((a, b) => Number(a.fields.order) - Number(b.fields.order))
    .map(({ id, fields }) => ({
      id,
      title: fields.title,
      image: fields.image,
    }));
}
export async function getTracks() {
  await connection();
  return (await readSystem()).tracks.map(({ id, fields: f }) => ({
    id,
    slug: f.slug,
    name: f.title,
    title: f.program,
    age: f.age,
    tools: f.tools,
    outcome: f.outcome,
    description: upcoming.find((t) => t.slug === id)?.description ?? f.outcome,
    icon: originals.find((t) => t.slug === id)?.icon ?? BookOpen,
    steps: [0, 1, 2].map((i) => [f["step" + i], f["body" + i]]),
  }));
}
export async function getExercises(): Promise<Exercise[]> {
  await connection();
  return (await readSystem()).exercises.map(({ id, fields: f }) => ({
    id,
    session: f.session,
    category: f.category,
    title: f.title,
    kit: f.kit as Exercise["kit"],
    steps: [f.goal, f.solution, f.test],
  }));
}
