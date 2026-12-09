# ---- Build Stage ----
FROM node:26-alpine AS builder
WORKDIR /app

# Copy source code and build
COPY package*.json ./
RUN npm ci
COPY . .
# The release this image is (publish-images.yml); after the install so it never busts that cache.
ARG APP_VERSION=dev
RUN APP_VERSION=$APP_VERSION npm run build

# ---- Production Stage ----
FROM nginx:alpine

# Copy built app
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy nginx configuration
COPY ./nginx.conf /etc/nginx/conf.d/default.conf
COPY ./nginx.front.conf /etc/nginx/visin/front.conf
COPY ./config.keys /etc/nginx/visin/config.keys
COPY ./entrypoint.extras.sh /etc/nginx/visin/entrypoint.extras.sh

# Copy startup script
COPY ./docker-entrypoint.sh /docker-entrypoint.sh
RUN chmod +x /docker-entrypoint.sh

EXPOSE 80

# Use custom entrypoint to generate config at runtime
# What the health check names itself.
ARG APP_VERSION=dev
ENV FRONT_NAME=shell-front APP_VERSION=$APP_VERSION

ENTRYPOINT ["/docker-entrypoint.sh"]
CMD ["nginx", "-g", "daemon off;"]
