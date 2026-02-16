#!/usr/bin/env python3
"""Remove background from images using RMBG-2.0 on Apple Silicon."""

import argparse
import sys
from pathlib import Path

import torch
from PIL import Image
from torchvision import transforms
from transformers import AutoModelForImageSegmentation


def load_model(device: torch.device) -> AutoModelForImageSegmentation:
    model = AutoModelForImageSegmentation.from_pretrained(
        "briaai/RMBG-2.0", trust_remote_code=True
    )
    model.eval()
    model.to(device)
    return model


def remove_background(model, image_path: str, device: torch.device) -> Image.Image:
    transform = transforms.Compose(
        [
            transforms.Resize((1024, 1024)),
            transforms.ToTensor(),
            transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225]),
        ]
    )

    image = Image.open(image_path).convert("RGB")
    input_tensor = transform(image).unsqueeze(0).to(device)

    with torch.no_grad():
        prediction = model(input_tensor)[-1].sigmoid().cpu()

    mask = prediction[0].squeeze()
    mask_pil = transforms.ToPILImage()(mask).resize(image.size)
    image.putalpha(mask_pil)
    return image


def main():
    parser = argparse.ArgumentParser(description="Remove background from images using RMBG-2.0")
    parser.add_argument("input", nargs="+", help="Input image path(s)")
    parser.add_argument("-o", "--output-dir", default=None, help="Output directory (default: same as input)")
    args = parser.parse_args()

    device = torch.device("mps")
    print(f"Using device: {device}")

    print("Loading RMBG-2.0 model...")
    model = load_model(device)
    print("Model loaded.")

    for input_path in args.input:
        path = Path(input_path)
        if not path.exists():
            print(f"Skipping {input_path}: file not found")
            continue

        out_dir = Path(args.output_dir) if args.output_dir else path.parent
        out_dir.mkdir(parents=True, exist_ok=True)
        output_path = out_dir / f"{path.stem}_no_bg.png"

        print(f"Processing {path.name}...")
        result = remove_background(model, str(path), device)
        result.save(str(output_path))
        print(f"Saved: {output_path}")

    print("Done.")


if __name__ == "__main__":
    main()
