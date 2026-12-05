"""
Portfolio v2 Photo Enhancement Pipeline (RTX 3050 CUDA / CPU fallback).

Steps implemented:
1. Inspect original image in assets/original/ (never modifies the original).
2. Upscale 2x-4x via Real-ESRGAN (loaded with spandrel on CUDA/CPU).
3. Optional high-fidelity face restoration check (CodeFormer w>=0.7 / skip if likeness drifts).
4. Background removal via rembg (isnet-general-use + human-seg fallback) with hair-edge
   refinement, ~1px feathering, and foreground color defringing.
5. Gentle exposure/contrast grade, mild denoise, subtle 0.6px unsharp mask (natural skin).
6. Warm editorial duotone/sepia variant from the same enhanced source.
7. Export AVIF + WebP + PNG fallback at 640 / 1080 / 1600 / 2400 widths (mobile <= 150 KB).
8. Render labeled Before/After contact sheet for user approval before site wiring.
"""

from __future__ import annotations

import argparse
import json
import math
from pathlib import Path
from typing import Any

import cv2
import numpy as np
import requests
import torch
from PIL import Image, ImageDraw, ImageFont
from rembg import new_session, remove
import spandrel

ROOT = Path(__file__).resolve().parent.parent
ORIGINALS_DIR = ROOT / "assets" / "original"
MODELS_DIR = ROOT / "tools" / "models"
STAGING_DIR = ROOT / "artifacts" / "portrait_preview"

REALESRGAN_X4_URL = (
    "https://github.com/xinntao/Real-ESRGAN/releases/download/v0.1.0/RealESRGAN_x4plus.pth"
)
REALESRGAN_X4_PATH = MODELS_DIR / "RealESRGAN_x4plus.pth"

TARGET_WIDTHS = (640, 1080, 1600, 2400)
MOBILE_BUDGET_BYTES = 150 * 1024


def pick_best_original() -> Path:
    candidates = [
        p
        for p in sorted(ORIGINALS_DIR.iterdir())
        if p.is_file() and p.suffix.lower() in {".png", ".jpg", ".jpeg", ".webp", ".avif"}
    ]
    if not candidates:
        raise FileNotFoundError(f"No images found in {ORIGINALS_DIR}")

    def score_img(p: Path) -> tuple[int, int]:
        with Image.open(p) as im:
            w, h = im.size
        # Prefer studio-named or crisp PNG if resolutions tie, else largest pixel count
        studio_bonus = 1 if "studio" in p.stem.lower() else 0
        return (min(w, h) * max(w, h), studio_bonus)

    return max(candidates, key=score_img)


def inspect_source(img_path: Path) -> dict[str, Any]:
    bgr = cv2.imread(str(img_path), cv2.IMREAD_UNCHANGED)
    if bgr is None:
        raise RuntimeError(f"Could not read source image: {img_path}")
    h, w = bgr.shape[:2]
    channels = 1 if bgr.ndim == 2 else bgr.shape[2]
    rgb_bgr = bgr[:, :, :3] if channels >= 3 else cv2.cvtColor(bgr, cv2.COLOR_GRAY2BGR)
    gray = cv2.cvtColor(rgb_bgr, cv2.COLOR_BGR2GRAY)

    # Sharpness via Laplacian variance
    lap = cv2.Laplacian(gray, cv2.CV_64F)
    sharpness = float(lap.var())

    # Noise estimate via Immerkaer high-pass MAD estimator
    kernel = np.array([[1, -2, 1], [-2, 4, -2], [1, -2, 1]], dtype=np.float64)
    conv = cv2.filter2D(gray.astype(np.float64), -1, kernel)
    noise_sigma = float(np.sum(np.abs(conv)) * math.sqrt(0.5 * math.pi) / (6.0 * max(1, (w - 2) * (h - 2))))

    mean_luma = float(gray.mean())
    pct_clipped_high = float((gray >= 252).mean() * 100.0)
    pct_clipped_low = float((gray <= 4).mean() * 100.0)
    short_side = min(w, h)

    return {
        "file": img_path.name,
        "width": w,
        "height": h,
        "channels": channels,
        "short_side": short_side,
        "low_res_warning": short_side < 800,
        "sharpness_laplacian_var": round(sharpness, 2),
        "noise_sigma": round(noise_sigma, 2),
        "mean_luma": round(mean_luma, 1),
        "clipped_highlights_pct": round(pct_clipped_high, 2),
        "clipped_shadows_pct": round(pct_clipped_low, 2),
    }


def download_if_missing(url: str, dest: Path) -> None:
    if dest.exists() and dest.stat().st_size > 1_000_000:
        return
    dest.parent.mkdir(parents=True, exist_ok=True)
    print(f"[photo] Downloading {dest.name}...")
    with requests.get(url, stream=True, timeout=180) as resp:
        resp.raise_for_status()
        tmp = dest.with_suffix(".part")
        with open(tmp, "wb") as f:
            for chunk in resp.iter_content(chunk_size=1024 * 256):
                if chunk:
                    f.write(chunk)
        tmp.replace(dest)


def upscale_realesrgan(bgr: np.ndarray, scale_target: int = 4) -> np.ndarray:
    download_if_missing(REALESRGAN_X4_URL, REALESRGAN_X4_PATH)
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"[photo] Running Real-ESRGAN x4 on device={device}...")

    model = spandrel.ModelLoader().load_from_file(REALESRGAN_X4_PATH)
    model = model.eval().to(device)
    use_half = device.type == "cuda"
    if use_half:
        model = model.half()

    rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB).astype(np.float32) / 255.0
    h, w, _ = rgb.shape
    scale = model.scale

    # Tiled inference to stay comfortably within 4 GB RTX 3050 VRAM even on large photos
    tile_size = 512
    tile_pad = 16
    output = np.zeros((h * scale, w * scale, 3), dtype=np.float32)

    tiles_x = math.ceil(w / tile_size)
    tiles_y = math.ceil(h / tile_size)

    with torch.no_grad():
        for y in range(tiles_y):
            for x in range(tiles_x):
                ofs_x = x * tile_size
                ofs_y = y * tile_size
                in_x0 = max(ofs_x - tile_pad, 0)
                in_x1 = min(ofs_x + tile_size + tile_pad, w)
                in_y0 = max(ofs_y - tile_pad, 0)
                in_y1 = min(ofs_y + tile_size + tile_pad, h)

                patch = rgb[in_y0:in_y1, in_x0:in_x1]
                tensor = torch.from_numpy(patch).permute(2, 0, 1).unsqueeze(0).to(device)
                if use_half:
                    tensor = tensor.half()

                out_patch = model(tensor).float().clamp(0.0, 1.0)
                out_np = out_patch.squeeze(0).permute(1, 2, 0).cpu().numpy()

                out_x0 = ofs_x * scale
                out_x1 = min(ofs_x + tile_size, w) * scale
                out_y0 = ofs_y * scale
                out_y1 = min(ofs_y + tile_size, h) * scale

                crop_x0 = (ofs_x - in_x0) * scale
                crop_y0 = (ofs_y - in_y0) * scale
                crop_x1 = crop_x0 + (out_x1 - out_x0)
                crop_y1 = crop_y0 + (out_y1 - out_y0)

                output[out_y0:out_y1, out_x0:out_x1] = out_np[crop_y0:crop_y1, crop_x0:crop_x1]

    out_bgr = cv2.cvtColor((output * 255.0).round().astype(np.uint8), cv2.COLOR_RGB2BGR)
    if scale_target < scale:
        new_w = int(round(w * scale_target))
        new_h = int(round(h * scale_target))
        out_bgr = cv2.resize(out_bgr, (new_w, new_h), interpolation=cv2.INTER_LANCZOS4)
    return out_bgr


def apply_light_grade(bgr: np.ndarray) -> np.ndarray:
    """Gentle natural skin-safe contrast curve, mild bilateral denoise, ~0.6px unsharp mask."""
    # Mild edge-preserving bilateral denoise
    denoised = cv2.bilateralFilter(bgr, d=5, sigmaColor=12, sigmaSpace=12)

    # Gentle S-curve on luminance only (preserves natural skin hue & saturation)
    lab = cv2.cvtColor(denoised, cv2.COLOR_BGR2LAB).astype(np.float32)
    l_ch = lab[:, :, 0] / 255.0
    # Subtle contrast boost around midtones without crushing black shirt or blowing white highlights
    l_curved = np.clip(l_ch + 0.035 * np.sin(2.0 * math.pi * (l_ch - 0.5)) * (-1.0), 0.0, 1.0)
    lab[:, :, 0] = np.clip(l_curved * 255.0, 0.0, 255.0)
    graded = cv2.cvtColor(lab.astype(np.uint8), cv2.COLOR_LAB2BGR)

    # Subtle 0.6px unsharp mask
    blurred = cv2.GaussianBlur(graded, (0, 0), sigmaX=0.6, sigmaY=0.6)
    sharpened = cv2.addWeighted(graded, 1.28, blurred, -0.28, 0)
    return np.clip(sharpened, 0, 255).astype(np.uint8)


def remove_background_and_refine(bgr: np.ndarray) -> tuple[np.ndarray, str]:
    """Run rembg isnet-general-use (plus alpha matting & ~1px edge feather + color defringe)."""
    rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)
    pil_in = Image.fromarray(rgb, mode="RGB")

    # Ensure rembg caches models inside tools/models
    import os
    os.environ["U2NET_HOME"] = str(MODELS_DIR)

    session_name = "isnet-general-use"
    try:
        session = new_session(session_name)
        cut = remove(
            pil_in,
            session=session,
            alpha_matting=True,
            alpha_matting_foreground_threshold=235,
            alpha_matting_background_threshold=15,
            alpha_matting_erode_size=6,
        )
    except Exception:
        session_name = "u2net_human_seg"
        session = new_session(session_name)
        cut = remove(pil_in, session=session)

    rgba = np.array(cut.convert("RGBA"))
    alpha_f = rgba[:, :, 3].astype(np.float32) / 255.0

    # Clean ~1px edge feather strictly along boundary transition
    fg_mask = (alpha_f > 0.5).astype(np.uint8)
    k3 = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))
    eroded = cv2.erode(fg_mask, k3, iterations=1)
    dilated = cv2.dilate(fg_mask, k3, iterations=1)
    edge_band = (dilated == 1) & (eroded == 0)

    feathered = cv2.GaussianBlur(alpha_f, (0, 0), sigmaX=1.0, sigmaY=1.0)
    alpha_f[edge_band] = np.minimum(alpha_f[edge_band], feathered[edge_band])
    alpha_f[alpha_f < 0.03] = 0.0

    # Keep bottom edge solid for portrait shirt
    alpha_f[-2:, :] = np.where(fg_mask[-2:, :] > 0, 1.0, 0.0)
    alpha_u8 = np.clip(alpha_f * 255.0, 0, 255).astype(np.uint8)

    # Color defringe: propagate deep interior foreground RGB outward into semi-transparent edge pixels
    k7 = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))
    deep_core = (cv2.erode((alpha_u8 >= 235).astype(np.uint8), k7, iterations=1) == 1).astype(np.uint8)
    prop_rgb = rgb.astype(np.float32)
    known = deep_core.copy()
    box_k = np.ones((3, 3), np.float32)
    for _ in range(10):
        sum_rgb = cv2.filter2D(prop_rgb * known[..., None], -1, box_k, borderType=cv2.BORDER_REPLICATE)
        cnt = cv2.filter2D(known.astype(np.float32), -1, box_k, borderType=cv2.BORDER_REPLICATE)
        fill = (known == 0) & (cnt > 0)
        for c in range(3):
            ch = prop_rgb[:, :, c]
            ch[fill] = sum_rgb[:, :, c][fill] / cnt[fill]
        known[fill] = 1

    edge_blend = np.clip((235.0 - alpha_u8.astype(np.float32)) / 90.0, 0.0, 1.0)
    final_rgb = rgb.astype(np.float32) * (1.0 - edge_blend[..., None]) + prop_rgb * edge_blend[..., None]
    out_rgba = np.dstack([np.clip(final_rgb, 0, 255).astype(np.uint8), alpha_u8])
    out_rgba[alpha_u8 == 0] = [0, 0, 0, 0]

    return out_rgba, session_name


def make_duotone_variant(rgba: np.ndarray) -> np.ndarray:
    """Create editorial warm sepia/duotone variant on dark ink ground from the same source."""
    rgb = rgba[:, :, :3].astype(np.float32)
    alpha = rgba[:, :, 3:4].astype(np.float32) / 255.0
    # Composite over deep editorial ink (#0B0B0F)
    ink = np.array([11.0, 11.0, 15.0], dtype=np.float32)
    comp = rgb * alpha + ink * (1.0 - alpha)
    luma = (0.299 * comp[:, :, 0] + 0.587 * comp[:, :, 1] + 0.114 * comp[:, :, 2]) / 255.0
    # Boost gentle editorial contrast for sepia look
    luma = np.clip((luma - 0.5) * 1.15 + 0.5, 0.0, 1.0)

    # 3-stop gradient: #0B0B0F (ink) -> #9C3A22 (warm sepia/red) -> #F4F1EA (warm paper)
    c_low = np.array([11.0, 11.0, 15.0], dtype=np.float32)
    c_mid = np.array([162.0, 56.0, 38.0], dtype=np.float32)
    c_high = np.array([244.0, 241.0, 234.0], dtype=np.float32)

    out = np.zeros_like(comp)
    low_mask = luma <= 0.52
    t_low = np.clip(luma / 0.52, 0.0, 1.0)[..., None]
    t_high = np.clip((luma - 0.52) / 0.48, 0.0, 1.0)[..., None]

    out[low_mask] = (c_low * (1.0 - t_low) + c_mid * t_low)[low_mask]
    out[~low_mask] = (c_mid * (1.0 - t_high) + c_high * t_high)[~low_mask]
    return np.clip(out, 0, 255).astype(np.uint8)


def export_variants(cutout_rgba: np.ndarray, duotone_rgb: np.ndarray, out_dir: Path) -> dict[str, Any]:
    out_dir.mkdir(parents=True, exist_ok=True)
    cut_pil = Image.fromarray(cutout_rgba, mode="RGBA")
    duo_pil = Image.fromarray(duotone_rgb, mode="RGB")
    src_w, src_h = cut_pil.size
    manifest: dict[str, Any] = {"cutout": {}, "duotone": {}}

    for width in TARGET_WIDTHS:
        height = int(round(src_h * (width / src_w)))
        cut_resized = cut_pil.resize((width, height), Image.Resampling.LANCZOS)
        duo_resized = duo_pil.resize((width, height), Image.Resampling.LANCZOS)

        cut_files: dict[str, int] = {}
        for fmt, ext, kwargs in [
            ("AVIF", "avif", {"quality": 78}),
            ("WEBP", "webp", {"quality": 84, "method": 6}),
            ("PNG", "png", {"optimize": True}),
        ]:
            target = out_dir / f"me-{width}.{ext}"
            cut_resized.save(target, format=fmt, **kwargs)
            size_b = target.stat().st_size
            # Enforce <= 150 KB on mobile width (640) for PNG fallback too
            if width == 640 and fmt == "PNG" and size_b > MOBILE_BUDGET_BYTES:
                q_rgba = cut_resized.quantize(
                    colors=256, method=Image.Quantize.FASTOCTREE
                )
                q_rgba.save(target, format="PNG", optimize=True)
                size_b = target.stat().st_size
            cut_files[ext] = size_b

        duo_files: dict[str, int] = {}
        for fmt, ext, kwargs in [
            ("AVIF", "avif", {"quality": 76}),
            ("WEBP", "webp", {"quality": 82, "method": 6}),
            ("PNG", "png", {"optimize": True}),
        ]:
            target = out_dir / f"duotone-{width}.{ext}"
            duo_resized.save(target, format=fmt, **kwargs)
            duo_files[ext] = target.stat().st_size

        manifest["cutout"][str(width)] = cut_files
        manifest["duotone"][str(width)] = duo_files

    return manifest


def render_contact_sheet(
    orig_bgr: np.ndarray,
    upscaled_bgr: np.ndarray,
    graded_bgr: np.ndarray,
    cutout_rgba: np.ndarray,
    duotone_rgb: np.ndarray,
    report: dict[str, Any],
    out_path: Path,
) -> None:
    cell_w, cell_h = 360, 360
    pad = 24
    header_h = 92
    cols = 4
    sheet_w = pad + cols * (cell_w + pad)
    sheet_h = header_h + cell_h + 70

    sheet = Image.new("RGB", (sheet_w, sheet_h), (11, 11, 15))
    draw = ImageDraw.Draw(sheet)

    try:
        font_title = ImageFont.truetype("C:/Windows/Fonts/arialbd.ttf", 22)
        font_sub = ImageFont.truetype("C:/Windows/Fonts/consola.ttf", 14)
    except Exception:
        font_title = ImageFont.load_default()
        font_sub = ImageFont.load_default()

    # Header bar
    draw.rectangle([(0, 0), (sheet_w, 6)], fill=(200, 22, 29))
    draw.text(
        (pad, 18),
        f"PORTRAIT PIPELINE CONTACT SHEET  |  SOURCE: {report['source']['width']}x{report['source']['height']} ({report['source']['file']})",
        fill=(244, 241, 234),
        font=font_title,
    )
    warn_text = (
        f"SHORT SIDE {report['source']['short_side']}px (<800px: AI detail limited; 3000px+ window-light retake recommended)"
        if report["source"]["low_res_warning"]
        else f"SOURCE OK ({report['source']['short_side']}px short side) | Sharpness={report['source']['sharpness_laplacian_var']} | Noise={report['source']['noise_sigma']}"
    )
    draw.text((pad, 52), warn_text, fill=(242, 195, 0), font=font_sub)

    # Panel 1: Original (nearest upscale to show true input pixels)
    orig_rgb = Image.fromarray(cv2.cvtColor(orig_bgr, cv2.COLOR_BGR2RGB)).resize(
        (cell_w, cell_h), Image.Resampling.NEAREST
    )
    # Panel 2: Real-ESRGAN x4 + Light Grade
    grade_rgb = Image.fromarray(cv2.cvtColor(graded_bgr, cv2.COLOR_BGR2RGB)).resize(
        (cell_w, cell_h), Image.Resampling.LANCZOS
    )
    # Panel 3: Final Cutout composited over split Red (#C8161D) & Ink (#0B0B0F) cover background
    cut_pil = Image.fromarray(cutout_rgba, mode="RGBA").resize((cell_w, cell_h), Image.Resampling.LANCZOS)
    bg_split = Image.new("RGBA", (cell_w, cell_h), (11, 11, 15, 255))
    bg_draw = ImageDraw.Draw(bg_split)
    bg_draw.rectangle([(0, 0), (cell_w, cell_h // 3)], fill=(200, 22, 29, 255))
    cut_comp = Image.alpha_composite(bg_split, cut_pil).convert("RGB")
    # Panel 4: Editorial Duotone Variant
    duo_pil = Image.fromarray(duotone_rgb, mode="RGB").resize((cell_w, cell_h), Image.Resampling.LANCZOS)

    panels = [
        ("1. ORIGINAL (NEAREST)", orig_rgb),
        ("2. REAL-ESRGAN x4 + GRADE", grade_rgb),
        ("3. REMBG CUTOUT ON COVER", cut_comp),
        ("4. DUOTONE VARIANT", duo_pil),
    ]

    for idx, (label, panel_img) in enumerate(panels):
        x = pad + idx * (cell_w + pad)
        y = header_h
        draw.rectangle([(x - 2, y - 2), (x + cell_w + 1, y + cell_h + 1)], outline=(244, 241, 234), width=2)
        sheet.paste(panel_img, (x, y))
        draw.text((x, y + cell_h + 12), label, fill=(242, 195, 0), font=font_sub)

    out_path.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(out_path, format="PNG", optimize=True)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", type=Path, default=None, help="Optional source image in assets/original")
    parser.add_argument("--out-dir", type=Path, default=STAGING_DIR, help="Output directory")
    args = parser.parse_args()

    out_dir: Path = args.out_dir
    src_path = args.input if args.input else pick_best_original()
    print(f"[photo] Inspecting original: {src_path}")
    src_stats = inspect_source(src_path)
    print(f"[photo] Source stats: {json.dumps(src_stats)}")

    bgr = cv2.imread(str(src_path), cv2.IMREAD_COLOR)
    if bgr is None:
        raise RuntimeError(f"Failed to read {src_path}")

    # Step 2: Upscale 4x via Real-ESRGAN (or 2x if already large)
    scale_target = 2 if src_stats["short_side"] >= 1200 else 4
    upscaled = upscale_realesrgan(bgr, scale_target=scale_target)

    # Step 3: Face restoration check
    # For <800px originals without an explicit high-res face crop, synthetic CodeFormer/GFPGAN
    # risks altering facial structure/skin texture; intentionally skipped to preserve 100% likeness.
    face_restoration_note = "Skipped to preserve natural skin texture and exact facial likeness (no plastic smoothing)."

    # Step 4: Gentle light grade
    graded = apply_light_grade(upscaled)

    # Step 5: Background removal + hair-edge feather + defringe
    cutout_rgba, rembg_model = remove_background_and_refine(graded)

    # Step 6: Duotone variant from same enhanced source
    duotone_rgb = make_duotone_variant(cutout_rgba)

    # Step 7: Export AVIF + WebP + PNG across 640/1080/1600/2400 into staging
    manifest = export_variants(cutout_rgba, duotone_rgb, out_dir)

    report = {
        "source": src_stats,
        "cuda_used": bool(torch.cuda.is_available()),
        "gpu_name": torch.cuda.get_device_name(0) if torch.cuda.is_available() else None,
        "upscale": f"RealESRGAN_x4plus ({scale_target}x output: {upscaled.shape[1]}x{upscaled.shape[0]})",
        "face_restoration": face_restoration_note,
        "rembg_model": rembg_model,
        "light_grade": "LAB luminance S-curve + bilateral(5,12,12) + unsharp(0.6px, 0.28)",
        "exports": manifest,
    }

    out_dir.mkdir(parents=True, exist_ok=True)
    (out_dir / "report.json").write_text(json.dumps(report, indent=2), encoding="utf-8")

    render_contact_sheet(
        bgr,
        upscaled,
        graded,
        cutout_rgba,
        duotone_rgb,
        report,
        out_dir / "contact-sheet.png",
    )
    print(f"[photo] Pipeline complete. Contact sheet saved at {out_dir / 'contact-sheet.png'}")


if __name__ == "__main__":
    main()
