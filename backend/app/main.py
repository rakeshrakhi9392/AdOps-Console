from contextlib import asynccontextmanager
import traceback

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.core.config import get_settings
from app.core.exceptions import AppError
from app.db import close_db, connect_db
from app.routers import campaign_requests, users


@asynccontextmanager
async def lifespan(_app: FastAPI):
    await connect_db()
    yield
    await close_db()


app = FastAPI(title="AdOps Console API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(AppError)
async def app_error_handler(_request: Request, exc: AppError):
    settings = get_settings()
    payload = {"message": exc.message}
    if settings.NODE_ENV != "production":
        payload["stack"] = "".join(traceback.format_exception(type(exc), exc, exc.__traceback__))
    else:
        payload["stack"] = None
    return JSONResponse(status_code=exc.status_code, content=payload)


@app.exception_handler(StarletteHTTPException)
async def http_exception_handler(_request: Request, exc: StarletteHTTPException):
    settings = get_settings()
    detail = exc.detail
    message = detail if isinstance(detail, str) else str(detail)
    payload = {"message": message}
    if settings.NODE_ENV != "production":
        payload["stack"] = "".join(traceback.format_exception(type(exc), exc, exc.__traceback__))
    else:
        payload["stack"] = None
    return JSONResponse(status_code=exc.status_code, content=payload)


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(_request: Request, exc: RequestValidationError):
    """Map Pydantic 422s toward Express-style { message } for the client."""
    settings = get_settings()
    errors = exc.errors()
    message = errors[0]["msg"] if errors else "Validation error"
    payload = {"message": message}
    if settings.NODE_ENV != "production":
        payload["stack"] = "".join(traceback.format_exception(type(exc), exc, exc.__traceback__))
    else:
        payload["stack"] = None
    return JSONResponse(status_code=400, content=payload)


@app.exception_handler(Exception)
async def unhandled_exception_handler(_request: Request, exc: Exception):
    settings = get_settings()
    payload = {"message": str(exc) or "Server Error"}
    if settings.NODE_ENV != "production":
        payload["stack"] = "".join(traceback.format_exception(type(exc), exc, exc.__traceback__))
    else:
        payload["stack"] = None
    return JSONResponse(status_code=500, content=payload)


app.include_router(users.router)
app.include_router(campaign_requests.router)


@app.get("/")
async def root():
    return {"message": "Welcome to the AdOps Console API"}
