"""Aurum Fitness Studio - FastAPI backend (SQLite via SQLAlchemy, JWT admin auth)."""
import os, json, time, uuid, shutil
from collections import defaultdict, deque
from datetime import datetime, timedelta, timezone
from typing import List, Optional

import bcrypt, jwt
from dotenv import load_dotenv
from fastapi import (Depends, FastAPI, File, Form, HTTPException, Query,
                     Request, UploadFile)
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, EmailStr, Field, field_validator
from sqlalchemy import (Boolean, DateTime, Integer, String, Text, create_engine,
                        func, or_, select)
from sqlalchemy.orm import (DeclarativeBase, Mapped, Session, mapped_column,
                            sessionmaker)

load_dotenv()
SECRET = os.getenv("SECRET_KEY", "dev-secret-change-me")
ADMIN_USER = os.getenv("ADMIN_USERNAME", "admin")
ADMIN_PASS_HASH = bcrypt.hashpw(os.getenv("ADMIN_PASSWORD", "admin123").encode(), bcrypt.gensalt())
DB_URL = os.getenv("DATABASE_URL", "sqlite:///./gym.db").replace("postgres://", "postgresql://")
ORIGINS = [o.strip() for o in os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",") if o.strip()]
UPLOAD_DIR = os.path.join(os.path.dirname(__file__), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

engine = create_engine(DB_URL, connect_args={"check_same_thread": False} if DB_URL.startswith("sqlite") else {})
SessionLocal = sessionmaker(bind=engine, autoflush=False)


class Base(DeclarativeBase):
    pass


class Plan(Base):
    __tablename__ = "plans"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(60))
    price: Mapped[int] = mapped_column(Integer)
    period: Mapped[str] = mapped_column(String(30))
    features: Mapped[str] = mapped_column(Text, default="[]")  # JSON list
    popular: Mapped[bool] = mapped_column(Boolean, default=False)


class Testimonial(Base):
    __tablename__ = "testimonials"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(80))
    text: Mapped[str] = mapped_column(Text)
    detail: Mapped[str] = mapped_column(String(80), default="")


class GalleryItem(Base):
    __tablename__ = "gallery"
    id: Mapped[int] = mapped_column(primary_key=True)
    url: Mapped[str] = mapped_column(String(500))
    caption: Mapped[str] = mapped_column(String(120), default="")


class Enquiry(Base):
    __tablename__ = "enquiries"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(80))
    phone: Mapped[str] = mapped_column(String(25))
    email: Mapped[Optional[str]] = mapped_column(String(120), nullable=True)
    plan: Mapped[Optional[str]] = mapped_column(String(60), nullable=True)
    message: Mapped[str] = mapped_column(Text, default="")
    contacted: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=lambda: datetime.now(timezone.utc))


def seed(db: Session):
    """Dummy content on first run. Everything is editable from the admin panel."""
    if db.scalar(select(func.count(Plan.id))):
        return
    u = "https://images.unsplash.com/photo-{}?auto=format&fit=crop&w=900&q=70"
    db.add_all([
        Plan(name="Monthly", price=1200, period="month", popular=False,
             features=json.dumps(["Full gym floor access", "Locker and shower", "One fitness assessment"])),
        Plan(name="Quarterly", price=3200, period="3 months", popular=True,
             features=json.dumps(["Everything in Monthly", "Group classes included", "Two trainer check-ins", "Diet guidance sheet"])),
        Plan(name="Yearly", price=10800, period="year", popular=False,
             features=json.dumps(["Everything in Quarterly", "Four personal training sessions", "Guest pass each month", "Freeze up to 30 days"])),
        Testimonial(name="Rohan Deshmukh", detail="Member for 2 years",
                    text="The floor is never overcrowded and the equipment is always in order. I finally stuck with a routine."),
        Testimonial(name="Sneha Kulkarni", detail="Member for 8 months",
                    text="My trainer rebuilt my plan around my college timetable. I lost 9 kg without feeling rushed."),
        Testimonial(name="Aditya Patil", detail="Member for 1 year",
                    text="Clean, quiet and well run. Early morning batches are the best part of my day."),
    ])
    for i, (pid, cap) in enumerate([
        ("1534438327276-14e5300c3a48", "Free weights area"),
        ("1571019613454-1cb2f99b2d8b", "Strength training"),
        ("1517836357463-d25dfeac3438", "Main training floor"),
        ("1540497077202-7c8a3999166f", "Cardio section"),
        ("1593079831268-3381b0db4a77", "Barbell racks"),
        ("1581009146145-b5ef050c2e1e", "Personal coaching"),
    ]):
        db.add(GalleryItem(url=u.format(pid), caption=cap))
    db.commit()


Base.metadata.create_all(engine)
with SessionLocal() as _db:
    seed(_db)

app = FastAPI(title="Aurum Fitness Studio API", version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=ORIGINS, allow_credentials=True,
                   allow_methods=["*"], allow_headers=["*"])
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


bearer = HTTPBearer(auto_error=False)


def require_admin(cred: Optional[HTTPAuthorizationCredentials] = Depends(bearer)):
    if not cred:
        raise HTTPException(401, "Sign in to continue.")
    try:
        data = jwt.decode(cred.credentials, SECRET, algorithms=["HS256"])
    except jwt.PyJWTError:
        raise HTTPException(401, "Your session has expired. Sign in again.")
    return data["sub"]


# ---------- schemas ----------
class LoginIn(BaseModel):
    username: str
    password: str


class PlanIn(BaseModel):
    name: str = Field(min_length=2, max_length=60)
    price: int = Field(ge=0, le=1_000_000)
    period: str = Field(min_length=2, max_length=30)
    features: List[str] = []
    popular: bool = False


class TestimonialIn(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    text: str = Field(min_length=10, max_length=600)
    detail: str = Field(default="", max_length=80)


class EnquiryIn(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    phone: str = Field(pattern=r"^[+\d][\d\s\-]{6,18}$")
    email: Optional[EmailStr] = None
    plan: Optional[str] = Field(default=None, max_length=60)
    message: str = Field(default="", max_length=1000)
    website: str = ""  # honeypot: real visitors leave this empty

    @field_validator("name", "message")
    @classmethod
    def strip(cls, v):
        return v.strip()


class ContactedIn(BaseModel):
    contacted: bool


def plan_out(p: Plan):
    return {"id": p.id, "name": p.name, "price": p.price, "period": p.period,
            "features": json.loads(p.features or "[]"), "popular": p.popular}


def enquiry_out(e: Enquiry):
    return {"id": e.id, "name": e.name, "phone": e.phone, "email": e.email, "plan": e.plan,
            "message": e.message, "contacted": e.contacted, "created_at": e.created_at.isoformat()}


# ---------- public routes ----------
@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.get("/api/plans")
def list_plans(db: Session = Depends(get_db)):
    return [plan_out(p) for p in db.scalars(select(Plan).order_by(Plan.price))]


@app.get("/api/testimonials")
def list_testimonials(db: Session = Depends(get_db)):
    return [{"id": t.id, "name": t.name, "text": t.text, "detail": t.detail} for t in db.scalars(select(Testimonial))]


@app.get("/api/gallery")
def list_gallery(db: Session = Depends(get_db)):
    return [{"id": g.id, "url": g.url, "caption": g.caption} for g in db.scalars(select(GalleryItem).order_by(GalleryItem.id))]


_hits = defaultdict(deque)  # simple in-memory spam guard: 5 enquiries / 10 min / IP


@app.post("/api/enquiries", status_code=201)
def create_enquiry(data: EnquiryIn, request: Request, db: Session = Depends(get_db)):
    ip = request.client.host if request.client else "unknown"
    q, now = _hits[ip], time.time()
    while q and now - q[0] > 600:
        q.popleft()
    if len(q) >= 5:
        raise HTTPException(429, "Too many enquiries from this device. Please try again in a few minutes.")
    if data.website:  # bot filled the hidden field; pretend success
        return {"ok": True}
    q.append(now)
    db.add(Enquiry(name=data.name, phone=data.phone, email=data.email, plan=data.plan, message=data.message))
    db.commit()
    return {"ok": True}


# ---------- auth ----------
@app.post("/api/auth/login")
def login(data: LoginIn):
    ok = data.username == ADMIN_USER and bcrypt.checkpw(data.password.encode(), ADMIN_PASS_HASH)
    if not ok:
        raise HTTPException(401, "Wrong username or password.")
    exp = datetime.now(timezone.utc) + timedelta(hours=12)
    return {"token": jwt.encode({"sub": data.username, "exp": exp}, SECRET, algorithm="HS256")}


# ---------- admin routes ----------
admin = [Depends(require_admin)]


@app.get("/api/admin/stats", dependencies=admin)
def stats(db: Session = Depends(get_db)):
    total = db.scalar(select(func.count(Enquiry.id)))
    new = db.scalar(select(func.count(Enquiry.id)).where(Enquiry.contacted.is_(False)))
    return {"total": total, "uncontacted": new, "contacted": total - new}


@app.get("/api/admin/enquiries", dependencies=admin)
def admin_enquiries(q: str = "", status: str = Query("all", pattern="^(all|new|contacted)$"),
                    page: int = Query(1, ge=1), page_size: int = Query(10, ge=1, le=50),
                    db: Session = Depends(get_db)):
    stmt = select(Enquiry)
    if q.strip():
        like = f"%{q.strip()}%"
        stmt = stmt.where(or_(Enquiry.name.ilike(like), Enquiry.phone.ilike(like),
                              Enquiry.email.ilike(like), Enquiry.message.ilike(like)))
    if status != "all":
        stmt = stmt.where(Enquiry.contacted.is_(status == "contacted"))
    total = db.scalar(select(func.count()).select_from(stmt.subquery()))
    rows = db.scalars(stmt.order_by(Enquiry.created_at.desc()).offset((page - 1) * page_size).limit(page_size))
    return {"items": [enquiry_out(e) for e in rows], "total": total, "page": page, "page_size": page_size}


@app.patch("/api/admin/enquiries/{eid}", dependencies=admin)
def set_contacted(eid: int, data: ContactedIn, db: Session = Depends(get_db)):
    e = db.get(Enquiry, eid) or _404()
    e.contacted = data.contacted
    db.commit()
    return enquiry_out(e)


@app.delete("/api/admin/enquiries/{eid}", dependencies=admin, status_code=204)
def delete_enquiry(eid: int, db: Session = Depends(get_db)):
    db.delete(db.get(Enquiry, eid) or _404())
    db.commit()


def _404():
    raise HTTPException(404, "Item not found.")


@app.post("/api/admin/plans", dependencies=admin, status_code=201)
def add_plan(data: PlanIn, db: Session = Depends(get_db)):
    p = Plan(**{**data.model_dump(), "features": json.dumps(data.features)})
    db.add(p); db.commit()
    return plan_out(p)


@app.put("/api/admin/plans/{pid}", dependencies=admin)
def edit_plan(pid: int, data: PlanIn, db: Session = Depends(get_db)):
    p = db.get(Plan, pid) or _404()
    for k, v in data.model_dump().items():
        setattr(p, k, json.dumps(v) if k == "features" else v)
    db.commit()
    return plan_out(p)


@app.delete("/api/admin/plans/{pid}", dependencies=admin, status_code=204)
def delete_plan(pid: int, db: Session = Depends(get_db)):
    db.delete(db.get(Plan, pid) or _404()); db.commit()


@app.post("/api/admin/testimonials", dependencies=admin, status_code=201)
def add_testimonial(data: TestimonialIn, db: Session = Depends(get_db)):
    t = Testimonial(**data.model_dump())
    db.add(t); db.commit()
    return {"id": t.id, **data.model_dump()}


@app.put("/api/admin/testimonials/{tid}", dependencies=admin)
def edit_testimonial(tid: int, data: TestimonialIn, db: Session = Depends(get_db)):
    t = db.get(Testimonial, tid) or _404()
    for k, v in data.model_dump().items():
        setattr(t, k, v)
    db.commit()
    return {"id": t.id, **data.model_dump()}


@app.delete("/api/admin/testimonials/{tid}", dependencies=admin, status_code=204)
def delete_testimonial(tid: int, db: Session = Depends(get_db)):
    db.delete(db.get(Testimonial, tid) or _404()); db.commit()


ALLOWED = {"image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp"}


@app.post("/api/admin/gallery", dependencies=admin, status_code=201)
def add_gallery(caption: str = Form(""), url: str = Form(""), file: Optional[UploadFile] = File(None),
                db: Session = Depends(get_db)):
    """Add an image by uploading a file (JPG/PNG/WebP, max 5 MB) or by pasting an image URL."""
    if file and file.filename:
        if file.content_type not in ALLOWED:
            raise HTTPException(400, "Upload a JPG, PNG or WebP image.")
        name = uuid.uuid4().hex + ALLOWED[file.content_type]
        path = os.path.join(UPLOAD_DIR, name)
        with open(path, "wb") as out:
            shutil.copyfileobj(file.file, out)
        if os.path.getsize(path) > 5 * 1024 * 1024:
            os.remove(path)
            raise HTTPException(400, "Image is larger than 5 MB.")
        final = f"/uploads/{name}"
    elif url.startswith(("http://", "https://")):
        final = url
    else:
        raise HTTPException(400, "Choose an image file or paste an image URL.")
    g = GalleryItem(url=final, caption=caption[:120])
    db.add(g); db.commit()
    return {"id": g.id, "url": g.url, "caption": g.caption}


@app.delete("/api/admin/gallery/{gid}", dependencies=admin, status_code=204)
def delete_gallery(gid: int, db: Session = Depends(get_db)):
    g = db.get(GalleryItem, gid) or _404()
    if g.url.startswith("/uploads/"):
        try:
            os.remove(os.path.join(UPLOAD_DIR, os.path.basename(g.url)))
        except OSError:
            pass
    db.delete(g); db.commit()
