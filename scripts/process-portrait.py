"""
Process the studio-lit headshot PNG into a crisp, transparent-background,
<=150 KB RGBA PNG at public/me.png (zero white halo on red/blue/ink surfaces),
and optionally generate a compact <=25 KB WebP crop at public/side-portrait.webp
for the CoverHero duotone side strip.
"""

from pathlib import Path
import cv2
import numpy as np
from PIL import Image

STUDIO_SOURCE_PATH = Path(
    "C:/Users/Prakitesh/.gemini/antigravity/brain/"
    "287a23b4-69d3-4f9b-af16-37a8c48863ab/.user_uploaded/"
    "media_1796506699865_7c9228be.png"
)
SIDE_SOURCE_PATH = Path(
    "C:/Users/Prakitesh/.gemini/antigravity/brain/"
    "287a23b4-69d3-4f9b-af16-37a8c48863ab/.user_uploaded/"
    "media_1796504307217_7375cb55.jpg"
)
OUTPUT_PATH = Path("d:/Documents/portfollio/public/me.png")
SIDE_OUTPUT_PATH = Path("d:/Documents/portfollio/public/side-portrait.webp")
MAX_BYTES = 150 * 1024
MAX_SIDE_BYTES = 25 * 1024


def extract_exterior_white_mask(bgr: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    """
    Flood-fill ONLY from exterior borders (top, left, right) so interior highlights
    (eye whites, glasses reflections) are 100% preserved.
    """
    h, w = bgr.shape[:2]
    corners = np.vstack(
        [
            bgr[:12, :12].reshape(-1, 3),
            bgr[:12, w - 12 :].reshape(-1, 3),
        ]
    )
    bg_color = np.median(corners, axis=0).astype(np.float32)

    diff = np.linalg.norm(bgr.astype(np.float32) - bg_color[None, None, :], axis=2)
    min_ch = bgr.min(axis=2)
    max_ch = bgr.max(axis=2)
    chroma = max_ch.astype(np.int16) - min_ch.astype(np.int16)

    # Candidate background pixels: near white and low chroma
    bg_cand = ((diff < 42.0) & (min_ch > 212) & (chroma < 30)).astype(np.uint8)

    # Keep only connected components touching top, left, or right borders (never bottom shirt edge)
    num_labels, labels = cv2.connectedComponents(bg_cand, connectivity=4)
    border_labels = set(np.unique(labels[0, :]).tolist())
    border_labels.update(np.unique(labels[: int(h * 0.85), 0]).tolist())
    border_labels.update(np.unique(labels[: int(h * 0.85), w - 1]).tolist())
    border_labels.discard(0)

    ext_bg = np.isin(labels, list(border_labels)).astype(np.uint8)

    # Also catch tiny enclosed pure-white gaps strictly in the outer hair-curl halo
    # (outside the central face/glasses region)
    face_protect = np.zeros((h, w), dtype=np.uint8)
    cv2.ellipse(
        face_protect,
        (w // 2, int(h * 0.44)),
        (int(w * 0.25), int(h * 0.27)),
        0,
        0,
        360,
        1,
        -1,
    )
    outer_pure_white = (
        (diff < 24.0) & (min_ch > 232) & (chroma < 18) & (face_protect == 0)
    ).astype(np.uint8)
    # Only include small isolated pockets (< 400 px) in the hair halo
    num_p, p_labels, p_stats, _ = cv2.connectedComponentsWithStats(outer_pure_white, connectivity=4)
    for lbl in range(1, num_p):
        area = p_stats[lbl, cv2.CC_STAT_AREA]
        top_y = p_stats[lbl, cv2.CC_STAT_TOP]
        if area < 400 and top_y < int(h * 0.65):
            ext_bg[p_labels == lbl] = 1

    return ext_bg, bg_color


def build_clean_alpha_and_decontaminate(
    bgr: np.ndarray, ext_bg: np.ndarray, bg_color: np.ndarray
) -> tuple[np.ndarray, np.ndarray]:
    """
    Build a smooth, halo-free alpha matte around the exterior boundary and
    un-premultiply + propagate interior foreground RGB into edge pixels.
    """
    h, w = bgr.shape[:2]
    fg_rough = (1 - ext_bg).astype(np.uint8)

    # Identify transition band: 6px inward from exterior background, 2px outward
    k3 = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))
    k11 = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (11, 11))
    k15 = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15))
    fg_eroded = cv2.erode(fg_rough, k11, iterations=1)
    fg_deep_core = cv2.erode(fg_rough, k15, iterations=1)
    bg_dilated = cv2.dilate(ext_bg, k3, iterations=1)
    transition_band = (fg_eroded == 0) & (ext_bg == 0)
    outer_rim = (bg_dilated == 1) & (ext_bg == 0)

    diff = np.linalg.norm(bgr.astype(np.float32) - bg_color[None, None, :], axis=2)

    alpha_f = fg_rough.astype(np.float32)

    # In the transition band, refine alpha using color distance to white background
    ramp = np.clip((diff - 48.0) / 108.0, 0.0, 1.0)
    alpha_f[transition_band] = np.minimum(alpha_f[transition_band], ramp[transition_band])
    alpha_f[outer_rim] = np.clip((diff[outer_rim] - 64.0) / 112.0, 0.0, 1.0)

    # Gentle anti-aliased edge smoothing strictly within 2px of transition band
    alpha_blur = cv2.GaussianBlur(alpha_f, (0, 0), sigmaX=0.65, sigmaY=0.65)
    blend_band = cv2.dilate(transition_band.astype(np.uint8), k3, iterations=1) > 0
    alpha_f[blend_band] = alpha_blur[blend_band]

    # Enforce exact alpha = 0 for all exterior background pixels outside a tight 2px feather
    k5 = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
    strict_exterior = cv2.erode(ext_bg, k5, iterations=1) == 1
    alpha_f[strict_exterior] = 0.0

    # Keep bottom shirt edge solid
    alpha_f[-3:, :] = np.where(fg_rough[-3:, :] > 0, 1.0, 0.0)
    alpha = np.clip(alpha_f * 255.0, 0, 255).astype(np.uint8)
    # Eliminate any faint residual alpha noise (< 8/255)
    alpha[alpha < 8] = 0

    # Decontaminate edge pixels strictly from deep interior foreground RGB (never grey edge pixels)
    core_mask = ((fg_deep_core == 1) & (alpha >= 245)).astype(np.uint8)
    known = core_mask.copy()
    prop_bgr = bgr.astype(np.float32)
    box_k = np.ones((3, 3), np.float32)
    for _ in range(10):
        sum_rgb = cv2.filter2D(
            prop_bgr * known[..., None], -1, box_k, borderType=cv2.BORDER_REPLICATE
        )
        cnt = cv2.filter2D(known.astype(np.float32), -1, box_k, borderType=cv2.BORDER_REPLICATE)
        fill_mask = (known == 0) & (cnt > 0)
        for c in range(3):
            ch = prop_bgr[:, :, c]
            ch[fill_mask] = sum_rgb[:, :, c][fill_mask] / cnt[fill_mask]
        known[fill_mask] = 1

    # Replace rim RGB cleanly with propagated true foreground color + slight un-premultiplication
    a_safe = np.maximum(alpha_f, 0.12)
    unblended = (bgr.astype(np.float32) - (1.0 - alpha_f[..., None]) * bg_color[None, None, :]) / a_safe[..., None]
    unblended = np.clip(unblended, 0.0, 255.0)

    rim_weight = np.where(fg_deep_core == 1, 0.0, 1.0).astype(np.float32)
    # Use propagated true interior color wherever alpha < 240, fading smoothly into unblended
    prop_mix = np.clip((245.0 - alpha.astype(np.float32)) / 65.0, 0.0, 1.0)
    decontam_rgb = unblended * (1.0 - prop_mix[..., None]) + prop_bgr * prop_mix[..., None]
    out_bgr = bgr.astype(np.float32) * (1.0 - rim_weight[..., None]) + decontam_rgb * rim_weight[..., None]

    return np.clip(out_bgr, 0, 255).astype(np.uint8), alpha


def process_main_portrait() -> None:
    if not STUDIO_SOURCE_PATH.exists():
        raise FileNotFoundError(f"Studio portrait not found: {STUDIO_SOURCE_PATH}")

    raw = cv2.imread(str(STUDIO_SOURCE_PATH), cv2.IMREAD_UNCHANGED)
    if raw is None:
        raise RuntimeError("Failed to read studio portrait.")

    bgr_raw = raw[:, :, :3] if raw.shape[2] == 4 else raw
    # Clean 3x upscale (180x180 -> 540x540) for crisp hair curl alpha matte
    bgr = cv2.resize(bgr_raw, (540, 540), interpolation=cv2.INTER_LANCZOS4)

    ext_bg, bg_color = extract_exterior_white_mask(bgr)
    clean_bgr, alpha = build_clean_alpha_and_decontaminate(bgr, ext_bg, bg_color)

    rgb = cv2.cvtColor(clean_bgr, cv2.COLOR_BGR2RGB)
    rgba = np.dstack([rgb, alpha])
    # Guarantee every transparent pixel is pure (0, 0, 0, 0) so lossy AVIF/WebP compression
    # in next/image never leaks white RGB into a faint dark-gray box over #0B0B0F
    rgba[alpha == 0] = [0, 0, 0, 0]

    # Verify exterior corners and outer 15px border bands above shoulders have exact alpha == 0
    assert rgba.shape == (540, 540, 4), f"Expected 540x540x4, got {rgba.shape}"
    assert rgba[:40, :40, 3].max() == 0, "Top-left corner has non-zero alpha"
    assert rgba[:40, -40:, 3].max() == 0, "Top-right corner has non-zero alpha"
    assert rgba[:440, :15, 3].max() == 0, "Left 15px exterior band has non-zero alpha"
    assert rgba[:440, -15:, 3].max() == 0, "Right 15px exterior band has non-zero alpha"
    assert rgba[0, :140, 3].max() == 0 and rgba[0, -140:, 3].max() == 0, "Top exterior corners have non-zero alpha"

    pil_img = Image.fromarray(rgba, mode="RGBA")

    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    # Save full-color crisp RGBA first if <= 150 KB; otherwise apply FASTOCTREE + FS dithering
    pil_img.save(OUTPUT_PATH, format="PNG", optimize=True)
    size_bytes = OUTPUT_PATH.stat().st_size

    if size_bytes > MAX_BYTES:
        alpha_ch = pil_img.getchannel("A")
        rgb_q = pil_img.convert("RGB").quantize(
            colors=256,
            method=Image.Quantize.FASTOCTREE,
            dither=Image.Dither.FLOYDSTEINBERG,
        )
        out_rgba = rgb_q.convert("RGBA")
        out_rgba.putalpha(alpha_ch)
        out_rgba.save(OUTPUT_PATH, format="PNG", optimize=True)
        size_bytes = OUTPUT_PATH.stat().st_size

    if size_bytes > MAX_BYTES:
        quantized = pil_img.quantize(colors=256, method=Image.Quantize.FASTOCTREE)
        quantized.save(OUTPUT_PATH, format="PNG", optimize=True)
        size_bytes = OUTPUT_PATH.stat().st_size

    assert size_bytes <= MAX_BYTES, f"Cutout exceeds {MAX_BYTES} bytes: {size_bytes}"
    print(f"Saved {OUTPUT_PATH} ({pil_img.size[0]}x{pil_img.size[1]}, {size_bytes} bytes)")


def process_side_portrait() -> None:
    if not SIDE_SOURCE_PATH.exists():
        return
    with Image.open(SIDE_SOURCE_PATH) as im:
        im = im.convert("RGB")
        # Crop vertical 3:4 portrait framing centered on Prakitesh
        w, h = im.size
        crop_w = int(h * 0.72)
        left = max(0, (w - crop_w) // 2 - 12)
        cropped = im.crop((left, 20, min(w, left + crop_w), h))
        resized = cropped.resize((240, 320), Image.Resampling.LANCZOS)
        SIDE_OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
        resized.save(SIDE_OUTPUT_PATH, format="WEBP", quality=78, method=6)
        side_bytes = SIDE_OUTPUT_PATH.stat().st_size
        assert side_bytes <= MAX_SIDE_BYTES, f"Side portrait exceeds {MAX_SIDE_BYTES}: {side_bytes}"
        print(f"Saved {SIDE_OUTPUT_PATH} ({resized.size[0]}x{resized.size[1]}, {side_bytes} bytes)")


if __name__ == "__main__":
    process_main_portrait()
    process_side_portrait()
