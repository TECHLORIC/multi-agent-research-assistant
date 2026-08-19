import logging

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.routes import router
from app.core.config import ALLOWED_ORIGINS
from app.core.exceptions import ConfigurationError, InvalidModelOutputError, ProviderError

app = FastAPI(title="Multi-Agent Research Assistant")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


@app.exception_handler(ConfigurationError)
async def configuration_error_handler(_: Request, exc: ConfigurationError) -> JSONResponse:
    return JSONResponse(status_code=503, content={"detail": str(exc)})


@app.exception_handler(ProviderError)
@app.exception_handler(InvalidModelOutputError)
async def upstream_error_handler(_: Request, exc: ProviderError | InvalidModelOutputError) -> JSONResponse:
    return JSONResponse(status_code=502, content={"detail": str(exc)})


@app.exception_handler(Exception)
async def unexpected_error_handler(_: Request, __: Exception) -> JSONResponse:
    logging.getLogger(__name__).exception("Unhandled application error")
    return JSONResponse(status_code=500, content={"detail": "An unexpected server error occurred."})

app.include_router(router)
