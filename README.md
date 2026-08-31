# 🏥 MedFusion-XAI

### Multimodal Explainable AI for Medical Diagnosis

**MedFusion-XAI** is an AI-powered healthcare decision-support platform that combines **medical images, clinical data, symptoms, and medical history** to provide explainable disease-risk predictions.

The platform integrates **Deep Learning, Machine Learning, Multimodal AI, and Explainable AI (XAI)** into a modern web-based healthcare system.

> ⚠️ **Medical Disclaimer:** This project is developed for research, educational, and AI-assisted decision-support purposes. It is not a replacement for professional medical diagnosis or treatment.

---

## 🌐 Live Demo

**Live Application:**
https://o7trpn-23e71974u-arcadawebapps5.vercel.app/

---

## ✨ Key Features

* 🩻 Medical image analysis
* 📊 Clinical data analysis
* 📝 Symptoms and medical history
* 🤖 AI-based disease prediction
* 📈 Prediction confidence and risk score
* 🔍 Explainable AI
* 🔥 Grad-CAM image visualization
* 📊 SHAP feature importance
* 👨‍⚕️ Doctor dashboard
* 👤 Patient management
* 📄 AI-assisted medical reports
* 📱 Mobile-ready architecture
* 🔐 Secure authentication and role-based access
* 📊 Research and model evaluation

---

## 🧠 Multimodal AI

MedFusion-XAI combines multiple data modalities:

```text
Medical Image
      +
Clinical Data
      +
Symptoms
      +
Medical History
      ↓
Multimodal AI
      ↓
Disease Prediction
      ↓
Explainable AI
```

This approach aims to provide more informative predictions than using a single data source alone.

---

## 🔬 Explainable AI

The system focuses not only on **what the model predicts**, but also **why it predicts it**.

### Grad-CAM

Highlights important regions of a medical image that influenced the model's prediction.

### SHAP

Shows how clinical features contribute to the prediction.

Example:

```text
Feature          Impact
-------------------------
Low SpO₂         High
Fever            Medium
Age              Medium
Heart Rate       Low
```

---

## 🏗️ System Architecture

```text
             ┌─────────────────┐
             │   Web Platform  │
             │ Next.js / React │
             └────────┬────────┘
                      │
             ┌────────▼────────┐
             │     FastAPI     │
             │    REST API     │
             └────────┬────────┘
                      │
          ┌───────────┼───────────┐
          │           │           │
          ▼           ▼           ▼
       Image      Clinical     Patient
       Model        Model        Data
          │           │           │
          └───────────┼───────────┘
                      ▼
              Multimodal Fusion
                      │
                      ▼
               Disease Prediction
                      │
             ┌────────┴────────┐
             ▼                 ▼
          SHAP              Grad-CAM
             │                 │
             └────────┬────────┘
                      ▼
              Explainable Result
```

---

## 🛠️ Technology Stack

### Frontend

* Next.js
* React
* TypeScript
* Tailwind CSS
* shadcn/ui
* Recharts

### Backend

* Python
* FastAPI
* REST API
* PostgreSQL
* SQLAlchemy

### AI / Machine Learning

* Python
* PyTorch / TensorFlow
* Scikit-learn
* XGBoost
* CNN / EfficientNet / ResNet
* Vision Transformer

### Explainable AI

* SHAP
* Grad-CAM

### Mobile

* Flutter
* Dart

### Deployment

* Vercel
* Docker
* Cloud-based backend
* Cloud storage

---

## 👨‍⚕️ User Roles

### Patient

* Create account
* Manage profile
* Enter symptoms
* Add clinical information
* Upload medical images
* Run AI analysis
* View prediction
* View explanations
* Download reports

### Doctor

* View patients
* Review medical history
* View AI predictions
* View Grad-CAM
* View SHAP explanations
* Add clinical review
* Generate reports

### Admin

* Manage users
* Manage doctors
* Manage patients
* Monitor analyses
* Manage system data
* View audit logs
* Monitor AI models

---

## 🔬 Research Methodology

The project compares different approaches:

### 1. Image-only Model

```text
Medical Image
      ↓
CNN / ViT
      ↓
Prediction
```

### 2. Clinical-only Model

```text
Clinical Data
      ↓
XGBoost
      ↓
Prediction
```

### 3. Multimodal Model

```text
Medical Image
      +
Clinical Data
      +
Symptoms
      +
Medical History
      ↓
Feature Fusion
      ↓
Multimodal Model
      ↓
Prediction
```

Performance can be evaluated using:

* Accuracy
* Precision
* Recall
* F1-score
* ROC-AUC
* Sensitivity
* Specificity
* Confusion Matrix

> Model performance metrics should be reported only from actual experiments.

---

## 📂 Project Structure

```text
MedFusion-XAI/
│
├── frontend/
│   ├── components/
│   ├── pages/
│   ├── services/
│   └── utils/
│
├── backend/
│   ├── api/
│   ├── models/
│   ├── schemas/
│   ├── services/
│   └── main.py
│
├── ml/
│   ├── datasets/
│   ├── preprocessing/
│   ├── models/
│   ├── training/
│   ├── evaluation/
│   └── explainability/
│
├── mobile/
│   └── flutter_app/
│
├── docs/
├── .env.example
├── README.md
└── LICENSE
```

---

## 🚀 Getting Started

### Clone Repository

```bash
git clone https://github.com/your-username/medfusion-xai.git
cd medfusion-xai
```

### Install Frontend

```bash
cd frontend
npm install
npm run dev
```

### Install Backend

```bash
cd backend
python -m venv venv
```

Windows:

```bash
venv\Scripts\activate
```

Linux/macOS:

```bash
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Run API:

```bash
uvicorn main:app --reload
```

---

## 🔐 Environment Variables

Create a `.env` file:

```env
DATABASE_URL=your_database_url
SECRET_KEY=your_secret_key
JWT_SECRET=your_jwt_secret
STORAGE_URL=your_storage_url
MODEL_PATH=your_model_path
```

Never commit `.env` or secret credentials to GitHub.

---

## 🧪 Research Experiments

The project can be extended with:

* Unimodal vs multimodal comparison
* Ablation studies
* Different CNN architectures
* CNN vs Vision Transformer
* Different fusion strategies
* SHAP analysis
* Grad-CAM analysis
* Cross-validation
* Model calibration
* Fairness evaluation

---

## 🔮 Future Improvements

* 📱 Full Flutter mobile application
* 🧠 Multi-disease prediction
* 🩻 Multiple medical imaging modalities
* 💬 AI healthcare assistant
* 🌐 Bengali language support
* 🎙️ Voice-based patient input
* 📚 Medical RAG system
* 🔒 Privacy-preserving/federated learning
* ☁️ Scalable cloud AI inference
* 📊 Advanced research analytics
* 🏥 Hospital integration

---

## 🎯 Research Contribution

The main research direction of MedFusion-XAI is:

> **Combining multimodal medical information with explainable AI to develop more transparent and reliable AI-assisted medical decision support.**

The project explores how combining medical images with clinical information, symptoms, and patient history can improve predictive modeling while maintaining interpretability.

---

## ⚠️ Disclaimer

MedFusion-XAI is an **academic and research project**.

The predictions generated by this system should **not** be considered a final medical diagnosis.

Always consult a qualified healthcare professional for medical decisions.

---

## 👨‍💻 Author

**Md. Methun Hossain**

CSE Final Year Student
Green University of Bangladesh

### Interests

* Artificial Intelligence
* Machine Learning
* Deep Learning
* Explainable AI
* Healthcare AI
* Full-Stack Development
* Research

---

## ⭐ Support

If you find this project useful, please consider giving the repository a ⭐ on GitHub.

---

## 📄 License

This project is intended for **educational and research purposes**. Add an appropriate open-source license such as MIT if you want to permit reuse and modification.
