FROM node:26-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
FROM node:26-alpine AS production
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/docs ./docs
EXPOSE 5010
# The base image's unprivileged user: nothing here writes outside /tmp.
USER node
# The release this image was built from, for /health, metrics and traces (backend-core appVersion).
# Last, so a new version rebuilds only this layer.
ARG APP_VERSION=unknown
ENV APP_VERSION=${APP_VERSION}
CMD ["node", "dist/index.js"]
