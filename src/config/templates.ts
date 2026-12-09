export interface Template { name: string; file: string }

export const TEMPLATES: Template[] = [
  { name: "Honey Bear", file: "bear.jpg" },
  { name: "Camper Van", file: "van.jpg" },
  { name: "Clownfish & Tang", file: "fish.jpg" },
  { name: "Autumn Fox", file: "fox.jpg" },
];

export const templateUrl = (t: Template) => `${process.env.NEXT_PUBLIC_BASEPATH ?? ""}/templates/${t.file}`;
