FROM python:3.9-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    libgl1-mesa-glx \
    libglib2.0-0 \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements and install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Install YOLOv5
RUN pip install --no-cache-dir 'git+https://github.com/ultralytics/yolov5.git'

# Copy application code and models
COPY app.py .
COPY best.pt .
COPY best_ASL.pt .

# Expose port
EXPOSE 5000

# Run the application
CMD ["python", "app.py"]