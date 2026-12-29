FROM node:24-alpine

WORKDIR /app

# Create non-root user
RUN addgroup -g 1001 -S nodejs && adduser -S nodejs -u 1001

COPY package*.json ./
RUN npm ci

COPY drizzle.config.ts ./
COPY src ./src

RUN npx drizzle-kit generate

COPY . .

RUN npm run build

# Change ownership of app directory to non-root user
RUN chown -R nodejs:nodejs /app
USER nodejs

EXPOSE 3000

CMD sh -c "npx drizzle-kit migrate && node dist/main"
