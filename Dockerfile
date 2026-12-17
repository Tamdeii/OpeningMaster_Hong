# syntax=docker/dockerfile:1

FROM node:20-alpine AS frontend-builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine AS backend-builder
WORKDIR /app
RUN apk add --no-cache python3 make g++
COPY package.json package-lock.json ./
RUN npm ci
COPY server ./server
COPY src ./src
COPY tsconfig.json ./
RUN npx tsc -p server/tsconfig.json

FROM node:20-alpine AS dependencies
WORKDIR /app
RUN apk add --no-cache python3 make g++ libstdc++
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

FROM node:20-alpine AS production
WORKDIR /app
ENV NODE_ENV=production PORT=3000 DATABASE_PATH=/data/openingmaster.db
RUN apk add --no-cache libstdc++ wget
COPY --from=dependencies /app/node_modules ./node_modules
COPY --from=backend-builder /app/server/dist ./server/dist
COPY --from=frontend-builder /app/dist ./dist
RUN mkdir -p /data
VOLUME ["/data"]
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:${PORT}/api/health || exit 1
CMD ["node", "server/dist/server/src/index.js"]
