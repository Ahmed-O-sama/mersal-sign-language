import io, os, re, shutil

ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = r'D:\مشروع\desktop_app'
DST = os.path.join(ROOT, 'desktop_app')
os.makedirs(DST, exist_ok=True)
for name in ['project.py', 'functions.py', 'back_ground.jpg', 'logo.jpg', 'illustration.png']:
    shutil.copy2(os.path.join(SRC, name), DST)

def read(p): return io.open(p, encoding='utf-8').read()
def write(p, s, nl=None): io.open(p, 'w', encoding='utf-8', newline=nl).write(s)

# same letter mapping for web and desktop; the project uses the "la" sign as a space
web = os.path.join(ROOT, 'flask_sign_server.py')
write(web, read(web).replace("'la': 'لا'", "'la': ' '"))
ARABIC = re.search(r'ARABIC = \{.*?\n\}\n', read(web), re.S).group(0)

p = os.path.join(DST, 'project.py')
s = read(p)
a = s.index('yolo_model_arabic = YOLO(')
b = s.index('class ASLApp')
s = s[:a] + '''HERE = os.path.dirname(os.path.abspath(__file__))
MODELS = os.path.dirname(HERE)
DEVICE = 0 if torch.cuda.is_available() else 'cpu'

# best_ASL.pt is the Arabic model, best.pt is the English one
yolo_model_arabic = YOLO(os.path.join(MODELS, 'best_ASL.pt'))
yolo_model_english = YOLO(os.path.join(MODELS, 'best.pt'))

''' + ARABIC + '''
yolo_arabic_index = {i: ARABIC[n] for i, n in yolo_model_arabic.names.items()}
yolo_english_index = {i: n for i, n in yolo_model_english.names.items() if len(n) == 1}

''' + s[b:]
s = s.replace('import sys\nimport cv2\n', 'import sys\nimport cv2\nimport torch\n')
s = s.replace(r'r"C:\Users\OO529\OneDrive\Desktop\pres\back_ground.jpg"', "os.path.join(HERE, 'back_ground.jpg')")
s = s.replace(r'r"C:\Users\OO529\OneDrive\Desktop\pres\logo.jpg"', "os.path.join(HERE, 'logo.jpg')")
s = s.replace('QIcon("icon.png")', "QIcon(os.path.join(HERE, 'logo.jpg'))")
s = s.replace("device='cpu'", 'device=DEVICE, verbose=False')
write(p, s)

write(os.path.join(DST, 'run_desktop.bat'), '''@echo off
cd /d "%~dp0"
set "PY=%LocalAppData%\\Programs\\Python\\Python311\\python.exe"
if not exist "%PY%" set "PY=python"
"%PY%" project.py
pause
''', '\r\n')
write(os.path.join(DST, 'requirements.txt'),
      'ultralytics\nopencv-python\nnumpy\nPyQt5\nPillow\narabic-reshaper\npython-bidi\ngTTS\npygame\ndeep-translator\n')
write(os.path.join(ROOT, 'README.md'), '''# Mersal | مرسال

Arabic and English sign language detection with YOLO (graduation project).

| Part | Run | Description |
|---|---|---|
| Web app | `run_app.bat` | Flask server and website, camera detection, text/voice to sign |
| Desktop app | `desktop_app/run_desktop.bat` | PyQt5 app, camera detection, read aloud and translate |

Install: `pip install -r requirements.txt` (web), `pip install -r desktop_app/requirements.txt` (desktop).

Models: `best_ASL.pt` (Arabic letters), `best.pt` (English letters).
''')
write(os.path.join(ROOT, '.gitignore'), read(os.path.join(ROOT, '.gitignore')) + 'output.mp3\n')
print('done')
