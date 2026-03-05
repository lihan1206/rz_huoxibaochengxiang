FROM node:20-alpine as builder

WORKDIR /app

COPY package*.json ./
# 配置淘宝镜像并使用 npm install
RUN npm config set registry https://registry.npmmirror.com
RUN npm install

COPY . .
RUN npm run build

FROM nginx:alpine
# 将构件复制到nginx目录下
COPY --from=builder /app/dist /usr/share/nginx/html

# 需要提供一个支持React Router history API的nginx配置
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
