import os
import sys
from tqdm import tqdm
from PIL import Image


def compress(img_dir, out_name="webp", quality=80):
    """Write a WebP copy of every image in img_dir at its full size.

    The first version shrank everything to 325x325 PNGs, which the page shows at
    384px and larger, so the images looked soft and each one weighed about 236 KB.
    WebP at the original size is sharper and several times smaller.

    Upload the output folder for each prompt (01, 02, 03) to S3 under one prefix,
    for example webp/01/, then set IMAGE_DIR=webp and IMAGE_EXT=webp on the server.
    """
    out_dir = os.path.join(img_dir, out_name)
    os.makedirs(out_dir, exist_ok=True)

    img_files = [
        f
        for f in os.listdir(img_dir)
        if f.endswith(".jpg") or f.endswith(".jpeg") or f.endswith(".png")
    ]

    for img_file in tqdm(img_files):
        name = os.path.splitext(img_file)[0] + ".webp"
        with Image.open(os.path.join(img_dir, img_file)) as img:
            img.convert("RGB").save(
                os.path.join(out_dir, name), "WEBP", quality=quality, method=6
            )


if __name__ == "__main__":
    # python scripts/compress_images.py images/01/samples/
    compress(sys.argv[1] if len(sys.argv) > 1 else "images/01/samples/")
