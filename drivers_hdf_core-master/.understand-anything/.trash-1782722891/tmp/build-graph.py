#!/usr/bin/env python3
"""Build knowledge graph nodes and edges from extraction results for batches 57-62."""

import json
import os

PROJECT_ROOT = "D:/driver/drivers_hdf_core-master"
TMP_DIR = os.path.join(PROJECT_ROOT, ".understand-anything", "tmp")
INTERMEDIATE_DIR = os.path.join(PROJECT_ROOT, ".understand-anything", "intermediate")

def load_json(path):
    with open(path, 'r', encoding='utf-8') as f:
        return json.load(f)

def save_json(path, data):
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(data, f, indent=2, ensure_ascii=False)

def load_dispatch():
    return load_json(os.path.join(TMP_DIR, "dispatch-group-4.json"))

def load_extraction(batch_index):
    path = os.path.join(TMP_DIR, f"ua-file-extract-results-{batch_index}.json")
    return load_json(path)
