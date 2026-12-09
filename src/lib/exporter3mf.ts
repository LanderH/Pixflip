import JSZip from "jszip";
import type { MeshObject } from "@/types/cube";
import { fmt, toZUp } from "@/lib/meshUtils";

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]!);

const CONTENT_TYPES = `<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/>
</Types>`;

const RELS = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/>
</Relationships>`;

const displayColor = (hex: string) => `${hex.toUpperCase()}FF`;

function modelXml(objects: MeshObject[], title: string): string {
  const meshes = toZUp(objects.map((o) => o.mesh));
  const assemblyId = objects.length + 2;
  // String += instead of per-element arrays: stays flat for 1M+ triangles.
  const parts = objects.map((o, i) => {
    const { vertices: v, triangles: t } = meshes[i];
    let s = `<object id="${i + 2}" name="${esc(o.name)}" type="model" pid="1" pindex="${i}">\n<mesh><vertices>`;
    for (let j = 0; j < v.length; j += 3) s += `<vertex x="${fmt(v[j])}" y="${fmt(v[j + 1])}" z="${fmt(v[j + 2])}"/>`;
    s += "</vertices><triangles>";
    for (let j = 0; j < t.length; j += 3) s += `<triangle v1="${t[j]}" v2="${t[j + 1]}" v3="${t[j + 2]}"/>`;
    return s + "</triangles></mesh>\n</object>";
  });
  const bases = objects.map((o) => `<base name="${esc(o.name)}" displaycolor="${displayColor(o.color)}"/>`);
  const comps = objects.map((_, i) => `<component objectid="${i + 2}"/>`);
  return `<?xml version="1.0" encoding="UTF-8"?>
<model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02">
<metadata name="Title">${esc(title)}</metadata>
<resources>
<basematerials id="1">${bases.join("")}</basematerials>
${parts.join("\n")}
<object id="${assemblyId}" name="${esc(title)}" type="model"><components>${comps.join("")}</components></object>
</resources>
<build><item objectid="${assemblyId}"/></build>
</model>`;
}

export async function export3mf(objects: MeshObject[], title: string): Promise<Blob> {
  const zip = new JSZip();
  zip.file("[Content_Types].xml", CONTENT_TYPES);
  zip.file("_rels/.rels", RELS);
  zip.file("3D/3dmodel.model", modelXml(objects, title));
  return zip.generateAsync({ type: "blob", mimeType: "model/3mf", compression: "DEFLATE" });
}

export function exportStl(objects: MeshObject[]): Blob {
  const meshes = toZUp(objects.map((o) => o.mesh));
  let out = "";
  objects.forEach((o, i) => {
    const { vertices: v, triangles: t } = meshes[i];
    const name = o.name.replace(/\s+/g, "_");
    out += `solid ${name}\n`;
    for (let j = 0; j < t.length; j += 3) {
      const [a, b, c] = [t[j] * 3, t[j + 1] * 3, t[j + 2] * 3];
      const e1 = [v[b] - v[a], v[b + 1] - v[a + 1], v[b + 2] - v[a + 2]];
      const e2 = [v[c] - v[a], v[c + 1] - v[a + 1], v[c + 2] - v[a + 2]];
      const nx = e1[1] * e2[2] - e1[2] * e2[1];
      const ny = e1[2] * e2[0] - e1[0] * e2[2];
      const nz = e1[0] * e2[1] - e1[1] * e2[0];
      const len = Math.hypot(nx, ny, nz) || 1;
      out += `facet normal ${fmt(nx / len)} ${fmt(ny / len)} ${fmt(nz / len)}\nouter loop\n`;
      for (const k of [a, b, c]) out += `vertex ${fmt(v[k])} ${fmt(v[k + 1])} ${fmt(v[k + 2])}\n`;
      out += "endloop\nendfacet\n";
    }
    out += `endsolid ${name}\n`;
  });
  return new Blob([out], { type: "model/stl" });
}
