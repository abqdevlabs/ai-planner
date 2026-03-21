// utils/mermaidToImage.ts

export async function mermaidToImageBuffer(
  chart: string,
): Promise<{ buffer: ArrayBuffer; width: number; height: number }> {
  const mermaid = (await import("mermaid")).default;

  mermaid.initialize({
    startOnLoad: false,
    theme: "default",
    flowchart: { curve: "basis", padding: 20, useMaxWidth: false },
    fontSize: 16,
    securityLevel: "loose",
  });

  // ── 1. Render SVG string via mermaid ───────────────────
  const id = `mermaid-${Math.random().toString(36).slice(2, 9)}`;
  const { svg } = await mermaid.render(id, chart.trim());

  // ── 2. Mount into a real off-screen div ────────────────
  const container = document.createElement("div");
  container.style.cssText = [
    "position:fixed",
    "top:-99999px",
    "left:-99999px",
    "width:1100px",
    "background:#ffffff",
    "padding:24px",
  ].join(";");
  container.innerHTML = svg;
  document.body.appendChild(container);

  const svgEl = container.querySelector("svg") as SVGSVGElement;
  if (!svgEl) {
    document.body.removeChild(container);
    throw new Error("No SVG element found after mermaid.render()");
  }

  // ── 3. Let browser lay it out, measure real size ───────
  await new Promise((r) => requestAnimationFrame(r));
  await new Promise((r) => requestAnimationFrame(r)); // two frames = fully painted

  const bbox = svgEl.getBoundingClientRect();
  const width = Math.ceil(bbox.width) || 1100;
  const height = Math.ceil(bbox.height) || 600;

  // ── 4. Use html-to-image — it inlines fonts/styles itself ─
  const { toPng } = await import("html-to-image");

  const dataUrl = await toPng(container, {
    width,
    height,
    backgroundColor: "#ffffff",
    pixelRatio: 2, // retina
    skipFonts: false, // let it inline fonts — avoids taint
    filter: (node) => {
      // skip any script tags that might be in the SVG
      return node.nodeName !== "SCRIPT";
    },
  });

  document.body.removeChild(container);

  // ── 5. Convert data URL → ArrayBuffer ─────────────────
  const base64 = dataUrl.split(",")[1];
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }

  return {
    buffer: bytes.buffer,
    width: width * 2, // matches pixelRatio: 2
    height: height * 2,
  };
}
