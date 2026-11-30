#!/usr/bin/env python3
"""
Builds web icons, optimized copies of talisman artwork, and 1200x630 Open Graph
cards for the amulet_share_page static site from the Amulet mobile app assets.
"""

from pathlib import Path
import shutil
from PIL import Image, ImageDraw, ImageFilter, ImageOps

APP_ROOT = Path("/Users/obang/Workspace/Amulet/app")
SITE_ROOT = Path("/Users/obang/Workspace_react/amulet_share_page")

ICON_SRC = APP_ROOT / "android/fastlane/metadata/android/ko-KR/images/icon.png"
BG_SRC = APP_ROOT / "src/res/images/background/amulet.jpg"
AMULET_IMG_DIR = APP_ROOT / "src/res/images/amulet_img"


def make_rounded_mask(size: tuple[int, int], radius: int) -> Image.Image:
    mask = Image.new("L", size, 0)
    draw = ImageDraw.Draw(mask)
    draw.rounded_rectangle([(0, 0), (size[0] - 1, size[1] - 1)], radius=radius, fill=255)
    return mask


def prepare_bg_canvas(bg_img: Image.Image, width: int = 1200, height: int = 630) -> Image.Image:
    canvas = ImageOps.fit(bg_img.convert("RGBA"), (width, height), method=Image.Resampling.LANCZOS)
    overlay = Image.new("RGBA", (width, height), (15, 12, 9, 184))
    return Image.alpha_composite(canvas, overlay)


def paste_card_with_shadow(
    base: Image.Image,
    card: Image.Image,
    center_x: int,
    center_y: int,
    radius: int = 14,
    shadow_alpha: int = 170,
) -> Image.Image:
    w, h = card.size
    mask = make_rounded_mask((w, h), radius)

    # Soft drop shadow
    pad = 28
    shadow_layer = Image.new("RGBA", (w + pad * 2, h + pad * 2), (0, 0, 0, 0))
    shadow_box = Image.new("RGBA", (w, h), (0, 0, 0, shadow_alpha))
    shadow_layer.paste(shadow_box, (pad, pad), mask)
    shadow_layer = shadow_layer.filter(ImageFilter.GaussianBlur(14))

    tl_x = center_x - w // 2
    tl_y = center_y - h // 2
    base.paste(shadow_layer, (tl_x - pad, tl_y - pad + 8), shadow_layer)

    # Card image
    rounded = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    rounded.paste(card.convert("RGBA"), (0, 0), mask)
    base.paste(rounded, (tl_x, tl_y), rounded)

    # Subtle 1px light border
    border_layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(border_layer)
    draw.rounded_rectangle(
        [(0, 0), (w - 1, h - 1)],
        radius=radius,
        outline=(255, 255, 255, 42),
        width=2,
    )
    base.paste(border_layer, (tl_x, tl_y), border_layer)
    return base


def build_icons() -> Image.Image:
    icon = Image.open(ICON_SRC).convert("RGBA")

    # Multi-size favicon.ico
    icon.save(
        SITE_ROOT / "favicon.ico",
        format="ICO",
        sizes=[(16, 16), (32, 32), (48, 48)],
    )

    icon.resize((32, 32), Image.Resampling.LANCZOS).save(SITE_ROOT / "favicon-32x32.png")
    icon.resize((180, 180), Image.Resampling.LANCZOS).save(SITE_ROOT / "apple-touch-icon.png")
    icon.resize((192, 192), Image.Resampling.LANCZOS).save(SITE_ROOT / "logo192.png")
    icon.resize((512, 512), Image.Resampling.LANCZOS).save(SITE_ROOT / "logo512.png")
    icon.resize((192, 192), Image.Resampling.LANCZOS).save(SITE_ROOT / "ic_app.png")
    return icon


def build_og_and_assets(icon: Image.Image) -> None:
    bg_dir = SITE_ROOT / "assets/bg"
    amulet_dir = SITE_ROOT / "assets/amulet"
    og_dir = SITE_ROOT / "assets/og"
    bg_dir.mkdir(parents=True, exist_ok=True)
    amulet_dir.mkdir(parents=True, exist_ok=True)
    og_dir.mkdir(parents=True, exist_ok=True)

    shutil.copy2(BG_SRC, bg_dir / "amulet.jpg")
    bg_img = Image.open(BG_SRC)

    for idx in range(1, 37):
        padded = f"{idx:02d}"
        src_png = AMULET_IMG_DIR / f"amulet_{padded}.png"
        dst_png = amulet_dir / f"amulet_{padded}.png"
        shutil.copy2(src_png, dst_png)

        amulet_img = Image.open(src_png).convert("RGBA")
        target_h = 530
        target_w = round(amulet_img.width * (target_h / amulet_img.height))
        resized = amulet_img.resize((target_w, target_h), Image.Resampling.LANCZOS)

        og_canvas = prepare_bg_canvas(bg_img, 1200, 630)
        og_canvas = paste_card_with_shadow(og_canvas, resized, 600, 315, radius=14, shadow_alpha=185)
        og_canvas.convert("RGB").save(og_dir / f"og_{padded}.jpg", quality=84, optimize=True)

    # Home OG card: amulet_16 & amulet_24 flanking the centered rounded app icon
    home_canvas = prepare_bg_canvas(bg_img, 1200, 630)
    for idx, x_pos in ((16, 330), (24, 870)):
        side_img = Image.open(AMULET_IMG_DIR / f"amulet_{idx:02d}.png").convert("RGBA")
        side_h = 430
        side_w = round(side_img.width * (side_h / side_img.height))
        side_resized = side_img.resize((side_w, side_h), Image.Resampling.LANCZOS)
        # Slightly soften side cards so centered app icon stands out
        alpha_band = side_resized.getchannel("A").point(lambda p: int(p * 0.72))
        side_resized.putalpha(alpha_band)
        home_canvas = paste_card_with_shadow(home_canvas, side_resized, x_pos, 315, radius=12, shadow_alpha=140)

    center_icon = icon.resize((220, 220), Image.Resampling.LANCZOS)
    home_canvas = paste_card_with_shadow(home_canvas, center_icon, 600, 315, radius=46, shadow_alpha=210)
    home_canvas.convert("RGB").save(og_dir / "og_home.jpg", quality=85, optimize=True)


def main() -> None:
    icon = build_icons()
    build_og_and_assets(icon)
    print("Built icons, 36 amulets, and 37 OG cards successfully.")


if __name__ == "__main__":
    main()
