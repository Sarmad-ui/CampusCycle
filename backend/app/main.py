from app.rag import ask_question
import os
from pathlib import Path
from datetime import date
from typing import Optional

import pandas as pd
import joblib

from dotenv import load_dotenv
from fastapi import FastAPI, Query, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from app.predict import predict_rentals

class RAGRequest(BaseModel):
    question: str

BASE_DIR = Path(__file__).resolve().parent.parent

load_dotenv(BASE_DIR / ".env")

DATA_PATH = Path(os.getenv("DATA_PATH", "../data/train.csv"))
MODEL_PATH = Path(os.getenv("MODEL_PATH", "models/model.joblib"))

if not DATA_PATH.is_absolute():
    DATA_PATH = (BASE_DIR / DATA_PATH).resolve()

if not MODEL_PATH.is_absolute():
    MODEL_PATH = (BASE_DIR / MODEL_PATH).resolve()


app = FastAPI(
    title="CampusCycle API",
    description="Bicycle demand analysis and prediction API",
    version="1.0.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")
    ],
    allow_methods=["*"],
    allow_headers=["*"]
)


class PredictionInput(BaseModel):
    datetime: str
    season: int = Field(ge=1, le=4)
    holiday: int = Field(ge=0, le=1)
    weather: int = Field(ge=1, le=4)
    workingday: int = Field(ge=0, le=1)
    temp: float
    humidity: float
    windspeed: float


def get_filtered_data(
    start_date=None,
    end_date=None,
    season=None,
    weather=None,
    workingday=None
):

    if not DATA_PATH.exists():
        raise HTTPException(
            status_code=500,
            detail="Dataset file not found"
        )

    df = pd.read_csv(DATA_PATH)

    df["datetime"] = pd.to_datetime(df["datetime"])

    if start_date:
        df = df[
            df["datetime"].dt.date >= start_date
        ]

    if end_date:
        df = df[
            df["datetime"].dt.date <= end_date
        ]

    if season is not None:
        df = df[df["season"] == season]

    if weather is not None:
        df = df[df["weather"] == weather]

    if workingday is not None:
        df = df[df["workingday"] == workingday]

    return df

@app.post("/rag/ask")
def rag_ask(request: RAGRequest):

    if not request.question.strip():
        raise HTTPException(
            status_code=400,
            detail="Question cannot be empty."
        )

    try:
        result = ask_question(request.question)

        return {
            "answer": result["answer"],
            "sources": result["sources"]
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )

@app.get("/health")
def health():

    return {
        "status": "ok"
    }


@app.get("/data-status")
def data_status():

    return {
        "dataset_exists": DATA_PATH.exists(),
        "model_exists": MODEL_PATH.exists()
    }


@app.get("/records/count")
def records_count():

    if not DATA_PATH.exists():
        raise HTTPException(
            status_code=500,
            detail="Dataset not found"
        )

    df = pd.read_csv(DATA_PATH)

    return {
        "total_records": len(df)
    }


@app.post("/predict")
def predict(data: PredictionInput):

    result = predict_rentals(
        data.datetime,
        data.season,
        data.holiday,
        data.weather,
        data.workingday,
        data.temp,
        data.humidity,
        data.windspeed
    )

    return {
        "predicted_rentals": result
    }


@app.get("/kpis")
def get_kpis(
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    season: Optional[int] = Query(default=None, ge=1, le=4),
    weather: Optional[int] = Query(default=None, ge=1, le=4),
    workingday: Optional[int] = Query(default=None, ge=0, le=1)
):

    df = get_filtered_data(
        start_date,
        end_date,
        season,
        weather,
        workingday
    )

    if df.empty:
        return {"message": "No records found"}

    df["hour"] = df["datetime"].dt.hour
    df["month"] = df["datetime"].dt.month

    total_rentals = int(df["count"].sum())

    average_hourly = round(
        float(df["count"].mean()), 2
    )

    daily_data = df.groupby(
        df["datetime"].dt.date
    )["count"].sum()

    average_daily = round(
        float(daily_data.mean()), 2
    )

    hourly_data = df.groupby("hour")["count"].mean()

    busiest_hour = int(hourly_data.idxmax())

    monthly_data = df.groupby("month")["count"].mean()

    busiest_month = int(monthly_data.idxmax())

    month_names = [
        "January", "February", "March", "April",
        "May", "June", "July", "August",
        "September", "October", "November", "December"
    ]

    return {
        "total_rentals": total_rentals,
        "average_hourly_rentals": average_hourly,
        "average_daily_rentals": average_daily,
        "busiest_hour": str(busiest_hour).zfill(2) + ":00",
        "busiest_month": month_names[busiest_month - 1]
    }


@app.get("/trends/hourly")
def hourly_trends(
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    season: Optional[int] = Query(default=None, ge=1, le=4),
    weather: Optional[int] = Query(default=None, ge=1, le=4),
    workingday: Optional[int] = Query(default=None, ge=0, le=1)
):

    df = get_filtered_data(
        start_date,
        end_date,
        season,
        weather,
        workingday
    )

    if df.empty:
        return {"message": "No records found"}

    df["hour"] = df["datetime"].dt.hour

    result = df.groupby("hour")["count"].mean()

    return {
        "hourly_trends": [
            {
                "hour": int(hour),
                "average_rentals": round(float(value), 2)
            }
            for hour, value in result.items()
        ]
    }


@app.get("/trends/monthly")
def monthly_trends(
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    season: Optional[int] = Query(default=None, ge=1, le=4),
    weather: Optional[int] = Query(default=None, ge=1, le=4),
    workingday: Optional[int] = Query(default=None, ge=0, le=1)
):

    df = get_filtered_data(
        start_date,
        end_date,
        season,
        weather,
        workingday
    )

    if df.empty:
        return {"message": "No records found"}

    df["month"] = df["datetime"].dt.to_period("M").astype(str)

    result = df.groupby("month")["count"].sum()

    return {
        "monthly_trends": [
            {
                "month": str(month),
                "total_rentals": int(value)
            }
            for month, value in result.items()
        ]
    }


@app.get("/heatmap")
def demand_heatmap(
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    season: Optional[int] = Query(default=None, ge=1, le=4),
    weather: Optional[int] = Query(default=None, ge=1, le=4),
    workingday: Optional[int] = Query(default=None, ge=0, le=1)
):

    df = get_filtered_data(
        start_date,
        end_date,
        season,
        weather,
        workingday
    )

    if df.empty:
        return {"message": "No records found"}

    df["hour"] = df["datetime"].dt.hour
    df["weekday"] = df["datetime"].dt.dayofweek

    result = df.groupby(
        ["weekday", "hour"]
    )["count"].mean().reset_index()

    weekday_names = [
        "Monday", "Tuesday", "Wednesday",
        "Thursday", "Friday", "Saturday", "Sunday"
    ]

    return {
        "heatmap": [
            {
                "weekday": weekday_names[int(row["weekday"])],
                "weekday_number": int(row["weekday"]),
                "hour": int(row["hour"]),
                "average_rentals": round(float(row["count"]), 2)
            }
            for _, row in result.iterrows()
        ]
    }


@app.get("/records")
def get_records(
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    season: Optional[int] = Query(default=None, ge=1, le=4),
    weather: Optional[int] = Query(default=None, ge=1, le=4),
    workingday: Optional[int] = Query(default=None, ge=0, le=1),
    limit: int = Query(default=100, ge=1, le=1000),
    offset: int = Query(default=0, ge=0)
):

    df = get_filtered_data(
        start_date,
        end_date,
        season,
        weather,
        workingday
    )

    total_records = len(df)

    df = df.sort_values("datetime")

    df = df.iloc[offset:offset + limit]

    df["datetime"] = df["datetime"].dt.strftime(
        "%Y-%m-%d %H:%M:%S"
    )

    return {
        "total_records": total_records,
        "limit": limit,
        "offset": offset,
        "records": df.to_dict(orient="records")
    }


@app.get("/metrics")
def model_metrics():

    if not MODEL_PATH.exists():
        raise HTTPException(
            status_code=500,
            detail="Model file not found"
        )

    artifact = joblib.load(MODEL_PATH)

    return {
        "split_method": artifact["split_method"],
        "metrics": artifact["metrics"]
    }
