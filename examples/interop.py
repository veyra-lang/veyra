"""Verify the dense layout using the reference Python SafeTensors package.

Run tools/interop.mjs from the repository root. Only NumPy and safetensors
are needed here. All weights and samples stay on this machine.
"""
import json
from pathlib import Path
import numpy as np
from safetensors.numpy import load_file, save_file

folder = Path(".tmp/interop")
data = load_file(folder / "pilot.safetensors")
samples = np.array([[.15, .41, .5, .82], [-.8, .13, .57, .6], [0, 0, .1, 1]], dtype=np.float32)


def predict(state):
    x = samples
    for i in range(2):
        x = np.tanh(x @ state[f"layers.{i}.weight"].T + state[f"layers.{i}.bias"])
    return x[:, 0].tolist()


expected = {"original": predict(data)}
data["layers.1.bias"] = np.array([-.125], dtype=np.float32)
save_file(data, folder / "python.safetensors")
expected["changed"] = predict(data)
half = {k: v.astype(np.float16) for k, v in data.items()}
save_file(half, folder / "half.safetensors")
expected["half"] = predict({k: v.astype(np.float32) for k, v in half.items()})
(folder / "predictions.json").write_text(json.dumps(expected))
