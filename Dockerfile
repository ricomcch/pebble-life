FROM node:22-alpine AS builder
WORKDIR /app

COPY package.json ./
COPY server/package.json ./server/
COPY app/package.json ./app/

RUN npm --prefix server install && npm --prefix app install

COPY server ./server
COPY app ./app

RUN npm --prefix app run build:web

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

COPY --from=builder /app/package.json ./
COPY --from=builder /app/server ./server

EXPOSE 3001
CMD ["node", "server/index.js"]
