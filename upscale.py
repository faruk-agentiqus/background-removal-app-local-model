"""Image upscaling using Real-ESRGAN on Apple Silicon."""

import torch
from PIL import Image

from real_esrgan import RealESRGAN


def load_upscale_model(device: torch.device) -> RealESRGAN:
    model = RealESRGAN(device, scale=4)
    model.load_weights("weights/RealESRGAN_x4.pth", download=True)
    return model


def upscale_image(model: RealESRGAN, image_path: str) -> Image.Image:
    image = Image.open(image_path).convert("RGB")
    return model.predict(image)
