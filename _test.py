import os, sys, time, glob
os.environ['QT_QPA_PLATFORM'] = 'offscreen'
ROOT = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ROOT, 'desktop_app'))
os.chdir(os.path.join(ROOT, 'desktop_app'))
import numpy as np, torch
from PyQt5.QtWidgets import QApplication, QMessageBox
import project as P

app = QApplication([])
w = P.ASLApp()
popups = []
QMessageBox.information = lambda *a: popups.append(a[-1])
errors = []
sys.excepthook = lambda *a: errors.append(repr(a[1]))

for lang in ['arabic', 'english']:
    assert w.current_language == lang
    w.start_detection()
    print(lang, 'camera opened:', w.cap.isOpened())
    shown = 0
    for _ in range(30):
        w.update_frame()
        shown += w.video_label.pixmap() is not None
    print(' frames shown:', shown)
    w.stop_detection()
    w.toggle_language()

# fake a steady detection to exercise the letter and Arabic drawing path
class T(list):
    pass
class Boxes:
    xyxy = [[100, 100, 300, 300]]; cls = [0]; conf = [0.9]
class Fake:
    def predict(self, *a, **k): return [type('R', (), {'boxes': Boxes})()]
class Cam:
    def read(self): return True, np.zeros((480, 640, 3), np.uint8)
    def release(self): pass
real = P.yolo_model_arabic
P.yolo_model_arabic = Fake()
w.cap, w.detection_active = Cam(), True
for _ in range(6): w.update_frame()
print('sentence:', w.formatted_sentence)
P.yolo_model_arabic = real
w.detection_active = False

w.translate_sentence(); print('translate:', popups)
w.read_sentence(); print('audio file:', os.path.exists('output.mp3') and os.path.getsize('output.mp3'))
w.delete_last_char(); print('after delete:', repr(w.formatted_sentence))
print('errors:', errors)
