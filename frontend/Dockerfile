# ==========================================
# Stage 1: Ingest dependencies & compile files
# ==========================================
FROM node:18-alpine AS base
WORKDIR /app
COPY package.json ./
RUN npm install
COPY . .
RUN npm run build

# ==========================================
# Stage 2: Expose static and serve files
# ==========================================
FROM node:18-alpine AS runner
WORKDIR /app
ENV NODE_ENV production
COPY --from=base /app/package.json ./
COPY --from=base /app/node_modules ./node_modules
COPY --from=base /app/.next ./.next
COPY --from=base /app/public ./public

EXPOSE 3000
CMD ["npm", "run", "start"]
