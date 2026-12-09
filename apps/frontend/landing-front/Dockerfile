# ---- Build Stage ----
FROM node:26-alpine AS builder
WORKDIR /app

COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# ---- Production Stage ----
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY ./nginx.conf /etc/nginx/conf.d/default.conf
COPY ./nginx.front.conf /etc/nginx/visin/front.conf
COPY ./config.keys /etc/nginx/visin/config.keys
COPY ./entrypoint.extras.sh /etc/nginx/visin/entrypoint.extras.sh
COPY ./docker-entrypoint.sh /docker-entrypoint.sh
RUN chmod +x /docker-entrypoint.sh
EXPOSE 80
# What the health check names itself.
ARG APP_VERSION=dev
ENV FRONT_NAME=landing-front APP_VERSION=$APP_VERSION

ENTRYPOINT ["/docker-entrypoint.sh"]
CMD ["nginx", "-g", "daemon off;"]
