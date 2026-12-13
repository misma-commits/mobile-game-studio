#!/usr/bin/env python3
"""Render front/side/rear/three-quarter views of a .glb for fidelity QA.

Usage: python3 tools/render-glb-views.py public/assets/benchmark-chest.glb assets/benchmark/chest-views.png
Requires: numpy, matplotlib. Vertex colors + simple lambert shading.
"""
import json
import struct
import sys

import numpy as np


def load_glb(path):
    data = open(path, "rb").read()
    magic, ver, length = struct.unpack("<III", data[:12])
    assert magic == 0x46546C67 and ver == 2 and length == len(data), "invalid GLB header"
    jlen, _ = struct.unpack("<II", data[12:20])
    gltf = json.loads(data[20:20 + jlen])
    off = 20 + jlen
    blen, _ = struct.unpack("<II", data[off:off + 8])
    bin_data = data[off + 8:off + 8 + blen]

    def acc(i):
        a = gltf["accessors"][i]
        v = gltf["bufferViews"][a["bufferView"]]
        dt = {5126: np.float32, 5125: np.uint32, 5123: np.uint16}[a["componentType"]]
        n = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[a["type"]]
        return np.frombuffer(
            bin_data, dtype=dt, count=a["count"] * n, offset=v.get("byteOffset", 0)
        ).reshape(-1, n)

    prim = gltf["meshes"][0]["primitives"][0]
    pos = acc(prim["attributes"]["POSITION"]).astype(float)
    col = (
        acc(prim["attributes"]["COLOR_0"]).astype(float)[:, :3]
        if "COLOR_0" in prim["attributes"]
        else np.full((len(pos), 3), 0.7)
    )
    idx = acc(prim["indices"]).ravel()
    return pos, col, idx


def main():
    src, dst = sys.argv[1], sys.argv[2]
    pos, col, idx = load_glb(src)
    print(f"GLB ok: verts={len(pos)} tris={len(idx)//3} "
          f"min={pos.min(0).round(3)} max={pos.max(0).round(3)}")
    pos = pos[:, [0, 2, 1]]  # glTF Y-up -> matplotlib Z-up
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    from mpl_toolkits.mplot3d.art3d import Poly3DCollection

    tris = pos[idx.reshape(-1, 3)]
    cols = col[idx.reshape(-1, 3)].mean(1)
    n = np.cross(tris[:, 1] - tris[:, 0], tris[:, 2] - tris[:, 0])
    n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9
    light = np.array([0.4, -0.6, 0.7])
    light /= np.linalg.norm(light)
    shade = 0.55 + 0.45 * np.clip(n @ light, 0, 1)
    cols = np.clip(cols * shade[:, None], 0, 1)

    size = pos.max(0) - pos.min(0)
    center = (pos.max(0) + pos.min(0)) / 2
    r = size.max() * 0.75
    fig = plt.figure(figsize=(10, 8))
    views = [(12, 90, "front"), (12, 0, "side"), (12, -90, "rear"), (26, -50, "three-quarter")]
    for i, (elev, azim, title) in enumerate(views):
        ax = fig.add_subplot(2, 2, i + 1, projection="3d")
        ax.add_collection3d(Poly3DCollection(tris, facecolors=cols, edgecolors="none"))
        ax.set_xlim(center[0] - r, center[0] + r)
        ax.set_ylim(center[1] - r, center[1] + r)
        ax.set_zlim(max(0, center[2] - r), center[2] + r)
        ax.view_init(elev=elev, azim=azim)
        ax.set_title(title)
        ax.set_axis_off()
    plt.tight_layout()
    plt.savefig(dst, dpi=110)
    print("renders:", dst)


if __name__ == "__main__":
    main()
