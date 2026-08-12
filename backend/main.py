# 1. 필요 모듈 가져오기
# FastAPI: 웹 서버 본체 / HTTPException 404 같은 오류 응답을 보낼 때 사용
# CORSMiddleware: CORS 정책을 허용하기 위해 사용 (다른 주소[프론트 개발 환경 로컬호스트]에서 요청을 허용해주는 장치)


from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# 2. FastAPI 인스턴스
app = FastAPI()

# 3. CORS 설정
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allow all methods
    allow_headers=["*"],  # Allow all headers
)

# 4. 데이터 모양 정의
class Item(BaseModel):
    name: str
    description: str = None
    price: float
    tax: float = None