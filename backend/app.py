from flask import Flask, request, jsonify
from flask_cors import CORS
import torch
import cv2
import numpy as np
import os
import tempfile
from PIL import Image
import io
import base64
import time

app = Flask(__name__)
CORS(app)  # Enable Cross-Origin Resource Sharing

# Global variables to store models
arabic_model = None
asl_model = None

# Model loading function
def load_models():
    global arabic_model, asl_model
    
    # Load Arabic sign language model if it exists
    if os.path.exists("best_ASL.pt"):
        try:
            arabic_model = torch.hub.load('ultralytics/yolov5', 'custom', path='best_ASL.pt')
            arabic_model.conf = 0.45  # Confidence threshold
            print("Arabic sign language model loaded successfully")
        except Exception as e:
            print(f"Error loading Arabic model: {e}")
    else:
        print("Arabic model file not found")
        
    # Load ASL model if it exists
    if os.path.exists("best.pt"):
        try:
            asl_model = torch.hub.load('ultralytics/yolov5', 'custom', path='best.pt')
            asl_model.conf = 0.45  # Confidence threshold
            print("ASL model loaded successfully")
        except Exception as e:
            print(f"Error loading best model: {e}")
    else:
        print("best model file not found")

# Load models on startup - replacing before_first_request with this approach
# to make it compatible with newer Flask versions
load_models()

# Health check endpoint
@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({
        "status": "running",
        "models": {
            "arabic": arabic_model is not None,
            "asl": asl_model is not None
        }
    })

# Inference endpoint
@app.route('/detect', methods=['POST'])
def detect():
    start_time = time.time()
    
    # Check if the request has a file
    if 'file' not in request.files:
        return jsonify({"error": "No image provided"}), 400
    
    # Get language preference (default to Arabic)
    language = request.form.get('language', 'arabic')
    
    # Select the appropriate model
    selected_model = arabic_model if language == 'arabic' else asl_model
    if selected_model is None:
        return jsonify({"error": f"Model for {language} is not available"}), 500
    
    try:
        file = request.files['file']
        
        # Create a temporary file to store the uploaded image
        temp = tempfile.NamedTemporaryFile(delete=False)
        file.save(temp.name)
        
        # Run inference
        results = selected_model(temp.name)
        
        # Process results
        detected_classes = []
        results_data = results.pandas().xyxy[0]  # Get detection results
        
        # Extract detected classes
        if not results_data.empty:
            # Sort by confidence (highest first)
            results_data = results_data.sort_values('confidence', ascending=False)
            
            # Get the top detection
            top_detection = results_data.iloc[0]
            detected_classes = [top_detection['name']]
        
        # Cleanup
        temp.close()
        os.unlink(temp.name)
        
        # Generate response
        processing_time = time.time() - start_time
        return jsonify({
            "detected_letters": detected_classes,
            "processing_time": processing_time,
            "language": language
        })
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# Route for multiple detections (to process a batch of images)
@app.route('/detect_batch', methods=['POST'])
def detect_batch():
    # Check if the request has JSON data
    if not request.json or 'images' not in request.json:
        return jsonify({"error": "No images provided in JSON"}), 400
    
    # Get language preference
    language = request.json.get('language', 'arabic')
    
    # Select the appropriate model
    selected_model = arabic_model if language == 'arabic' else asl_model
    if selected_model is None:
        return jsonify({"error": f"Model for {language} is not available"}), 500
    
    try:
        image_data_list = request.json['images']
        results_list = []
        
        for base64_image in image_data_list:
            # Decode base64 image
            image_data = base64.b64decode(base64_image.split(',')[1] if ',' in base64_image else base64_image)
            image = Image.open(io.BytesIO(image_data))
            
            # Save to temporary file
            temp = tempfile.NamedTemporaryFile(delete=False, suffix='.jpg')
            image.save(temp.name)
            
            # Run inference
            results = selected_model(temp.name)
            
            # Process results
            detected_classes = []
            results_data = results.pandas().xyxy[0]
            
            if not results_data.empty:
                results_data = results_data.sort_values('confidence', ascending=False)
                top_detection = results_data.iloc[0]
                detected_classes = [top_detection['name']]
            
            # Add to results list
            results_list.append(detected_classes)
            
            # Cleanup
            temp.close()
            os.unlink(temp.name)
        
        return jsonify({
            "results": results_list,
            "language": language
        })
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)