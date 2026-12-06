"""Outils image locaux et gratuits (CPU, onnxruntime) :
- detourer(img) : masque de premier plan avec ISNet general-use (imgly/isnet-general-onnx, licence MIT)
- agrandir(img) : super-résolution x4 avec Real-ESRGAN x4plus (bukuroo/RealESRGAN-ONNX, licence BSD-3)
Les modèles sont téléchargés depuis Hugging Face dans le dossier donné par BF_MODELES."""
import os
import numpy as np
import onnxruntime as ort
from PIL import Image

os.environ.setdefault('HF_HUB_DISABLE_XET', '1')
DOSSIER = os.environ.get('BF_MODELES', os.path.expanduser('~/.cache/bf-modeles'))
_s = {}


def _session(depot, fichier):
    if fichier not in _s:
        from huggingface_hub import hf_hub_download
        p = hf_hub_download(depot, fichier, local_dir=DOSSIER)
        _s[fichier] = ort.InferenceSession(p, providers=['CPUExecutionProvider'])
    return _s[fichier]


def detourer(img: Image.Image) -> np.ndarray:
    """Masque float32 0..1 à la taille de l'image."""
    s = _session('imgly/isnet-general-onnx', 'onnx/model_fp16.onnx')
    x = np.asarray(img.convert('RGB').resize((1024, 1024), Image.BILINEAR), dtype=np.float32) / 255.0
    x = (x - 0.5) / 1.0
    x = x.transpose(2, 0, 1)[None]
    m = s.run(None, {s.get_inputs()[0].name: x})[0][0, 0]
    m = (m - m.min()) / max(1e-6, m.max() - m.min())
    return np.asarray(Image.fromarray((m * 255).astype(np.uint8)).resize(img.size, Image.BILINEAR), dtype=np.float32) / 255.0


def agrandir(img: Image.Image) -> Image.Image:
    """Real-ESRGAN x4 par tuiles de 128 px avec recouvrement (fondu linéaire)."""
    s = _session('bukuroo/RealESRGAN-ONNX', 'realesrgan_x4plus-128.onnx')
    a = np.asarray(img.convert('RGB'), dtype=np.float32) / 255.0
    H, W = a.shape[:2]
    T, R = 128, 16
    pas = T - 2 * R
    ph, pw = max(T, H), max(T, W)
    src = np.pad(a, ((0, ph - H), (0, pw - W), (0, 0)), mode='reflect')
    out = np.zeros((ph * 4, pw * 4, 3), np.float32)
    poids = np.zeros((ph * 4, pw * 4, 1), np.float32)
    rampe = np.minimum(np.arange(T * 4) + 1, np.arange(T * 4)[::-1] + 1).astype(np.float32)
    w2 = np.minimum(1.0, rampe / (R * 4))
    fen = (w2[:, None] * w2[None, :])[..., None]
    ys = list(range(0, max(1, ph - T + 1), pas)) + [ph - T]
    xs = list(range(0, max(1, pw - T + 1), pas)) + [pw - T]
    for y in sorted(set(ys)):
        for x in sorted(set(xs)):
            t = src[y:y + T, x:x + T].transpose(2, 0, 1)[None]
            o = s.run(None, {s.get_inputs()[0].name: t})[0][0].transpose(1, 2, 0)
            out[y * 4:(y + T) * 4, x * 4:(x + T) * 4] += o * fen
            poids[y * 4:(y + T) * 4, x * 4:(x + T) * 4] += fen
    out = np.clip(out / np.maximum(poids, 1e-6), 0, 1)[:H * 4, :W * 4]
    return Image.fromarray((out * 255 + 0.5).astype(np.uint8))
