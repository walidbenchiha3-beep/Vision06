import json, subprocess
from pathlib import Path
import numpy as np
from faster_whisper import WhisperModel
f = Path(__file__).resolve().parent.parent / 'audio' / 'voix' / 'voix.wav'
a = np.frombuffer(subprocess.check_output(['ffmpeg', '-loglevel', 'error', '-i', str(f), '-ar', '16000', '-ac', '1', '-f', 'f32le', '-']), np.float32)
segs, _ = WhisperModel('small', device='cpu', compute_type='int8').transcribe(a, language='fr', word_timestamps=True, beam_size=5)
m = [[w.word.strip(), round(w.start, 2), round(w.end, 2)] for s in segs for w in s.words]
(f.parent / 'mots.json').write_text(json.dumps(m, ensure_ascii=False))
print(' '.join(f'{w}@{s}-{e}' for w, s, e in m))
