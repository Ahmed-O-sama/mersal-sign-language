"""Mersal server: serves the website (public/) and the sign detection API on one port."""
import base64
import os

import cv2
import numpy as np
import torch
from flask import Flask, jsonify, redirect, request
from ultralytics import YOLO

BASE = os.path.dirname(os.path.abspath(__file__))
app = Flask(__name__, static_folder=os.path.join(BASE, 'public'), static_url_path='')

MIN_CONF = 0.4
DEVICE = 0 if torch.cuda.is_available() else 'cpu'
print('Detection device:', torch.cuda.get_device_name(0) if DEVICE == 0 else 'CPU')

# Class names stored in the Arabic model -> Arabic letters
ARABIC = {
    'ain': 'ع', 'al': 'ال', 'aleff': 'ا', 'bb': 'ب', 'dal': 'د', 'dha': 'ظ', 'dhad': 'ض',
    'fa': 'ف', 'gaaf': 'ق', 'ghain': 'غ', 'ha': 'ه', 'haa': 'ح', 'jeem': 'ج', 'kaaf': 'ك',
    'khaa': 'خ', 'la': 'لا', 'laam': 'ل', 'meem': 'م', 'nun': 'ن', 'ra': 'ر', 'saad': 'ص',
    'seen': 'س', 'sheen': 'ش', 'ta': 'ت', 'taa': 'ط', 'thaa': 'ث', 'thal': 'ذ', 'toot': 'ة',
    'waw': 'و', 'ya': 'ى', 'yaa': 'ي', 'zay': 'ز',
}

# best_ASL.pt is the Arabic model, best.pt is the English one
models = {
    'arabic': YOLO(os.path.join(BASE, 'best_ASL.pt')),
    'english': YOLO(os.path.join(BASE, 'best.pt')),
}


def to_letter(language, name):
    if language == 'arabic':
        return ARABIC.get(name)
    return name if len(name) == 1 else None  # skips "ROCK AND ROLL"


@app.route('/')
def home():
    return redirect('/Gproj.html')


@app.route('/api/health')
def health():
    return jsonify(status='running', models=list(models))


@app.route('/api/detect', methods=['POST'])
def detect():
    data = request.get_json(silent=True) or {}
    language = 'arabic' if data.get('language', 'arabic') == 'arabic' else 'english'
    try:
        raw = base64.b64decode(data['image'].split(',')[1])
        image = cv2.imdecode(np.frombuffer(raw, np.uint8), cv2.IMREAD_COLOR)
        if image is None:
            raise ValueError('bad image')
    except Exception:
        return jsonify(success=False, error='صورة غير صالحة'), 400

    result = models[language].predict(image, device=DEVICE, conf=MIN_CONF, verbose=False)[0]

    letter, confidence = None, 0.0
    for cls, conf in zip(result.boxes.cls.tolist(), result.boxes.conf.tolist()):
        found = to_letter(language, result.names[int(cls)])
        if found and conf > confidence:
            letter, confidence = found, conf

    # No detection means no letter. Never invent one.
    return jsonify(success=True, letter=letter, confidence=confidence)


if __name__ == '__main__':
    print('Open http://localhost:8080')
    app.run(host='127.0.0.1', port=8080)
