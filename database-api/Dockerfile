FROM node:22-alpine
# Set working directory
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
# Build TypeScript (if used)
RUN npm run build || npx tsc
# Set environment and start
ENV NODE_ENV=production
EXPOSE 3001
CMD ["sh", "-c", "npm run db:generate && npm run db:migrate && npx ts-node src/index.ts"]