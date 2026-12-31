
import joblib
import pandas as pd
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent

MODEL_PATH = BASE_DIR / "models" / "model.joblib"

artifact = joblib.load(MODEL_PATH)

model = artifact["pipeline"]
feature_columns = artifact["feature_columns"]
metrics = artifact["metrics"]


def predict_rentals(
    datetime_value,
    season,
    holiday,
    weather,
    workingday,
    temp,
    humidity,
    windspeed
):
    date = pd.to_datetime(datetime_value)

    hour = date.hour
    weekday = date.dayofweek
    month = date.month
    year = date.year

    hour_type = str(hour) + "_" + str(workingday)

    input_data = pd.DataFrame([{
        "season": season,
        "holiday": holiday,
        "weather": weather,
        "hour_type": hour_type,
        "weekday": weekday,
        "month": month,
        "year": year,
        "temp": temp,
        "humidity": humidity,
        "windspeed": windspeed
    }])

    input_data = input_data[feature_columns]

    prediction = model.predict(input_data)[0]

    prediction = max(0, float(prediction))

    return round(prediction, 2)
