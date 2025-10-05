
import joblib
import json
import pandas as pd
from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np

app = Flask(__name__)
CORS(app) # Enable CORS for all routes

MODEL_PATH = "models_clean/disposition_model.joblib"
FEATURE_PATH = "models_clean/expected_columns.json"

model = None
expected_columns = None

def load_model_and_features():
    global model, expected_columns
    try:
        model = joblib.load(MODEL_PATH)
        with open(FEATURE_PATH, 'r') as f:
            expected_columns = json.load(f)
        print(f"Model loaded successfully from {MODEL_PATH}")
        print(f"Expected features loaded: {len(expected_columns)} features")
    except Exception as e:
        print(f"Error loading model or features: {e}")

@app.before_request
def initialize():
    load_model_and_features()

@app.route('/health', methods=['GET'])
def health_check():
    if model is not None and expected_columns is not None:
        return jsonify({"status": "healthy", "model_loaded": True, "features_loaded": True})
    return jsonify({"status": "unhealthy", "model_loaded": False, "features_loaded": False}), 500

@app.route('/predict', methods=['POST'])
def predict():
    if model is None or expected_columns is None:
        return jsonify({"error": "Model or features not loaded"}), 500

    data = request.get_json(force=True)

    if not data:
        return jsonify({"error": "No input data provided"}), 400

    # Create a DataFrame from the input data
    input_df = pd.DataFrame([data])

    # Align columns - add missing columns with 0, keep only expected ones
    aligned_df = pd.DataFrame(0, index=input_df.index, columns=expected_columns)
    for col in input_df.columns:
        if col in expected_columns:
            aligned_df[col] = input_df[col]

    try:
        # Make prediction
        probabilities = model.predict_proba(aligned_df)[0]
        class_labels = model.classes_

        # Get the predicted class and its confidence
        predicted_class_index = np.argmax(probabilities)
        predicted_disposition = class_labels[predicted_class_index]
        confidence = probabilities[predicted_class_index]

        # Map probabilities to a dictionary
        prob_dict = {label: prob for label, prob in zip(class_labels, probabilities)}

        # Determine planet classification and habitability (simplified logic)
        planet_type = "Unknown"
        habitability = "Unknown"

        # Example: Based on koi_prad (planet radius) and koi_steff (stellar effective temperature)
        koi_prad = data.get("koi_prad")
        koi_steff = data.get("koi_steff")

        if koi_prad is not None:
            if koi_prad < 0.5: planet_type = "Sub-Earth"
            elif koi_prad < 1.25: planet_type = "Earth-like"
            elif koi_prad < 2.5: planet_type = "Super-Earth"
            elif koi_prad < 4.0: planet_type = "Mini-Neptune"
            else: planet_type = "Gas Giant"
        
        if koi_prad is not None and koi_steff is not None:
            # Very simplified habitable zone check
            if 0.5 < koi_prad < 2.0 and 3000 < koi_steff < 6000: # Earth-like size, Sun-like star temp
                habitability = "Potentially habitable"
            else:
                habitability = "Not directly habitable"

        response = {
            "prediction": {
                "disposition": predicted_disposition,
                "confidence": float(confidence),
                "probabilities": prob_dict
            },
            "classification": {
                "type": planet_type,
                "habitability": habitability
            },
            "parameters": {
                "orbital_period": f"{data.get('koi_period', 'N/A')} days",
                "transit_depth": f"{data.get('koi_depth', 'N/A')} ppm",
                "stellar_temperature": f"{data.get('koi_steff', 'N/A')} K",
                "planet_radius": f"{data.get('koi_prad', 'N/A')} Earth radii",
                "transit_duration": f"{data.get('koi_duration', 'N/A')} hours" if data.get('koi_duration') else "Unknown"
            }
        }
        return jsonify(response)

    except Exception as e:
        print(f"Error during prediction: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/chat', methods=['POST'])
def chat():
    data = request.get_json(force=True)
    user_message = data.get('message', '')

    # Simple rule-based chat for now, can be expanded with a proper LLM later
    if "exoplanet" in user_message.lower():
        response_message = "Exoplanets are planets outside our solar system. We discover them using methods like transit photometry and radial velocity. What specific aspect are you interested in?"
    elif "predict" in user_message.lower() or "analyze" in user_message.lower():
        response_message = "I can analyze exoplanet data. Please provide the parameters in JSON format, for example: `{\"koi_period\": 15.2, \"koi_depth\": 650, \"koi_steff\": 5200, \"koi_prad\": 1.34}`."
    elif "habitable" in user_message.lower():
        response_message = "Habitable zones are regions around a star where conditions might be right for liquid water to exist on a planet's surface. Factors like stellar type, planet size, and atmospheric composition play a role."
    else:
        response_message = "I am an AI assistant for exoplanet discovery. How can I help you with stellar data or planetary analysis?"
    
    return jsonify({"message": response_message})

if __name__ == '__main__':
    print("Starting Flask API server...")
    app.run(host='0.0.0.0', port=5000, debug=True)

