FROM node:26-alpine
WORKDIR /app
COPY package.json package-lock.json ./

# Alpine uses musl. Keep only the prebuilt binary for this image's CPU.
RUN --mount=type=cache,target=/root/.npm \
    npm ci --omit=dev --omit=peer --ignore-scripts --no-audit --no-fund && \
    find node_modules/better-sqlite3/prebuilds -type f ! -name "linuxmusl-$(node -p 'process.arch').node" -delete && \
    node -e "require('better-sqlite3')(':memory:').close()" && \
    rm -rf node_modules/@playwright node_modules/playwright node_modules/playwright-core \
           node_modules/@next/swc-* node_modules/@img/*-linux-* \
           node_modules/better-sqlite3/deps node_modules/better-sqlite3/src && \
    find node_modules -type f \( -name '*.map' -o -name '*.d.ts' -o -name '*.d.cts' -o -name '*.d.mts' \) -delete

COPY next.config.js ./
COPY scripts/migrate.mjs ./scripts/
COPY src/db/migrations ./src/db/migrations/
COPY ./.next ./.next
COPY ./dist ./dist
COPY ./public ./public

EXPOSE 3000
ARG NEXT_PUBLIC_ASSET_PREFIX
ENV NODE_ENV=production NEXT_PUBLIC_ASSET_PREFIX=$NEXT_PUBLIC_ASSET_PREFIX
CMD ["node", "dist/server.cjs"]
