FROM python:3.11-slim

WORKDIR /app

# 安装必要的系统依赖（由于使用 opencv-python-headless，可以减少很多 GUI 库的依赖，但可能仍需要一些基础库）
RUN apt-get update && apt-get install -y --no-install-recommends \
    libglib2.0-0 \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .

# 使用国内镜像源加速 pip
RUN pip install --no-cache-dir -i https://pypi.tuna.tsinghua.edu.cn/simple -r requirements.txt

COPY . .

EXPOSE 8001

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8001"]
