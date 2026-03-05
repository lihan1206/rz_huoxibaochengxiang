FROM node:20-alpine AS builder

WORKDIR /app

# 安装必要的依赖构建工具（比如某些 bcrypt 版本可能需要）
RUN sed -i 's/dl-cdn.alpinelinux.org/mirrors.aliyun.com/g' /etc/apk/repositories && \
    apk add --no-cache python3 make g++ 

COPY package*.json ./
COPY prisma ./prisma/

# 配置淘宝镜像并使用 npm install
RUN npm config set registry https://registry.npmmirror.com
RUN npm install

COPY . .

# 重新生成 Prisma Client，确保正确架构
RUN npx prisma generate

RUN npm run build

FROM node:20-alpine

WORKDIR /app

RUN sed -i 's/dl-cdn.alpinelinux.org/mirrors.aliyun.com/g' /etc/apk/repositories && \
    apk add --no-cache openssl

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package.json ./package.json

EXPOSE 3000

# 运行启动
CMD ["npm", "run", "start"]
