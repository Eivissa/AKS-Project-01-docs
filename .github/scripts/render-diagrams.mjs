import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cp, mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));
const output = join(root, "_rendered");
const temporary = await mkdtemp(join(tmpdir(), "aks-diagrams-"));
const cli = join(root, "node_modules", "@mermaid-js", "mermaid-cli", "src", "cli.js");
const escape = (text) => text.replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[char]);
const labels = {
  ko: { zoomIn: "확대", zoomOut: "축소", fit: "화면에 맞추기", reset: "100%", open: "크게 보기 · 새 탭", controls: "그림 배율", viewport: "그림 보기", hint: "그림 안에서 좌우·위아래로 스크롤할 수 있다. Tab으로 그림에 이동한 뒤 + / − 키로 확대·축소하고 0으로 화면에 맞출 수 있다.", error: "그림을 불러오지 못했습니다. 새로고침하거나 크게 보기 링크를 확인해 주세요." },
  en: { zoomIn: "Zoom in", zoomOut: "Zoom out", fit: "Fit width", reset: "100%", open: "Open large · new tab", controls: "Diagram zoom", viewport: "Diagram viewport", hint: "Scroll inside the diagram in either direction. Tab to the diagram, use + / − to zoom and 0 to fit its width.", error: "The diagram could not load. Reload the page or check the open-large link." },
};

function figure(src, version, title, width, height, lang) {
  const text = labels[lang];
  const url = `{{ '${src}' | relative_url }}?v=${version}`;
  return `<figure class="architecture-diagram" data-diagram data-error="${escape(text.error)}">
  <div class="diagram-toolbar">
    <div class="diagram-controls" role="group" aria-label="${text.controls}" hidden>
      <button type="button" data-zoom="out">${text.zoomOut}</button>
      <output aria-live="polite" aria-label="${text.controls}">100%</output>
      <button type="button" data-zoom="in">${text.zoomIn}</button>
      <button type="button" data-zoom="fit">${text.fit}</button>
      <button type="button" data-zoom="reset">${text.reset}</button>
    </div>
    <a href="${url}" target="_blank" rel="noopener">${text.open}</a>
  </div>
  <div class="diagram-viewport" tabindex="0" role="region" aria-label="${escape(title)} — ${text.viewport}">
    <img src="${url}" alt="${escape(title)}" width="${Math.ceil(width)}" height="${Math.ceil(height)}" data-width="${width}" loading="lazy" decoding="async">
  </div>
  <figcaption>${text.hint}</figcaption>
  <p class="diagram-status" role="status" aria-live="polite"></p>
</figure>`;
}

try {
  await rm(output, { recursive: true, force: true });
  await mkdir(output);
  for (const name of ["_config.yml", "_layouts", "assets"]) {
    await cp(join(root, name), join(output, name), { recursive: true });
  }
  const config = join(temporary, "config.json");
  await writeFile(config, JSON.stringify({
    securityLevel: "strict",
    htmlLabels: false,
    theme: "base",
    themeVariables: {
      fontFamily: "Arial, 'Noto Sans CJK KR', 'Malgun Gothic', sans-serif",
      fontSize: "18px",
      primaryColor: "#eaf3ff",
      primaryTextColor: "#17243b",
      primaryBorderColor: "#28609c",
      lineColor: "#40536e",
      secondaryColor: "#f1f5f9",
      tertiaryColor: "#ffffff",
    },
    flowchart: { curve: "linear" },
  }));
  let diagrams = 0;
  for (const name of (await readdir(root)).filter((name) => name.endsWith(".md"))) {
    let markdown = (await readFile(join(root, name), "utf8")).replace(/\r\n/g, "\n");
    const blocks = [...markdown.matchAll(/^```mermaid\n([\s\S]*?)^```[ \t]*$/gm)];
    const enabled = /^diagrams: true$/m.test(markdown);
    if ((markdown.match(/^```mermaid\b/gm) ?? []).length !== blocks.length
      || (enabled && !blocks.length) || (!enabled && blocks.length)) {
      throw new Error(`Diagram frontmatter or fences are inconsistent: ${name}`);
    }
    if (blocks.length) {
      const lang = markdown.match(/^lang: (ko|en)$/m)?.[1];
      if (!lang) throw new Error(`A diagram page needs lang: ko or en: ${name}`);
      for (let index = blocks.length - 1; index >= 0; index--) {
        const block = blocks[index];
        const stem = `${name.slice(0, -3)}-${index + 1}`;
        const input = join(temporary, `${stem}.mmd`);
        const target = join(output, "assets", "diagrams", `${stem}.svg`);
        await mkdir(join(output, "assets", "diagrams"), { recursive: true });
        let mermaid = block[1];
        for (const image of block[1].matchAll(/\bimg:\s*"([^"]+)"/g)) {
          if (!/^assets\/azure-icons\/[a-z-]+\.svg$/.test(image[1])) {
            throw new Error(`Diagram images must use reviewed local Azure icons: ${image[1]}`);
          }
          const icon = await readFile(join(root, ...image[1].split("/")));
          mermaid = mermaid.replaceAll(`"${image[1]}"`, `"data:image/svg+xml;base64,${icon.toString("base64")}"`);
        }
        await writeFile(input, mermaid);
        execFileSync(process.execPath, [cli, "-i", input, "-o", target, "-c", config, "-b", "transparent", "--quiet"], { stdio: "inherit" });
        const svg = await readFile(target, "utf8");
        const version = createHash("sha256").update(svg).digest("hex").slice(0, 12);
        const bounds = svg.match(/viewBox="[-\d.]+\s+[-\d.]+\s+([\d.]+)\s+([\d.]+)"/);
        const width = Number(bounds?.[1]);
        const height = Number(bounds?.[2]);
        if (!(width > 0 && height > 0 && Number.isFinite(width) && Number.isFinite(height))) {
          throw new Error(`The rendered SVG has invalid dimensions: ${name}, diagram ${index + 1}`);
        }
        const heading = [...markdown.slice(0, block.index).matchAll(/^## (.+)$/gm)].at(-1)?.[1];
        if (!heading) throw new Error(`Every diagram needs a preceding second-level heading: ${name}`);
        markdown = markdown.slice(0, block.index)
          + figure(`/assets/diagrams/${stem}.svg`, version, heading, width, height, lang)
          + markdown.slice(block.index + block[0].length);
        diagrams++;
      }
    }
    await writeFile(join(output, name), markdown);
  }
  if (!diagrams) throw new Error("No architecture diagrams were rendered.");
  console.log(`Rendered ${diagrams} diagrams into _rendered; authoring sources are unchanged.`);
} finally {
  await rm(temporary, { recursive: true, force: true });
}
