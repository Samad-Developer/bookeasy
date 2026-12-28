# ---------- Stage 1: build (the kitchen) ----------
    FROM node:24-slim AS build
    WORKDIR /app
    RUN corepack enable
    
    COPY package.json pnpm-lock.yaml ./
    RUN pnpm install --frozen-lockfile
    
    COPY . .
    RUN pnpm run build
    
    
    # ---------- Stage 2: runtime (the plate) ----------
    FROM node:24-slim AS runtime
    WORKDIR /app
    ENV NODE_ENV=production
    RUN corepack enable
    
    COPY package.json pnpm-lock.yaml ./
    RUN pnpm install --frozen-lockfile --prod
    
    COPY --from=build /app/dist ./dist
    COPY migrations ./migrations
    
    USER node
    EXPOSE 4000
    
    HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
      CMD ["node", "-e", "fetch('http://localhost:'+(process.env.PORT||4000)+'/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]
    
    CMD ["node", "dist/server.js"]