from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import numpy as np
from io import BytesIO
from PIL import Image
import requests

app = FastAPI()

# Allow frontend (React)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ✅ MUST MATCH YOUR REACT diseaseInfo KEYS EXACTLY
CLASS_NAMES = [
    "Potato___Early_blight",
    "Potato___Late_blight",
    "Potato___healthy"
]

# ----------------------------
# IMAGE PREPROCESSING
# ----------------------------
def read_file_as_image(data) -> np.ndarray:
    image = Image.open(BytesIO(data)).convert("RGB")
    image = image.resize((256, 256))

    image_array = np.array(image)

    return image_array


# ----------------------------
# HEALTH CHECK
# ----------------------------
@app.get("/ping")
async def ping():
    return {"message": "Backend is running 🚀"}


# ----------------------------
# PREDICT ENDPOINT
# ----------------------------
@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    try:
        # Read image
        image = read_file_as_image(await file.read())

        # Prepare batch
        img_batch = np.expand_dims(image, 0).astype(np.float32)

        # TensorFlow Serving payload
        payload = {
            "instances": img_batch.tolist()
        }

        # Call model server
        response = requests.post(
            "http://localhost:8501/v1/models/potato:predict",
            json=payload
        )

        response.raise_for_status()

        prediction = response.json()["predictions"][0]

        # Get highest probability class
        predicted_index = int(np.argmax(prediction))
        confidence = float(np.max(prediction))
        predicted_class = CLASS_NAMES[predicted_index]

        print("Raw Prediction:", prediction)
        print("Predicted Class:", predicted_class)
        print("Confidence:", confidence)

        # ✅ IMPORTANT RESPONSE FORMAT (React expects this)
        return {
            "class": predicted_class,
            "confidence": confidence
        }

    except Exception as e:
        print("ERROR OCCURRED:", str(e))

        return {
            "class": "Error",
            "confidence": 0,
            "error": str(e)
        }


# ----------------------------
# RUN SERVER
# ----------------------------
if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)