# Mersal | مرسال

Arabic and English sign language detection with YOLO (graduation project).

| Part | Run | Description |
|---|---|---|
| Web app | `run_app.bat` | Flask server and website, camera detection, text/voice to sign |
| Desktop app | `desktop_app/run_desktop.bat` | PyQt5 app, camera detection, read aloud and translate |

Install: `pip install -r requirements.txt` (web), `pip install -r desktop_app/requirements.txt` (desktop).

Models: `best_ASL.pt` (Arabic letters), `best.pt` (English letters).
