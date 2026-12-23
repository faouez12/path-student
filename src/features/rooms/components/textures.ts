import * as THREE from "three";

/**
 * Generates lightweight procedural PBR CanvasTextures (0 KB network download)
 * for warm oak wood planks, terrazzo atrium tiles, door signage, kiosks, and
 * the sunlit city street backdrop visible through the sealed main entrance.
 */
export function createOakFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#CBB597";
    ctx.fillRect(0, 0, 512, 512);

    const plankH = 64;
    for (let y = 0; y < 512; y += plankH) {
      const shade = ((y / plankH) % 3) * 6 - 6;
      ctx.fillStyle = `rgb(${202 + shade}, ${180 + shade}, ${150 + shade})`;
      ctx.fillRect(0, y, 512, plankH - 2);

      for (let g = 0; g < 18; g++) {
        ctx.fillStyle = `rgba(120, 88, 56, ${0.03 + (g % 4) * 0.015})`;
        ctx.fillRect(0, y + ((g * 3.3) % (plankH - 3)), 512, 1.5);
      }

      ctx.fillStyle = "rgba(92, 68, 46, 0.25)";
      ctx.fillRect(0, y + plankH - 2, 512, 2);

      const jointX = ((y / plankH) % 2) * 180 + 140;
      ctx.fillRect(jointX, y, 2, plankH);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createAtriumTileTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#ECEAE3";
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = "rgba(17, 19, 21, 0.08)";
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, 126, 126);
    ctx.strokeRect(129, 1, 126, 126);
    ctx.strokeRect(1, 129, 126, 126);
    ctx.strokeRect(129, 129, 126, 126);

    for (let i = 0; i < 65; i++) {
      const sx = (i * 37) % 256;
      const sy = (i * 61) % 256;
      ctx.fillStyle = i % 3 === 0 ? "rgba(15,118,110,0.08)" : "rgba(17,19,21,0.05)";
      ctx.fillRect(sx, sy, 2, 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(9, 9);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createAsphaltTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#3B4047";
    ctx.fillRect(0, 0, 512, 256);

    for (let i = 0; i < 900; i++) {
      const x = (i * 73) % 512;
      const y = (i * 137) % 256;
      const alpha = (i % 5) * 0.015 + 0.02;
      ctx.fillStyle = i % 2 === 0 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha})`;
      ctx.fillRect(x, y, 2, 2);
    }

    ctx.fillStyle = "#ECEAE3";
    for (let x = 24; x < 512; x += 128) {
      ctx.fillRect(x, 122, 68, 12);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(4, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Helper to ensure non-power-of-two CanvasTextures (kiosks, door signs, TVs, backdrop)
 * render crisply on mobile WebGL GPUs instead of appearing black/blank.
 */
function finalizeStaticTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

export function createStreetBackdropTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1600;
  canvas.height = 640;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const sky = ctx.createLinearGradient(0, 0, 0, 420);
    sky.addColorStop(0, "#7FB3D5");
    sky.addColorStop(0.55, "#CBE3F2");
    sky.addColorStop(1, "#F3ECE0");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 1600, 640);

    ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
    const drawCloud = (cx: number, cy: number, s: number) => {
      ctx.beginPath();
      ctx.arc(cx, cy, 34 * s, 0, Math.PI * 2);
      ctx.arc(cx + 38 * s, cy - 10 * s, 42 * s, 0, Math.PI * 2);
      ctx.arc(cx + 82 * s, cy, 32 * s, 0, Math.PI * 2);
      ctx.fill();
    };
    drawCloud(210, 115, 1.1);
    drawCloud(760, 90, 0.9);
    drawCloud(1240, 125, 1.25);

    ctx.fillStyle = "#B5C5CE";
    const farBlocks = [
      [0, 260, 140, 240],
      [150, 220, 110, 280],
      [270, 280, 160, 220],
      [440, 195, 130, 305],
      [580, 245, 170, 255],
      [760, 210, 120, 290],
      [890, 270, 160, 230],
      [1060, 200, 140, 300],
      [1210, 250, 180, 250],
      [1400, 215, 200, 285],
    ];
    for (const [x, y, w, h] of farBlocks) ctx.fillRect(x, y, w, h);

    const buildings: Array<{
      x: number;
      w: number;
      h: number;
      color: string;
      trim: string;
      awning?: string;
    }> = [
      { x: 10, w: 220, h: 310, color: "#E7DFD2", trim: "#CFC5B4", awning: "#0F766E" },
      { x: 245, w: 250, h: 365, color: "#F2EDE4", trim: "#D5CCB8" },
      { x: 510, w: 210, h: 280, color: "#DDD5C7", trim: "#C3B8A5", awning: "#1F2429" },
      { x: 735, w: 270, h: 390, color: "#E9E3D8", trim: "#CCC4B4" },
      { x: 1020, w: 230, h: 325, color: "#F4F0E8", trim: "#D9D2C4", awning: "#0F766E" },
      { x: 1265, w: 325, h: 350, color: "#E2DACD", trim: "#C7BDAD" },
    ];

    const groundY = 540;
    for (const b of buildings) {
      const topY = groundY - b.h;
      ctx.fillStyle = b.color;
      ctx.fillRect(b.x, topY, b.w, b.h);
      ctx.fillStyle = b.trim;
      ctx.fillRect(b.x - 4, topY, b.w + 8, 14);

      const cols = Math.max(3, Math.floor((b.w - 40) / 48));
      const gapX = (b.w - cols * 30) / (cols + 1);
      const rows = Math.floor((b.h - 110) / 52);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const wx = b.x + gapX + c * (30 + gapX);
          const wy = topY + 34 + r * 52;
          ctx.fillStyle = (r + c) % 4 === 0 ? "#8AAFC2" : "#5D7F94";
          ctx.fillRect(wx, wy, 30, 36);
          ctx.fillStyle = "rgba(255,255,255,0.28)";
          ctx.fillRect(wx + 2, wy + 2, 10, 32);
        }
      }

      ctx.fillStyle = "#2A3036";
      ctx.fillRect(b.x + 14, groundY - 68, b.w - 28, 68);
      ctx.fillStyle = "rgba(220, 238, 240, 0.38)";
      ctx.fillRect(b.x + 22, groundY - 58, b.w - 44, 52);

      if (b.awning) {
        ctx.fillStyle = b.awning;
        ctx.fillRect(b.x + 10, groundY - 78, b.w - 20, 16);
      }
    }

    const treeXs = [140, 495, 760, 1090, 1420];
    for (const tx of treeXs) {
      ctx.fillStyle = "#5B4634";
      ctx.fillRect(tx - 6, groundY - 74, 12, 74);
      ctx.fillStyle = "#1E6F5C";
      ctx.beginPath();
      ctx.arc(tx, groundY - 98, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#2B8A72";
      ctx.beginPath();
      ctx.arc(tx - 16, groundY - 110, 26, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "#D8D3C9";
    ctx.fillRect(0, groundY, 1600, 100);
  }
  return finalizeStaticTexture(canvas);
}

export function createRoomSignTexture(
  title: string,
  subtitle: string,
  status: "open" | "locked" | "neutral" = "open"
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 144;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#111315";
    ctx.fillRect(0, 0, 512, 144);

    const accent =
      status === "locked" ? "#EF4444" : status === "neutral" ? "#94A3B8" : "#0F766E";
    const subColor =
      status === "locked" ? "#FCA5A5" : status === "neutral" ? "#E2E8F0" : "#5EEAD4";

    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, 16, 144);

    ctx.fillStyle = "#F8F7F4";
    ctx.font = "700 40px system-ui, sans-serif";
    ctx.fillText(title, 34, 66);

    ctx.fillStyle = subColor;
    ctx.font = "700 22px system-ui, sans-serif";
    ctx.fillText(subtitle, 34, 108);
  }
  return finalizeStaticTexture(canvas);
}

export function createKioskTexture(
  eyebrow: string,
  title: string,
  lines: string[],
  cta: string,
  accentColor = "#0F766E"
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 640);
    grad.addColorStop(0, "#111315");
    grad.addColorStop(1, "#0B2E2B");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 640);

    ctx.strokeStyle = "rgba(94, 234, 212, 0.32)";
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 20, 472, 600);

    ctx.fillStyle = "#5EEAD4";
    ctx.font = "700 22px system-ui, sans-serif";
    ctx.fillText(eyebrow.toUpperCase(), 48, 88);

    ctx.fillStyle = "#F8F7F4";
    ctx.font = "700 50px system-ui, sans-serif";
    ctx.fillText(title, 48, 152);

    ctx.fillStyle = accentColor;
    ctx.fillRect(48, 178, 96, 6);

    ctx.fillStyle = "rgba(248, 247, 244, 0.85)";
    ctx.font = "500 26px system-ui, sans-serif";
    lines.forEach((line, i) => {
      ctx.fillText(line, 48, 250 + i * 56);
    });

    ctx.fillStyle = accentColor;
    ctx.fillRect(48, 505, 416, 74);
    ctx.fillStyle = "#F8F7F4";
    ctx.font = "700 26px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(cta, 256, 551);
  }
  return finalizeStaticTexture(canvas);
}

export function createRoomCodeBoardTexture(
  roomCode: string,
  participantCount: number
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 640);
    grad.addColorStop(0, "#111315");
    grad.addColorStop(1, "#0B2E2B");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 640);

    ctx.strokeStyle = "rgba(94, 234, 212, 0.35)";
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 20, 472, 600);

    ctx.fillStyle = "#5EEAD4";
    ctx.font = "700 22px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("INVITE FRIENDS", 256, 92);

    ctx.fillStyle = "#F8F7F4";
    ctx.font = "700 44px system-ui, sans-serif";
    ctx.fillText("ROOM CODE", 256, 152);

    ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
    ctx.fillRect(46, 208, 420, 142);
    ctx.strokeStyle = "#5EEAD4";
    ctx.lineWidth = 3;
    ctx.strokeRect(46, 208, 420, 142);

    const displayCode = roomCode.toUpperCase().slice(0, 12);
    ctx.fillStyle = "#5EEAD4";
    ctx.font = displayCode.length > 8 ? "700 42px monospace" : "700 54px monospace";
    ctx.fillText(displayCode, 256, 296);

    ctx.fillStyle = "rgba(15, 118, 110, 0.55)";
    ctx.fillRect(106, 392, 300, 56);
    ctx.fillStyle = "#F8F7F4";
    ctx.font = "700 24px system-ui, sans-serif";
    ctx.fillText(
      `${participantCount} ${participantCount === 1 ? "STUDENT" : "STUDENTS"} HERE`,
      256,
      428
    );

    ctx.fillStyle = "#0F766E";
    ctx.fillRect(48, 505, 416, 74);
    ctx.fillStyle = "#F8F7F4";
    ctx.font = "700 24px system-ui, sans-serif";
    ctx.fillText("INTERACT TO COPY CODE", 256, 550);
  }
  return finalizeStaticTexture(canvas);
}
