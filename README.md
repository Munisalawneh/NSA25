# 🌌 Exoplanet Discovery System - AI Assistant with Real-time Predictions

Welcome to the Exoplanet Discovery System, an immersive application designed to explore exoplanet data with a futuristic UI and an integrated AI assistant powered by a machine learning model for real-time predictions.

This project maintains the exact UI design you provided, with the key enhancement being the integration of your `disposition_model.joblib` for live exoplanet classification and analysis.

## ✨ Features

-   **Futuristic UI**: A dark sci-fi aesthetic with glowing neon accents (cyan, magenta, orange, purple) and glassmorphism effects, creating a holographic and space-themed experience.
-   **Three-Column Layout**: 
    -   **Left**: 3D Planet/Solar System Viewer (Three.js scene).
    -   **Center**: Analytics Dashboard (prediction results, planet classification, detection parameters).
    -   **Right**: Notifications and an integrated AI Assistant console.
-   **Integrated AI Assistant**: A chatbot designed to feel like an AI assistant console, with glowing console text bubbles (user = cyan, AI = purple) and a neon-glowing input box.
-   **Real-time ML Predictions**: Utilizes your `disposition_model.joblib` and `expected_columns.json` to provide live exoplanet classification (Confirmed, Candidate, False Positive) and confidence scores.
-   **Interactive Data Analysis**: The AI Assistant can process JSON input for exoplanet parameters and return detailed analysis reports from the ML model.

## 🚀 Getting Started

Follow these steps to set up and run the Exoplanet Discovery System on your Windows machine.

### **1. Prerequisites**

Ensure you have the following installed on your Windows machine:

*   **Node.js and npm**: Node.js is a JavaScript runtime, and npm (Node Package Manager) is used to install JavaScript dependencies. I recommend using the latest LTS version.
    *   Download Node.js from [nodejs.org](https://nodejs.org/). The installer will include npm.

*   **Python 3.x**: Python is required for the Flask API backend that serves the machine learning model.
    *   Download Python from [python.org](https://www.python.org/downloads/windows/). Make sure to check the option "Add Python to PATH" during installation.

*   **Git**: For cloning the project repository (if applicable) or managing project files.
    *   Download Git from [git-scm.com/downloads](https://git-scm.com/downloads).

### **2. Project Setup**

1.  **Extract the Project**: Unzip the provided `Ar-rahmah_full_project.zip` file to a directory of your choice (e.g., `C:\Users\YourUser\Documents\exoplanet-discovery-system`). Let's assume the extracted folder is named `Ar-rahmah`.

2.  **Navigate to Project Directory**: Open PowerShell or Command Prompt and navigate to the extracted project folder:
    ```bash
    cd C:\Users\YourUser\Documents\Ar-rahmah
    ```
    *(Replace `C:\Users\YourUser\Documents\Ar-rahmah` with your actual path.)*

3.  **Install Python Dependencies (Backend)**:
    First, ensure you are in the `Ar-rahmah` directory. Then, install the necessary Python packages for the Flask API:
    ```bash
    pip install flask flask-cors joblib pandas numpy scikit-learn
    ```

4.  **Install Node.js Dependencies (Frontend)**:
    Still in the `Ar-rahmah` directory, install the frontend dependencies:
    ```bash
    npm install
    ```

### **3. Running the Application**

This application consists of two parts: a Python Flask API (backend) and a React frontend. Both need to be running simultaneously.

#### **Step A: Start the Flask API (Backend)**

1.  Open a **new terminal window** (PowerShell or Command Prompt).
2.  Navigate to the project directory:
    ```bash
    cd C:\Users\YourUser\Documents\Ar-rahmah
    ```
3.  Start the Flask API server:
    ```bash
    python model_api.py
    ```
    You should see output indicating that the Flask app is running, typically on `http://127.0.0.1:5000`.
    *(Leave this terminal window open and running.)*

#### **Step B: Start the React Frontend**

1.  Open **another new terminal window**.
2.  Navigate to the project directory:
    ```bash
    cd C:\Users\YourUser\Documents\Ar-rahmah
    ```
3.  Start the React development server:
    ```bash
    npm run dev
    ```
    You should see output indicating that the Vite development server is running, typically on `http://localhost:5173/`.
    *(Leave this terminal window open and running.)*

### **4. Access the Website**

Open your web browser and navigate to `http://localhost:5173/`.

*   The futuristic Exoplanet Discovery System UI will load.
*   The AI Assistant panel (on the right) will now be connected to your local Flask API, providing real-time predictions from your ML model.
*   You can interact with the AI Assistant by typing questions or providing JSON data for exoplanet parameter analysis.

### **5. Troubleshooting**

*   **"Address already in use" error**: If you encounter this, it means another process is using the port. You can try changing the port in the `model_api.py` file (for Flask) or in the `vite.config.js` file (for React), or close the conflicting application.
*   **Backend not connecting**: Ensure the Flask API server is running on `http://127.0.0.1:5000`. Check the terminal where you started `python model_api.py` for any errors.
*   **Frontend not connecting**: Ensure the React development server is running on `http://localhost:5173`. Check the terminal where you started `npm run dev` for any errors.
*   **Missing dependencies**: Double-check that all `pip install` and `npm install` commands completed successfully without errors.
*   **`ENOSPC` error (Linux/WSL)**: If you are running in a Linux-like environment (WSL, Docker), this error indicates a limit on file watchers. You might need to increase the limit by running `echo fs.inotify.max_user_watches=524288 | sudo tee -a /etc/sysctl.conf && sudo sysctl -p` in your Linux terminal.

Enjoy exploring the cosmos with your AI-powered Exoplanet Discovery System! 🚀🌌

