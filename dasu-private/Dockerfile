FROM node:20-alpine AS builder

WORKDIR /app/client
COPY client/package*.json ./

RUN npm ci
COPY client/ ./

RUN npm run build
FROM node:20-alpine

WORKDIR /app
COPY server/package*.json ./

RUN npm ci --only=production
COPY server/ ./

COPY --from=builder /app/client/build ./client/build
RUN mkdir -p uploads

EXPOSE 3000
ENV NODE_ENV=production
CMD ["node", "index.js"]
