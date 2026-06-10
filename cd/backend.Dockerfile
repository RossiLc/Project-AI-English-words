FROM node:20-alpine AS client-build

WORKDIR /app/client

COPY client/package*.json ./
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi

COPY client/ ./
RUN npm run build

FROM node:20-alpine AS server-deps

WORKDIR /app

COPY server/package*.json ./
RUN if [ -f package-lock.json ]; then npm ci --omit=dev; else npm install --omit=dev; fi

FROM node:20-alpine

ENV NODE_ENV=production

WORKDIR /app

COPY --from=server-deps /app/node_modules ./node_modules
COPY server/ ./
COPY --from=client-build /app/client/dist ./public

EXPOSE 20004

CMD ["npm", "start"]
