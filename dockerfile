FROM node:26-slim
WORKDIR /app

COPY data/backend/package*.json ./
RUN npm ci --omit=dev

COPY data/backend/ ./
COPY data/frontend/ /public/

ENV NODE_ENV=production
ENV PORT=3000
EXPOSE 3000
CMD ["node", "app.js"]
