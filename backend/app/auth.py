import os
import secrets
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

router = APIRouter(prefix="/api/auth", tags=["Authentication"])

OTP_TTL_SECONDS = 300
otp_store: dict[str, dict] = {}


class OTPRequest(BaseModel):
    phone: str = Field(min_length=10, max_length=10)


class OTPVerifyRequest(BaseModel):
    phone: str = Field(min_length=10, max_length=10)
    otp: str = Field(min_length=6, max_length=6)


def _normalize_phone(phone: str) -> str:
    digits = "".join(ch for ch in phone if ch.isdigit())
    if len(digits) != 10:
        raise HTTPException(status_code=400, detail="Enter a valid 10-digit mobile number.")
    return digits


def _purge_expired(now: datetime) -> None:
    expired = [phone for phone, row in otp_store.items() if row["expires_at"] <= now]
    for phone in expired:
        otp_store.pop(phone, None)


@router.post("/send-otp")
def send_otp(data: OTPRequest):
    phone = _normalize_phone(data.phone)
    now = datetime.now(timezone.utc)
    _purge_expired(now)

    otp = f"{secrets.randbelow(1_000_000):06d}"
    otp_store[phone] = {
        "otp": otp,
        "expires_at": now + timedelta(seconds=OTP_TTL_SECONDS),
    }

    print(f"DEV OTP for {phone}: {otp}")

    payload = {
        "message": "OTP sent successfully",
        "phone": phone,
        "expires_in": OTP_TTL_SECONDS,
    }
    if os.getenv("JANMITRA_DEV", "1") == "1":
        payload["dev_otp"] = otp
    return payload


@router.post("/verify-otp")
def verify_otp(data: OTPVerifyRequest):
    phone = _normalize_phone(data.phone)
    otp = data.otp.strip()
    now = datetime.now(timezone.utc)
    _purge_expired(now)

    row = otp_store.get(phone)
    if not row or row["otp"] != otp:
        raise HTTPException(status_code=401, detail="Invalid or expired OTP.")

    del otp_store[phone]
    return {
        "message": "Login successful",
        "phone": phone,
        "authenticated": True,
    }
